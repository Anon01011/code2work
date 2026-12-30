<?php

namespace App\Services;

use App\Mail\CartReminderMail;
use App\Mail\CourseCompletionCertificateMail;
use App\Mail\InstallmentReminderMail;
use App\Mail\MobileOtpMail;
use App\Mail\PaymentInvoiceMail;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Centralizes dynamic Admin SMTP configuration, brand theme metadata for email templates,
 * and fail-safe dispatch of transactional student emails (invoices, cart reminders, certificates, OTP).
 */
class StudentMailService
{
    /**
     * Resolve sanitized brand tokens for HTML emails.
     *
     * @return array{brandName: string, brandTagline: string, accentColor: string, supportEmail: string, supportPhone: string, siteUrl: string, address: string}
     */
    public function brandContext(): array
    {
        $settings = Setting::whereIn('key', [
            'site_name', 'site_tagline', 'primary_color', 'contact_email',
            'contact_phone', 'site_url', 'address',
        ])->pluck('value', 'key')->all();

        $rawHex = trim((string) ($settings['primary_color'] ?? '#ff0000'));
        $accentColor = preg_match('/^#[0-9a-fA-F]{6}$/', $rawHex) ? $rawHex : '#ff0000';

        $supportEmail = trim((string) ($settings['contact_email'] ?? ''));
        if ($supportEmail === '' || ! filter_var($supportEmail, FILTER_VALIDATE_EMAIL)) {
            $supportEmail = (string) (config('mail.from.address') ?: 'no-reply@example.com');
        }

        return [
            'brandName' => trim((string) ($settings['site_name'] ?? '')) ?: 'Application',
            'brandTagline' => trim((string) ($settings['site_tagline'] ?? '')),
            'accentColor' => $accentColor,
            'supportEmail' => $supportEmail,
            'supportPhone' => trim((string) ($settings['contact_phone'] ?? '+1 (800) 555-0248')),
            'siteUrl' => rtrim(trim((string) ($settings['site_url'] ?? config('app.url', url('/')))) ?: url('/'), '/'),
            'address' => trim((string) ($settings['address'] ?? '450 Mission Street, Suite 400, San Francisco, CA')),
        ];
    }

    /**
     * Apply Admin-configured SMTP transport outside automated tests.
     */
    public function applyDynamicMailerConfig(): array
    {
        $settings = Setting::allDecrypted();

        if (! app()->environment('testing') && ! empty($settings['smtp_host']) && ! empty($settings['smtp_username'])) {
            $enc = strtolower(trim((string) ($settings['smtp_encryption'] ?? 'tls')));
            $scheme = $enc === 'ssl' ? 'smtps' : 'smtp';

            Config::set('mail.default', 'smtp');
            Config::set('mail.mailers.smtp.scheme', $scheme);
            Config::set('mail.mailers.smtp.host', trim((string) $settings['smtp_host']));
            Config::set('mail.mailers.smtp.port', (int) ($settings['smtp_port'] ?? 587));
            Config::set('mail.mailers.smtp.username', trim((string) $settings['smtp_username']));
            Config::set('mail.mailers.smtp.password', (string) ($settings['smtp_password'] ?? ''));
            Config::set('mail.mailers.smtp.encryption', $enc === 'none' ? null : $enc);
            Mail::purge('smtp');
        }

        $fromEmail = trim((string) ($settings['smtp_from_email'] ?? ''));
        if ($fromEmail !== '' && filter_var($fromEmail, FILTER_VALIDATE_EMAIL)) {
            Config::set('mail.from.address', $fromEmail);
        }

        $fromName = trim((string) ($settings['smtp_from_name'] ?? ($settings['site_name'] ?? ''))) ?: 'Application';
        if ($fromName !== '') {
            Config::set('mail.from.name', $fromName);
        }

        return $settings;
    }

