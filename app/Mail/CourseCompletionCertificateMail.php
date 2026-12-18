<?php

namespace App\Mail;

use App\Models\Certificate;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CourseCompletionCertificateMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Certificate $certificate,
        public array $brand = []
    ) {
    }

    public function envelope(): Envelope
    {
        $brandName = $this->brand['brandName'] ?? \App\Models\Setting::siteName();
        $courseTitle = $this->certificate->course?->title ?? $this->certificate->title;

        return new Envelope(
            subject: "Congratulations! Your {$brandName} Certificate for {$courseTitle} ({$this->certificate->certificate_code})",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.course-completed-certificate',
        );
    }
}
