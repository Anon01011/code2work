<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\User;
use App\Rules\StrongPasswordNotEmail;
use App\Services\CartTrackingService;
use App\Support\LegalPages;
use App\Support\PhoneHelper;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the student registration view.
     */
    public function create(): Response
    {
        if (Setting::getValue('registration_open', '1') === '0') {
            abort(403, 'Student registration is currently closed.');
        }

        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming student registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request, CartTrackingService $cartService): RedirectResponse
    {
        if (Setting::getValue('registration_open', '1') === '0') {
            abort(403, 'Student registration is currently closed.');
        }

        $normalizedEmail = strtolower(trim((string) $request->input('email', '')));
        $request->merge(['email' => $normalizedEmail]);

        $requireLegalAcceptance = LegalPages::hasRequiredRegisterPolicies();

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'unique:' . User::class,
                function (string $attribute, mixed $value, \Closure $fail) {
                    if (User::whereRaw('LOWER(TRIM(email)) = ?', [strtolower(trim((string) $value))])->exists()) {
                        $fail('An account with this email address already exists. Please log in or use a different email.');
                    }
                },
            ],
            'password' => ['required', 'confirmed', new StrongPasswordNotEmail($normalizedEmail)],
            'accept_legal' => $requireLegalAcceptance ? ['required', 'accepted'] : ['nullable'],
            'phone' => [
                'nullable',
                'string',
                'max:40',
                function (string $attribute, mixed $value, \Closure $fail) {
                    $raw = trim((string) ($value ?? ''));
                    if ($raw === '') {
                        return;
                    }
                    if (PhoneHelper::normalize($raw) === null) {
                        $fail('Enter a valid mobile number (7 to 15 digits).');

                        return;
                    }
                    if (PhoneHelper::existsForOtherUser($raw)) {
                        $fail('This mobile number is already associated with another account.');
                    }
                },
            ],
            'target_role' => 'nullable|string|max:150',
        ]);

        $rawPhone = trim((string) ($request->input('phone') ?? ''));

        $user = new User([
            'name' => trim((string) $request->name),
            'email' => $normalizedEmail,
            'password' => Hash::make($request->password),
            'phone' => $rawPhone !== '' ? $rawPhone : null,
            'phone_normalized' => PhoneHelper::normalize($rawPhone),
            'cohort' => 'Cohort ' . now()->format('M Y'),
            'target_role' => $request->input('target_role') ?: 'Full Stack Developer',
            'legal_accepted_at' => $requireLegalAcceptance ? now() : null,
        ]);
        $user->is_admin = false;
        $user->save();

        // Students start with zero course enrollments until assigned by an Admin
        // (or self-enrolled when enabled in Settings).
        $requireVerification = Setting::getValue('require_email_verification', '0') === '1';
        $verificationMailSent = true;
        if ($requireVerification) {
            try {
                event(new Registered($user));
            } catch (\Throwable $e) {
                $verificationMailSent = false;
                \Illuminate\Support\Facades\Log::warning('Initial verification email failed after student registration.', [
                    'user_id' => $user->id,
                    'host' => config('mail.mailers.smtp.host'),
                    'error' => $e->getMessage(),
                ]);
            }
        }

        Auth::login($user);
        $cartService->flushPendingGuestCart($request, $user);

        if ($requireVerification) {
            if (! $verificationMailSent) {
                return redirect()
                    ->route('verification.notice')
                    ->with('error', 'Your account was created, but we could not send the verification email right now (SMTP configuration error). Please try resending later or contact an administrator.');
            }

            return redirect()
                ->route('verification.notice')
                ->with('status', 'verification-link-sent');
        }

        return redirect()->intended(route('student.dashboard', absolute: false));
    }
}
