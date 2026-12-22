<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class EmailVerificationNotificationController extends Controller
{
    /**
     * Send a new email verification notification.
     */
    public function store(Request $request): RedirectResponse
    {
        if ($request->user()->hasVerifiedEmail()) {
            return redirect()->intended(route('dashboard', absolute: false));
        }

        try {
            $request->user()->sendEmailVerificationNotification();
        } catch (\Throwable $e) {
            Log::warning('Verification email dispatch failed.', [
                'user_id' => $request->user()->id,
                'host' => config('mail.mailers.smtp.host'),
                'error' => $e->getMessage(),
            ]);

            return back()->with(
                'error',
                'Unable to send the verification email right now due to SMTP configuration or mail server authentication failure. Please contact an administrator to verify Email / SMTP settings in Admin Settings.'
            );
        }

        return back()->with('status', 'verification-link-sent');
    }
}
