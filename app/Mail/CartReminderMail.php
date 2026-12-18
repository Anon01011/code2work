<?php

namespace App\Mail;

use App\Models\CourseCartItem;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CartReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public CourseCartItem $cartItem,
        public ?string $customNote = null,
        public array $brand = []
    ) {
    }

    public function envelope(): Envelope
    {
        $brandName = $this->brand['brandName'] ?? \App\Models\Setting::siteName();
        $courseTitle = $this->cartItem->course?->title ?? 'Your Saved Course';

        return new Envelope(
            subject: "[{$brandName}] Complete Your Enrollment in {$courseTitle}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.cart-reminder',
        );
    }
}
