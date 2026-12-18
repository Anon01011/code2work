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
    public function __construct(
        private readonly StudentMailService $mailService
    ) {
    }

    public function notifyAdmin(ContactInquiry $inquiry): void
    {
        $settings = $this->mailService->applyDynamicMailerConfig();
        $recipient = trim((string) ($settings['contact_email'] ?? ''));

        if ($recipient === '' || ! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            $recipient = config('mail.from.address');
        }

        if (! $recipient || ! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            return;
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
