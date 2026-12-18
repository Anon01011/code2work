<?php

namespace App\Support;

use App\Models\User;

class PhoneHelper
{
    /**
     * Strip non-digit characters to canonical digit string for normalized lookup & uniqueness.
     */
    public static function normalize(?string $phone): ?string
    {
        if ($phone === null) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', trim($phone));
        if ($digits === '' || strlen($digits) < 7 || strlen($digits) > 15) {
            return null;
        }

        return $digits;
    }

    /**
     * Resolve an eligible student account unambiguously by mobile number.
     * Supports exact E.164 digit match or unique 10-digit national suffix fallback.
     */
    public static function findUniqueStudentByPhone(string $rawPhone): ?User
    {
        $normalized = self::normalize($rawPhone);
        if ($normalized === null) {
            return null;
        }

        $exactMatches = User::where('is_admin', false)
            ->where('phone_normalized', $normalized)
            ->get();

        if ($exactMatches->count() === 1) {
            return $exactMatches->first();
        }

        // Fall back only when input is >=10 digits and matches exactly one student's last 10 digits
        if ($exactMatches->isEmpty() && strlen($normalized) >= 10) {
            $suffix10 = substr($normalized, -10);
            $suffixMatches = User::where('is_admin', false)
                ->whereNotNull('phone_normalized')
                ->where('phone_normalized', 'like', '%' . $suffix10)
                ->get()
                ->filter(fn (User $u) => substr((string) $u->phone_normalized, -10) === $suffix10)
                ->values();

            if ($suffixMatches->count() === 1) {
                return $suffixMatches->first();
            }
        }

        return null;
    }

    /**
     * Check whether a phone number is already claimed by another account.
     */
    public static function existsForOtherUser(?string $rawPhone, ?int $ignoreUserId = null): bool
    {
        $normalized = self::normalize($rawPhone);
        if ($normalized === null) {
            return false;
        }

        $query = User::where('phone_normalized', $normalized)
            ->when($ignoreUserId, fn ($q) => $q->where('id', '!=', $ignoreUserId));

        if ($query->exists()) {
            return true;
        }

        if (strlen($normalized) >= 10) {
            $suffix10 = substr($normalized, -10);

            return User::whereNotNull('phone_normalized')
                ->when($ignoreUserId, fn ($q) => $q->where('id', '!=', $ignoreUserId))
                ->where('phone_normalized', 'like', '%' . $suffix10)
                ->get(['id', 'phone_normalized'])
                ->contains(fn (User $u) => substr((string) $u->phone_normalized, -10) === $suffix10);
        }

        return false;
    }
}
