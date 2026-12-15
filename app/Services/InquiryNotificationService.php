<?php

namespace App\Services;

use App\Mail\CourseInquiryAdminMail;
use App\Models\ContactInquiry;
use App\Models\Setting;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class InquiryNotificationService
{
    public function notifyAdmin(ContactInquiry $inquiry): void
    {
        $settings = Setting::pluck('value', 'key')->all();
        $recipient = trim((string) ($settings['contact_email'] ?? ''));

        if ($recipient === '' || ! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            $recipient = config('mail.from.address');
        }

        if (! $recipient || ! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            return;
        }

        // Apply stored SMTP configuration only outside test harness when host & username are present
        if (! app()->environment('testing') && ! empty($settings['smtp_host']) && ! empty($settings['smtp_username'])) {
            Config::set('mail.default', 'smtp');
            Config::set('mail.mailers.smtp.host', $settings['smtp_host']);
            Config::set('mail.mailers.smtp.port', (int) ($settings['smtp_port'] ?? 587));
            Config::set('mail.mailers.smtp.username', $settings['smtp_username']);
            Config::set('mail.mailers.smtp.password', $settings['smtp_password'] ?? '');
            Config::set('mail.mailers.smtp.encryption', $settings['smtp_encryption'] ?? 'tls');
        }

        $fromEmail = trim((string) ($settings['smtp_from_email'] ?? ''));
        if ($fromEmail !== '' && filter_var($fromEmail, FILTER_VALIDATE_EMAIL)) {
            Config::set('mail.from.address', $fromEmail);
        }
        $fromName = trim((string) ($settings['smtp_from_name'] ?? ($settings['site_name'] ?? 'CODE2WORK')));
        if ($fromName !== '') {
            Config::set('mail.from.name', $fromName);
        }

        try {
            $inquiry->loadMissing('course:id,title');
            Mail::to($recipient)->send(new CourseInquiryAdminMail($inquiry));
        } catch (\Throwable $e) {
            Log::warning('Admin inquiry notification email failed to dispatch.', [
                'inquiry_id' => $inquiry->id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
