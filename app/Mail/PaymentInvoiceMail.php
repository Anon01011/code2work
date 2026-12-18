<?php

namespace App\Mail;

use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentInvoiceMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Payment $payment,
        public array $brand = []
    ) {
    }

    public function envelope(): Envelope
    {
        $brandName = $this->brand['brandName'] ?? \App\Models\Setting::siteName();
        $courseTitle = $this->payment->course?->title ?? 'Course Enrollment';

        return new Envelope(
            subject: "[{$brandName} Invoice {$this->payment->receipt_number}] Confirmed — {$courseTitle}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.payment-invoice',
        );
    }
}
