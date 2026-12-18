<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Str;

/**
 * Enforces strong password complexity while rejecting passwords equal to,
 * derived from, or containing the account email address / local-part.
 */
class StrongPasswordNotEmail implements ValidationRule
{
    public function __construct(
        private readonly ?string $email = null
    ) {
    }

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || $value === '') {
            $fail('The :attribute field is required.');

            return;
        }

        if (mb_strlen($value) < 8) {
            $fail('The :attribute must be at least 8 characters.');

            return;
        }

        if (! preg_match('/[A-Z]/', $value) || ! preg_match('/[a-z]/', $value)) {
            $fail('The :attribute must include both uppercase and lowercase letters.');

            return;
        }

        if (! preg_match('/\d/', $value)) {
            $fail('The :attribute must include at least one number.');

            return;
        }

        if (! preg_match('/[^A-Za-z0-9\s]/', $value)) {
            $fail('The :attribute must include at least one special character (e.g. !@#$%).');

            return;
        }

        $lowerVal = Str::lower(trim($value));
        $bannedWeak = ['password', 'password123', 'admin123', 'qwerty123', 'welcome123', '12345678'];
        if (in_array($lowerVal, $bannedWeak, true)) {
            $fail('Please choose a stronger password that is not commonly guessed.');

            return;
        }

        $normalizedEmail = Str::lower(trim((string) ($this->email ?? '')));
        if ($normalizedEmail !== '') {
            if ($lowerVal === $normalizedEmail || str_contains($lowerVal, $normalizedEmail)) {
                $fail('The :attribute cannot be the same as or contain your email address.');

                return;
            }

            $localPart = Str::before($normalizedEmail, '@');
            if (mb_strlen($localPart) >= 4 && ($lowerVal === $localPart || str_contains($lowerVal, $localPart))) {
                $fail('The :attribute cannot match or contain your email username.');
            }
        }
    }
}
