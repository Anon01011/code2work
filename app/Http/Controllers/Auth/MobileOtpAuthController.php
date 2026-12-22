<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\CartTrackingService;
use App\Services\MobileOtpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MobileOtpAuthController extends Controller
{
    public function requestOtp(Request $request, MobileOtpService $otpService): RedirectResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'min:7', 'max:25'],
            'website' => ['nullable', 'string'],
        ]);

        $otpService->requestOtp($request, $validated['phone']);

        return back()->with('status', 'If a student account is registered with that mobile number, a 6-digit login OTP has been sent.');
    }

    public function verifyOtp(
        Request $request,
        MobileOtpService $otpService,
        CartTrackingService $cartService
    ): RedirectResponse {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'min:7', 'max:25'],
            'otp' => ['required', 'string', 'regex:/^\d{6}$/'],
            'remember' => ['nullable', 'boolean'],
            'website' => ['nullable', 'string'],
        ], [
            'otp.regex' => 'Enter the 6-digit numeric verification code.',
        ]);

        $student = $otpService->verifyOtp($request, $validated['phone'], $validated['otp']);

        Auth::login($student, $request->boolean('remember'));
        $request->session()->regenerate();
        $cartService->flushPendingGuestCart($request, $student);

        return redirect()->intended(route('student.dashboard', absolute: false));
    }

    public function requestEmailOtp(Request $request, MobileOtpService $otpService): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
            'website' => ['nullable', 'string'],
        ]);

        $otpService->requestEmailOtp($request, $validated['email']);

        return back()->with('status', 'If a student account is registered with that email address, a 6-digit login OTP has been sent.');
    }

    public function verifyEmailOtp(
        Request $request,
        MobileOtpService $otpService,
        CartTrackingService $cartService
    ): RedirectResponse {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
            'otp' => ['required', 'string', 'regex:/^\d{6}$/'],
            'remember' => ['nullable', 'boolean'],
            'website' => ['nullable', 'string'],
        ], [
            'otp.regex' => 'Enter the 6-digit numeric verification code.',
        ]);

        $student = $otpService->verifyEmailOtp($request, $validated['email'], $validated['otp']);

        Auth::login($student, $request->boolean('remember'));
        $request->session()->regenerate();
        $cartService->flushPendingGuestCart($request, $student);

        return redirect()->intended(route('student.dashboard', absolute: false));
    }
}
