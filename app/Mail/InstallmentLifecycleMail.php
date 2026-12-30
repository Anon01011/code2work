<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Branded Mailable covering all installment lifecycle events:
 * plan_created, upcoming_reminder, due_today, overdue_reminder,
 * payment_success, payment_failed, plan_completed,
 * offline_submitted, offline_approved, offline_rejected.
 */
class InstallmentLifecycleMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<string, mixed>  $payload
     * @param  array<string, string>  $brand
     */
    public function __construct(
        public string $eventType,
        public array $payload,
        public array $brand
    ) {
    }

    public function envelope(): Envelope
    {
        $siteName = $this->brand['site_name'] ?? 'Application';
        $courseTitle = $this->payload['course']?->title ?? 'Course';

        $subject = match ($this->eventType) {
            'plan_created' => "Your Course Installment Plan Has Been Created — {$courseTitle} | {$siteName}",
            'upcoming_reminder' => "Upcoming Installment Payment Reminder — {$courseTitle} | {$siteName}",
            'due_today' => "Your Course Installment Payment Is Due Today — {$courseTitle} | {$siteName}",
            'overdue_reminder' => "Your Course Installment Payment Is Overdue — {$courseTitle} | {$siteName}",
            'payment_success' => "Your Installment Payment Has Been Received — {$courseTitle} | {$siteName}",
            'payment_failed' => "Your Installment Payment Could Not Be Completed — {$courseTitle} | {$siteName}",
            'plan_completed' => "Your Course Payment Is Now Complete — {$courseTitle} | {$siteName}",
            'offline_submitted' => "Offline Payment Submitted for Verification — {$courseTitle} | {$siteName}",
            'offline_approved' => "Offline Payment Approved & Receipt Issued — {$courseTitle} | {$siteName}",
            'offline_rejected' => "Offline Payment Verification Update — {$courseTitle} | {$siteName}",
            default => "Installment Payment Update — {$courseTitle} | {$siteName}",
        };

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.installment-lifecycle',
            with: [
                'eventType' => $this->eventType,
                'payload' => $this->payload,
                'brand' => $this->brand,
            ],
        );
    }
}