    public function sendPaymentInvoice(Payment $payment): bool
    {
        $payment->loadMissing(['user:id,name,email,phone,cohort', 'course:id,title,slug,category,duration']);
        $email = trim((string) ($payment->user?->email ?? ''));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        $this->applyDynamicMailerConfig();

        try {
            Mail::to($email)->send(new PaymentInvoiceMail($payment, $this->brandContext()));

            return true;
        } catch (\Throwable $e) {
            Log::warning('Payment invoice email dispatch failed.', [
                'payment_id' => $payment->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    public function sendCartReminder(CourseCartItem $cartItem, ?string $customNote = null): bool
    {
        $cartItem->loadMissing(['user:id,name,email,phone', 'course:id,title,slug,category,duration,price,discount_price,is_free']);
        $email = trim((string) ($cartItem->user?->email ?? ''));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        $this->applyDynamicMailerConfig();

        try {
            Mail::to($email)->send(new CartReminderMail($cartItem, $customNote, $this->brandContext()));

            return true;
        } catch (\Throwable $e) {
            Log::warning('Cart reminder email dispatch failed.', [
                'cart_item_id' => $cartItem->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    public function sendCourseCompletionCertificate(Certificate $certificate): bool
    {
        $certificate->loadMissing(['user:id,name,email,cohort', 'course:id,title,slug,category,duration,instructor_name']);
        $email = trim((string) ($certificate->user?->email ?? ''));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        $this->applyDynamicMailerConfig();

        try {
            Mail::to($email)->send(new CourseCompletionCertificateMail($certificate, $this->brandContext()));

            return true;
        } catch (\Throwable $e) {
            Log::warning('Course completion certificate email dispatch failed.', [
                'certificate_id' => $certificate->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    public function sendMobileLoginOtp(User $user, string $otpCode, int $expiryMinutes, string $ipAddress, string $otpMethod = 'mobile'): bool
    {
        $email = trim((string) ($user->email ?? ''));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        $this->applyDynamicMailerConfig();

        try {
            Mail::to($email)->send(new MobileOtpMail($user, $otpCode, $expiryMinutes, $ipAddress, $this->brandContext(), $otpMethod));

            return true;
        } catch (\Throwable $e) {
            Log::warning('Login OTP email dispatch failed.', [
                'user_id' => $user->id,
                'method' => $otpMethod,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    public function sendInstallmentReminder(User $student, Course $course, array $summary, string $currency = 'INR', ?string $customNote = null): bool
    {
        $email = trim((string) ($student->email ?? ''));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        $this->applyDynamicMailerConfig();

        try {
            Mail::to($email)->send(new InstallmentReminderMail($student, $course, $summary, $currency, $customNote, $this->brandContext()));

            return true;
        } catch (\Throwable $e) {
            Log::warning('Installment reminder email dispatch failed.', [
                'student_id' => $student->id,
                'course_id' => $course->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    /**
     * Send any branded installment lifecycle email using dynamic SMTP and brand context.
     * Throws on transport failure so callers (such as queued reminder logs) can record & retry.
     *
     * @param  array<string, mixed>  $payload
     */
    public function sendInstallmentLifecycleEmail(string $recipientEmail, string $eventType, array $payload): bool
    {
        $email = trim($recipientEmail);
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        $this->applyDynamicMailerConfig();

        Mail::to($email)->send(new \App\Mail\InstallmentLifecycleMail($eventType, $payload, $this->brandContext()));

        return true;
    }

    /**
     * Safely dispatch an installment lifecycle notification without interrupting payment transactions.
     *
     * @param  array<string, mixed>  $payload
     */
    public function dispatchInstallmentEventSafely(string $recipientEmail, string $eventType, array $payload): bool
    {
        try {
            return $this->sendInstallmentLifecycleEmail($recipientEmail, $eventType, $payload);
        } catch (\Throwable $e) {
            Log::warning('Installment lifecycle email dispatch failed.', [
                'event_type' => $eventType,
                'recipient' => $recipientEmail,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }
}
