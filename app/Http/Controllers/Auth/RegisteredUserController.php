<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\User;
use App\Rules\StrongPasswordNotEmail;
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
    public function store(Request $request): RedirectResponse
    {
        if (Setting::getValue('registration_open', '1') === '0') {
            abort(403, 'Student registration is currently closed.');
        }

        $normalizedEmail = strtolower(trim((string) $request->input('email', '')));
        $request->merge(['email' => $normalizedEmail]);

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
            'target_role' => 'nullable|string|max:150',
        ]);

        $user = User::create([
            'name' => trim((string) $request->name),
            'email' => $normalizedEmail,
            'password' => Hash::make($request->password),
            'is_admin' => false,
            'cohort' => 'Cohort ' . now()->format('M Y'),
            'target_role' => $request->input('target_role') ?: 'Full Stack Developer',
        ]);

        // Students start with zero course enrollments until assigned by an Admin
        // (or self-enrolled when enabled in Settings).
        event(new Registered($user));

        Auth::login($user);

        return redirect()->intended(route('student.dashboard', absolute: false));
    }
}
