<?php

namespace App\Services;

use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;

/**
 * Centralizes student course cart lifecycle and abandoned-checkout tracking.
 * Transitions: in_cart -> checkout_started -> payment_abandoned | converted (or removed).
 */
class CartTrackingService
{
    public function activeCurrency(): string
    {
        return strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR');
    }

    /**
     * Record or reactivate a student's course cart item unless already enrolled.
     */
    public function addToCart(User $user, Course $course, string $source = 'course_catalog'): ?CourseCartItem
    {
        if ($user->is_admin) {
            return null;
        }

        if (Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->exists()) {
            $this->markConverted($user->id, $course->id);

            return null;
        }

        $item = CourseCartItem::firstOrNew([
            'user_id' => $user->id,
            'course_id' => $course->id,
        ]);

        // Preserve checkout_started/payment_abandoned unless student previously removed or this is new
        $nextStatus = in_array($item->status, [
            CourseCartItem::STATUS_CHECKOUT_STARTED,
            CourseCartItem::STATUS_PAYMENT_ABANDONED,
        ], true)
            ? $item->status
            : CourseCartItem::STATUS_IN_CART;

        $item->fill([
            'status' => $nextStatus,
            'amount' => $course->effective_price,
            'currency' => $this->activeCurrency(),
            'source' => $source ?: ($item->source ?: 'course_catalog'),
            'added_at' => $item->added_at ?? now(),
            'follow_up_status' => $item->follow_up_status ?: 'pending',
        ]);
        $item->save();

        return $item;
    }

    /**
     * Flush any guest-queued cart course ID saved in session after student login/registration.
     */
    public function flushPendingGuestCart(Request $request, User $user): ?CourseCartItem
    {
        if ($user->is_admin || ! $request->hasSession()) {
            return null;
        }

        $courseId = (int) $request->session()->pull('pending_cart_course_id', 0);
        $source = (string) $request->session()->pull('pending_cart_source', 'public_catalog');
        if ($courseId <= 0) {
            return null;
        }

        $course = Course::where('status', 'published')->find($courseId);
        if (! $course) {
            return null;
        }

        return $this->addToCart($user, $course, $source);
    }

    /**
     * Mark that a student entered checkout (or started a payment order) without completing purchase yet.
     */
    public function markCheckoutStarted(User $user, Course $course, ?Payment $payment = null, string $source = 'checkout_page'): ?CourseCartItem
    {
        if ($user->is_admin) {
            return null;
        }

        if (Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->exists()) {
            return $this->markConverted($user->id, $course->id, $payment?->id);
        }

        $item = CourseCartItem::firstOrNew([
            'user_id' => $user->id,
            'course_id' => $course->id,
        ]);

        if ($item->status === CourseCartItem::STATUS_CONVERTED) {
            return $item;
        }

        $item->fill([
            'status' => CourseCartItem::STATUS_CHECKOUT_STARTED,
            'amount' => $payment ? $payment->amount : $course->effective_price,
            'currency' => $payment ? $payment->currency : $this->activeCurrency(),
            'payment_id' => $payment?->id ?? $item->payment_id,
            'source' => $item->source ?: $source,
            'added_at' => $item->added_at ?? now(),
            'checkout_started_at' => $item->checkout_started_at ?? now(),
            'follow_up_status' => $item->follow_up_status === 'recovered' ? 'pending' : ($item->follow_up_status ?: 'pending'),
        ]);
        $item->save();

        return $item;
    }

    /**
     * Record an abandoned or failed checkout attempt so Admins can follow up.
     */
    public function markAbandoned(int $userId, int $courseId, ?int $paymentId = null, ?string $reason = null): ?CourseCartItem
    {
        $item = CourseCartItem::firstOrNew([
            'user_id' => $userId,
            'course_id' => $courseId,
        ]);

        if ($item->status === CourseCartItem::STATUS_CONVERTED) {
            return $item;
        }

        if (! $item->exists) {
            $course = Course::find($courseId);
            if (! $course) {
                return null;
            }
            $item->amount = $course->effective_price;
            $item->currency = $this->activeCurrency();
            $item->added_at = now();
            $item->checkout_started_at = now();
            $item->source = 'checkout_page';
            $item->follow_up_status = 'pending';
        }

        $item->status = CourseCartItem::STATUS_PAYMENT_ABANDONED;
        $item->abandoned_at = now();
        if ($paymentId !== null) {
            $item->payment_id = $paymentId;
        }
        if ($reason !== null && trim($reason) !== '') {
            $item->abandoned_reason = mb_substr(trim($reason), 0, 500);
        }
        $item->save();

        return $item;
    }

    /**
     * Mark cart/abandoned checkout item as converted once the student is enrolled or paid.
     */
    public function markConverted(int $userId, int $courseId, ?int $paymentId = null): ?CourseCartItem
    {
        $item = CourseCartItem::where('user_id', $userId)
            ->where('course_id', $courseId)
            ->first();

        if (! $item) {
            return null;
        }

        $item->update([
            'status' => CourseCartItem::STATUS_CONVERTED,
            'payment_id' => $paymentId ?? $item->payment_id,
            'converted_at' => $item->converted_at ?? now(),
            'follow_up_status' => 'recovered',
        ]);

        return $item;
    }

    /**
     * Allow a student to remove an active cart item; keep audit status if payment was abandoned.
     */
    public function removeFromCart(CourseCartItem $item): void
    {
        if (in_array($item->status, [
            CourseCartItem::STATUS_IN_CART,
            CourseCartItem::STATUS_CHECKOUT_STARTED,
            CourseCartItem::STATUS_PAYMENT_ABANDONED,
        ], true)) {
            $item->update([
                'status' => CourseCartItem::STATUS_REMOVED,
                'abandoned_at' => $item->abandoned_at ?? now(),
                'abandoned_reason' => $item->abandoned_reason ?: 'Removed from cart by student.',
            ]);
        }
    }
}
