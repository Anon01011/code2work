<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class MobileOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $otpCode,
        public int $expiryMinutes,
        public string $ipAddress,
        public array $brand = []
    ) {
    }

    public function envelope(): Envelope
    {
        $brandName = $this->brand['brandName'] ?? \App\Models\Setting::siteName();

        return new Envelope(
            subject: "{$brandName} Login Verification Code (OTP)",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.mobile-otp',
        );
    }
}
