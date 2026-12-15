<?php

namespace App\Http\Requests\Auth;

use App\Models\User;
use App\Models\BlockedIp;
use App\Models\LoginAttempt;
use App\Services\GeoIPService;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'website' => ['nullable', 'string'], // Honeypot field (invisible to humans)
        ];
    }

    public function authenticate(): void
    {
        $ip = $this->ip();
        $email = $this->string('email')->lower()->value();

        // Check if user exists in database
        $user = User::where('email', $email)->first();
        $userName = $user ? $user->name : 'Unknown / Guest';

        // Fetch dynamic security settings with fallbacks
        $settings = cache()->remember('security_auth_settings', 300, function () {
            return \App\Models\Setting::whereIn('key', [
                'max_login_attempts',
                'lockout_duration_minutes',
                'enable_honeypot_bot_trap',
            ])->pluck('value', 'key')->all();
        });

        $maxAttempts     = (int) ($settings['max_login_attempts'] ?? 5);
        $lockoutMinutes = (int) ($settings['lockout_duration_minutes'] ?? 15);
        $honeypotActive  = ($settings['enable_honeypot_bot_trap'] ?? '1') === '1';

        // 1. Check if IP is explicitly blocked
        $blocked = BlockedIp::where('ip_address', $ip)
            ->where(function ($q) {
                $q->whereNull('blocked_until')->orWhere('blocked_until', '>', now());
            })
            ->first();

        if ($blocked) {
            $this->logAttempt('failed', $userName, true, 'IP Address Blocked');
            throw ValidationException::withMessages([
                'email' => 'Access denied. Your IP address has been blocked for security reasons.',
            ]);
        }

        // 2. Honeypot bot check (if enabled)
        if ($honeypotActive && $this->filled('website')) {
            $this->logAttempt('bot', $userName, true, 'Honeypot Trap Triggered');
            throw ValidationException::withMessages([
                'email' => 'Bot detection triggered. Access denied.',
            ]);
        }

        // 3. Rate Limit / Lockout check
        $this->ensureIsNotRateLimited($userName, $maxAttempts);

        // 4. Attempt Authentication
        if (! Auth::attempt($this->only('email', 'password'), $this->boolean('remember'))) {
            RateLimiter::hit($this->throttleKey(), $lockoutMinutes * 60);

            $attempts = RateLimiter::attempts($this->throttleKey());
            $status = $attempts >= $maxAttempts ? 'locked' : 'failed';
            $reason = !$user ? 'User Account Not Found' : ($attempts >= $maxAttempts ? "Account Lockout Reached ({$maxAttempts} failed attempts)" : 'Incorrect Password');

            $this->logAttempt($status, $userName, false, $reason);

            if ($attempts >= $maxAttempts) {
                event(new Lockout($this));
                $seconds = RateLimiter::availableIn($this->throttleKey());
                throw ValidationException::withMessages([
                    'email' => trans('auth.throttle', [
                        'seconds' => $seconds,
                        'minutes' => ceil($seconds / 60),
                    ]),
                ]);
            }


            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        // 5. Successful Login
        RateLimiter::clear($this->throttleKey());
        $this->logAttempt('success', $userName, false, 'Authentication Successful');
    }

    /**
     * Helper to log login attempt with user name, email, IP, and location details.
     */
    protected function logAttempt(string $status, string $userName, bool $isBot = false, ?string $reason = null): void
    {
        $ip = $this->ip();
        $location = GeoIPService::getLocation($ip);
        $userAgent = $this->userAgent() ?? '';

        if (!$isBot && (empty($userAgent) || preg_match('/(bot|crawl|spider|curl|wget|python|postman|guzzle)/i', $userAgent))) {
            $isBot = true;
        }

        LoginAttempt::create([
            'email'            => $this->string('email')->lower()->value() ?: 'unknown',
            'user_name'        => $userName,
            'ip_address'       => $ip,
            'user_agent'       => Str::limit($userAgent, 500),
            'status'           => $status,
            'failure_reason'   => $reason,
            'is_bot_suspected' => $isBot,
            'country'          => $location['country'],
            'country_code'     => $location['country_code'],
            'region'           => $location['region'],
            'city'             => $location['city'],
            'latitude'         => $location['latitude'],
            'longitude'        => $location['longitude'],
            'isp'              => $location['isp'],
        ]);
    }

    public function ensureIsNotRateLimited(string $userName = 'Unknown', int $maxAttempts = 5): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), $maxAttempts)) {
            return;
        }


        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    public function throttleKey(): string
    {
        return Str::transliterate(Str::lower($this->string('email')).'|'.$this->ip());
    }
}
