<?php

namespace App\Services;

use App\Models\BlockedIp;
use App\Models\LoginAttempt;
use App\Models\MobileOtpCode;
use App\Models\Setting;
use App\Models\User;
use App\Support\PhoneHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

/**
 * Cryptographically sound, single-use, brute-force-hardened Mobile Number + OTP authentication.
 * Admin accounts are never eligible for student mobile OTP login.
 */
class MobileOtpService
{
    public const MAX_VERIFICATION_ATTEMPTS = 5;
    public const RESEND_COOLDOWN_SECONDS = 45;

    public function __construct(
        private readonly StudentMailService $mailService
    ) {
    }

    public function isEnabled(): bool
    {
        return Setting::getValue('enable_mobile_otp_login', '0') === '1';
    }

    public function isEmailOtpEnabled(): bool
    {
        return Setting::getValue('enable_email_otp_login', '0') === '1';
    }

    public function config(): array
    {
        $expiry = (int) Setting::getValue('otp_expiry_minutes', '10');
        $expiry = max(3, min(30, $expiry));
        $channel = (string) Setting::getValue('otp_delivery_channel', 'email');
        if (! in_array($channel, ['email', 'sms_webhook', 'email_and_webhook'], true)) {
            $channel = 'email';
        }

        return [
            'enabled' => $this->isEnabled(),
            'email_enabled' => $this->isEmailOtpEnabled(),
            'channel' => $channel,
            'expiry_minutes' => $expiry,
            'webhook_url' => trim((string) Setting::getValue('otp_webhook_url', '')),
            'webhook_secret' => trim((string) Setting::getValue('otp_webhook_secret', '')),
        ];
    }

    /**
     * Issue a new single-use hashed 6-digit OTP for a student mobile number.
     * Enumeration-safe: invalid/non-student numbers undergo the same timing/rate controls without exposing existence.
     */
    public function requestOtp(Request $request, string $rawPhone): void
    {
        $cfg = $this->config();
        if (! $cfg['enabled']) {
            abort(403, 'Mobile OTP login is currently disabled by the administrator.');
        }

        $ip = (string) $request->ip();
        $normalized = PhoneHelper::normalize($rawPhone);

        if ($normalized === null) {
            throw ValidationException::withMessages([
                'phone' => 'Enter a valid mobile number (7 to 15 digits).',
            ]);
        }

        $this->assertNotBlockedOrBot($request, $normalized, $ip);

        $requestThrottleKey = 'otp_req:' . $normalized . '|' . $ip;
        if (RateLimiter::tooManyAttempts($requestThrottleKey, 5)) {
            $seconds = RateLimiter::availableIn($requestThrottleKey);
            $this->recordAttempt($normalized, 'OTP Request', $ip, $request->userAgent(), 'locked', false, 'OTP Request Rate Limited');
            throw ValidationException::withMessages([
                'phone' => "Too many OTP requests. Please wait {$seconds} seconds before trying again.",
            ]);
        }
        RateLimiter::hit($requestThrottleKey, 300);

        $student = PhoneHelper::findUniqueStudentByPhone($rawPhone);
        if (! $student) {
            // Do not leak whether a phone belongs to an admin or does not exist
            $this->recordAttempt($normalized, 'Unknown / Ineligible', $ip, $request->userAgent(), 'failed', false, 'No Eligible Student For Mobile OTP');

            return;
        }

        // Enforce 45-second cooldown per account to protect email/SMS quota
        $recent = MobileOtpCode::where('user_id', $student->id)
            ->where(fn ($q) => $q->where('channel', 'mobile')->orWhereNull('channel'))
            ->whereNull('consumed_at')
            ->where('created_at', '>=', now()->subSeconds(self::RESEND_COOLDOWN_SECONDS))
            ->exists();
        if ($recent) {
            throw ValidationException::withMessages([
                'phone' => 'An OTP was just sent recently. Please wait 45 seconds before requesting a new code.',
            ]);
        }

        $otpCode = str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT);

