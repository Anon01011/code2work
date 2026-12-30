<?php

namespace App\Mail;

use App\Models\Course;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InstallmentReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $student,
        public Course $course,
        public array $summary,
        public string $currency = 'INR',
        public ?string $customNote = null,
        public array $brand = []
    ) {
    }

    public function envelope(): Envelope
    {
        $brandName = $this->brand['brandName'] ?? \App\Models\Setting::siteName();
        $nextNum = $this->summary['next_installment']['number'] ?? null;
        $label = $nextNum ? "Installment #{$nextNum}" : 'Tuition Balance';

        return new Envelope(
            subject: "[{$brandName}] Payment Reminder: {$label} Due — {$this->course->title}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.installment-reminder',
        );
    }
}
