<?php

namespace App\Mail;

use App\Models\ContactInquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CourseInquiryAdminMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public ContactInquiry $inquiry,
        public string $siteName = 'Application'
    ) {
        if ($this->siteName === 'Application') {
            $this->siteName = \App\Models\Setting::siteName();
        }
    }

    public function envelope(): Envelope
    {
        $courseLabel = $this->inquiry->course?->title;
        $prefix = $courseLabel ? "[{$this->siteName} Inquiry: {$courseLabel}]" : "[{$this->siteName} Admissions]";

        return new Envelope(
            subject: "{$prefix} {$this->inquiry->subject}",
            replyTo: [$this->inquiry->email],
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.inquiry-received',
        );
    }
}