        DB::transaction(function () use ($student, $otpCode, $cfg, $ip) {
            MobileOtpCode::where('user_id', $student->id)
                ->where(fn ($q) => $q->where('channel', 'mobile')->orWhereNull('channel'))
                ->whereNull('consumed_at')
                ->update(['consumed_at' => now()]);

            MobileOtpCode::create([
                'user_id' => $student->id,
                'channel' => 'mobile',
                'phone_normalized' => $student->phone_normalized ?: PhoneHelper::normalize($student->phone),
                'target_email' => null,
                'code_hash' => Hash::make($otpCode),
                'attempts' => 0,
                'max_attempts' => self::MAX_VERIFICATION_ATTEMPTS,
                'expires_at' => now()->addMinutes($cfg['expiry_minutes']),
                'ip_address' => $ip,
            ]);
        });

        $this->deliverOtp($student, $otpCode, $cfg, $ip);
        Log::info('Mobile login OTP dispatched.', [
            'user_id' => $student->id,
            'ip' => $ip,
            'channel' => $cfg['channel'],
        ]);
    }

    /**
     * Atomically verify the submitted 6-digit OTP and return the authenticated student User.
     */
    public function verifyOtp(Request $request, string $rawPhone, string $submittedCode): User
    {
        $cfg = $this->config();
        if (! $cfg['enabled']) {
            abort(403, 'Mobile OTP login is currently disabled by the administrator.');
        }

        $ip = (string) $request->ip();
        $normalized = PhoneHelper::normalize($rawPhone);

        if ($normalized === null) {
            throw ValidationException::withMessages([
                'phone' => 'Enter a valid mobile number.',
            ]);
        }

        $this->assertNotBlockedOrBot($request, $normalized, $ip);

        $verifyThrottleKey = 'otp_verify:' . $normalized . '|' . $ip;
        $maxLockoutAttempts = (int) Setting::getValue('max_login_attempts', '5');
        $lockoutMinutes = (int) Setting::getValue('lockout_duration_minutes', '15');

        if (RateLimiter::tooManyAttempts($verifyThrottleKey, max(3, $maxLockoutAttempts))) {
            $seconds = RateLimiter::availableIn($verifyThrottleKey);
            $this->recordAttempt($normalized, 'OTP Verify', $ip, $request->userAgent(), 'locked', false, 'OTP Verify Lockout Active');
            throw ValidationException::withMessages([
                'otp' => "Too many failed verification attempts. Try again in {$seconds} seconds.",
            ]);
        }

        $student = PhoneHelper::findUniqueStudentByPhone($rawPhone);
        if (! $student) {
            RateLimiter::hit($verifyThrottleKey, $lockoutMinutes * 60);
            $this->recordAttempt($normalized, 'Unknown / Ineligible', $ip, $request->userAgent(), 'failed', false, 'Invalid Mobile OTP Attempt');
            throw ValidationException::withMessages([
                'otp' => 'Invalid or expired OTP code.',
            ]);
        }

        $outcome = DB::transaction(function () use ($student, $submittedCode) {
            /** @var MobileOtpCode|null $challenge */
            $challenge = MobileOtpCode::where('user_id', $student->id)
                ->where(fn ($q) => $q->where('channel', 'mobile')->orWhereNull('channel'))
                ->whereNull('consumed_at')
                ->latest('id')
                ->lockForUpdate()
                ->first();

            if (! $challenge) {
                return ['ok' => false, 'reason' => 'No active OTP challenge'];
            }

            if ($challenge->expires_at->isPast()) {
                $challenge->update(['consumed_at' => now()]);

                return ['ok' => false, 'reason' => 'OTP Expired'];
            }

            if ($challenge->attempts >= $challenge->max_attempts) {
                $challenge->update(['consumed_at' => now()]);

                return ['ok' => false, 'locked' => true, 'reason' => 'OTP Max Attempts Exceeded'];
            }

            if (! Hash::check(trim($submittedCode), $challenge->code_hash)) {
                $newAttempts = $challenge->attempts + 1;
                $exhausted = $newAttempts >= $challenge->max_attempts;
                $challenge->update([
                    'attempts' => $newAttempts,
                    'consumed_at' => $exhausted ? now() : null,
                ]);

                return [
                    'ok' => false,
                    'locked' => $exhausted,
                    'reason' => $exhausted ? 'OTP Invalidated After 5 Failed Tries' : 'Incorrect OTP Code',
                ];
            }

            $challenge->update(['consumed_at' => now()]);

            return ['ok' => true];
        });

        if (! ($outcome['ok'] ?? false)) {
            RateLimiter::hit($verifyThrottleKey, $lockoutMinutes * 60);
            $isLocked = (bool) ($outcome['locked'] ?? false);
            $this->recordAttempt(
                $student->email,
                $student->name,
                $ip,
                $request->userAgent(),
                $isLocked ? 'locked' : 'failed',
                false,
                $outcome['reason'] ?? 'Invalid OTP'
            );

            throw ValidationException::withMessages([
                'otp' => $isLocked
                    ? 'Maximum wrong OTP attempts reached. Request a fresh OTP code.'
                    : 'Invalid or expired OTP code. Please check the code and try again.',
            ]);
        }

        RateLimiter::clear($verifyThrottleKey);
        $this->recordAttempt($student->email, $student->name, $ip, $request->userAgent(), 'success', false, 'Mobile OTP Login Successful');

        return $student;
    }

    /**
     * Issue a new single-use hashed 6-digit OTP to a registered student email address.
     * Enumeration-safe & rejects Admin accounts automatically.
     */
    public function requestEmailOtp(Request $request, string $rawEmail): void
    {
        $cfg = $this->config();
        if (! $cfg['email_enabled']) {
            abort(403, 'Email OTP login is currently disabled by the administrator.');
        }

        $ip = (string) $request->ip();
        $email = strtolower(trim($rawEmail));

        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw ValidationException::withMessages([
                'email' => 'Enter a valid email address.',
            ]);
        }

        $this->assertNotBlockedOrBot($request, $email, $ip, 'email');

        $requestThrottleKey = 'email_otp_req:' . $email . '|' . $ip;
        if (RateLimiter::tooManyAttempts($requestThrottleKey, 5)) {
            $seconds = RateLimiter::availableIn($requestThrottleKey);
            $this->recordAttempt($email, 'Email OTP Request', $ip, $request->userAgent(), 'locked', false, 'Email OTP Request Rate Limited');
            throw ValidationException::withMessages([
                'email' => "Too many OTP requests. Please wait {$seconds} seconds before trying again.",
            ]);
        }
        RateLimiter::hit($requestThrottleKey, 300);

        $student = User::whereRaw('LOWER(TRIM(email)) = ?', [$email])
            ->where('is_admin', false)
            ->first();

        if (! $student) {
            $this->recordAttempt($email, 'Unknown / Ineligible', $ip, $request->userAgent(), 'failed', false, 'No Eligible Student For Email OTP');

            return;
        }

        $recent = MobileOtpCode::where('user_id', $student->id)
            ->where('channel', 'email')
            ->whereNull('consumed_at')
            ->where('created_at', '>=', now()->subSeconds(self::RESEND_COOLDOWN_SECONDS))
            ->exists();
        if ($recent) {
            throw ValidationException::withMessages([
                'email' => 'An OTP was just sent recently. Please wait 45 seconds before requesting a new code.',
            ]);
        }

        $otpCode = str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT);

        DB::transaction(function () use ($student, $email, $otpCode, $cfg, $ip) {
            MobileOtpCode::where('user_id', $student->id)
                ->where('channel', 'email')
                ->whereNull('consumed_at')
                ->update(['consumed_at' => now()]);

            MobileOtpCode::create([
                'user_id' => $student->id,
                'channel' => 'email',
                'phone_normalized' => null,
                'target_email' => $email,
                'code_hash' => Hash::make($otpCode),
                'attempts' => 0,
                'max_attempts' => self::MAX_VERIFICATION_ATTEMPTS,
                'expires_at' => now()->addMinutes($cfg['expiry_minutes']),
                'ip_address' => $ip,
            ]);
        });

        $this->mailService->sendMobileLoginOtp($student, $otpCode, $cfg['expiry_minutes'], $ip, 'email');
        Log::info('Email login OTP dispatched.', [
            'user_id' => $student->id,
            'ip' => $ip,
        ]);
    }

    /**
     * Atomically verify the submitted 6-digit Email OTP and return the authenticated student User.
     */
    public function verifyEmailOtp(Request $request, string $rawEmail, string $submittedCode): User
    {
        $cfg = $this->config();
        if (! $cfg['email_enabled']) {
            abort(403, 'Email OTP login is currently disabled by the administrator.');
        }

        $ip = (string) $request->ip();
        $email = strtolower(trim($rawEmail));

        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw ValidationException::withMessages([
                'email' => 'Enter a valid email address.',
            ]);
        }

        $this->assertNotBlockedOrBot($request, $email, $ip, 'email');

        $verifyThrottleKey = 'email_otp_verify:' . $email . '|' . $ip;
        $maxLockoutAttempts = (int) Setting::getValue('max_login_attempts', '5');
        $lockoutMinutes = (int) Setting::getValue('lockout_duration_minutes', '15');

        if (RateLimiter::tooManyAttempts($verifyThrottleKey, max(3, $maxLockoutAttempts))) {
            $seconds = RateLimiter::availableIn($verifyThrottleKey);
            $this->recordAttempt($email, 'Email OTP Verify', $ip, $request->userAgent(), 'locked', false, 'Email OTP Verify Lockout Active');
            throw ValidationException::withMessages([
                'otp' => "Too many failed verification attempts. Try again in {$seconds} seconds.",
            ]);
        }

        $student = User::whereRaw('LOWER(TRIM(email)) = ?', [$email])
            ->where('is_admin', false)
            ->first();

        if (! $student) {
            RateLimiter::hit($verifyThrottleKey, $lockoutMinutes * 60);
            $this->recordAttempt($email, 'Unknown / Ineligible', $ip, $request->userAgent(), 'failed', false, 'Invalid Email OTP Attempt');
            throw ValidationException::withMessages([
                'otp' => 'Invalid or expired OTP code.',
            ]);
        }

        $outcome = DB::transaction(function () use ($student, $submittedCode) {
            /** @var MobileOtpCode|null $challenge */
            $challenge = MobileOtpCode::where('user_id', $student->id)
                ->where('channel', 'email')
                ->whereNull('consumed_at')
                ->latest('id')
                ->lockForUpdate()
                ->first();

            if (! $challenge) {
                return ['ok' => false, 'reason' => 'No active Email OTP challenge'];
            }

            if ($challenge->expires_at->isPast()) {
                $challenge->update(['consumed_at' => now()]);

                return ['ok' => false, 'reason' => 'Email OTP Expired'];
            }

            if ($challenge->attempts >= $challenge->max_attempts) {
                $challenge->update(['consumed_at' => now()]);

                return ['ok' => false, 'locked' => true, 'reason' => 'Email OTP Max Attempts Exceeded'];
            }

            if (! Hash::check(trim($submittedCode), $challenge->code_hash)) {
                $newAttempts = $challenge->attempts + 1;
                $exhausted = $newAttempts >= $challenge->max_attempts;
                $challenge->update([
                    'attempts' => $newAttempts,
                    'consumed_at' => $exhausted ? now() : null,
                ]);

                return [
                    'ok' => false,
                    'locked' => $exhausted,
                    'reason' => $exhausted ? 'Email OTP Invalidated After 5 Failed Tries' : 'Incorrect Email OTP Code',
                ];
            }

            $challenge->update(['consumed_at' => now()]);

            return ['ok' => true];
        });

        if (! ($outcome['ok'] ?? false)) {
            RateLimiter::hit($verifyThrottleKey, $lockoutMinutes * 60);
            $isLocked = (bool) ($outcome['locked'] ?? false);
            $this->recordAttempt(
                $student->email,
                $student->name,
                $ip,
                $request->userAgent(),
                $isLocked ? 'locked' : 'failed',
                false,
                $outcome['reason'] ?? 'Invalid Email OTP'
            );

            throw ValidationException::withMessages([
                'otp' => $isLocked
                    ? 'Maximum wrong OTP attempts reached. Request a fresh OTP code.'
                    : 'Invalid or expired OTP code. Please check the code and try again.',
            ]);
        }

        RateLimiter::clear($verifyThrottleKey);
        $this->recordAttempt($student->email, $student->name, $ip, $request->userAgent(), 'success', false, 'Email OTP Login Successful');

        return $student;
    }

    private function deliverOtp(User $student, string $otpCode, array $cfg, string $ip): void
    {
        $channel = $cfg['channel'];

        if (in_array($channel, ['email', 'email_and_webhook'], true)) {
            $this->mailService->sendMobileLoginOtp($student, $otpCode, $cfg['expiry_minutes'], $ip);
        }

        if (in_array($channel, ['sms_webhook', 'email_and_webhook'], true) && $cfg['webhook_url'] !== '') {
            if (! $this->isSafeExternalWebhookUrl($cfg['webhook_url'])) {
                Log::warning('Blocked unsafe OTP SMS webhook URL.');

                return;
            }

            try {
                $http = Http::timeout(8)->acceptJson();
                if ($cfg['webhook_secret'] !== '') {
                    $http = $http->withToken($cfg['webhook_secret']);
                }
                $http->post($cfg['webhook_url'], [
                    'phone' => $student->phone,
                    'phone_normalized' => $student->phone_normalized,
                    'otp' => $otpCode,
                    'expiry_minutes' => $cfg['expiry_minutes'],
                    'student_name' => $student->name,
                    'brand' => Setting::siteName(),
                ]);
            } catch (\Throwable $e) {
                Log::warning('OTP SMS webhook dispatch failed.', ['error' => $e->getMessage()]);
            }
        }
    }

    /**
     * Block non-HTTPS, localhost, and private/reserved IPs to prevent SSRF via Admin webhook configuration.
     */
    private function isSafeExternalWebhookUrl(string $url): bool
    {
        $parts = parse_url($url);
        if (! is_array($parts) || strtolower((string) ($parts['scheme'] ?? '')) !== 'https') {
            return false;
        }

        $host = strtolower(trim((string) ($parts['host'] ?? '')));
        if ($host === '' || $host === 'localhost' || str_ends_with($host, '.local') || str_ends_with($host, '.internal')) {
            return false;
        }

        if (filter_var($host, FILTER_VALIDATE_IP)) {
            return (bool) filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
        }

        $resolved = @gethostbynamel($host);
        if (! is_array($resolved) || empty($resolved)) {
            return false;
        }

        foreach ($resolved as $resolvedIp) {
            if (! filter_var($resolvedIp, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
                return false;
            }
        }

        return true;
    }

    private function assertNotBlockedOrBot(Request $request, string $identifier, string $ip, string $field = 'phone'): void
    {
        $blocked = BlockedIp::where('ip_address', $ip)
            ->where(function ($q) {
                $q->whereNull('blocked_until')->orWhere('blocked_until', '>', now());
            })
            ->exists();

        if ($blocked) {
            $this->recordAttempt($identifier, 'Blocked IP', $ip, $request->userAgent(), 'failed', true, 'IP Address Blocked');
            throw ValidationException::withMessages([
                $field => 'Access denied. Your IP address has been blocked for security reasons.',
            ]);
        }

        $honeypotActive = Setting::getValue('enable_honeypot_bot_trap', '1') === '1';
        if ($honeypotActive && $request->filled('website')) {
            $this->recordAttempt($identifier, 'Bot Trap', $ip, $request->userAgent(), 'bot', true, 'Honeypot Trap Triggered on OTP');
            throw ValidationException::withMessages([
                $field => 'Bot detection triggered. Access denied.',
            ]);
        }
    }

    private function recordAttempt(
        string $identifier,
        string $userName,
        string $ip,
        ?string $userAgent,
        string $status,
        bool $isBot,
        string $reason
    ): void {
        $geo = GeoIPService::getLocation($ip);
        LoginAttempt::create([
            'email' => mb_substr($identifier, 0, 255),
            'user_name' => mb_substr($userName, 0, 255),
            'ip_address' => $ip,
            'user_agent' => mb_substr((string) ($userAgent ?? ''), 0, 500),
            'country' => $geo['country'] ?? 'Unknown',
            'country_code' => $geo['country_code'] ?? 'XX',
            'region' => $geo['region'] ?? 'Unknown',
            'city' => $geo['city'] ?? 'Unknown',
            'latitude' => $geo['latitude'] ?? null,
            'longitude' => $geo['longitude'] ?? null,
            'isp' => $geo['isp'] ?? 'Unknown',
            'status' => $status,
            'is_bot_suspected' => $isBot,
            'failure_reason' => $reason,
        ]);
    }
}
