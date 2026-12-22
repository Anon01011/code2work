<?php

namespace App\Services;

use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

/**
 * Encapsulates Razorpay Order creation, cryptographic HMAC signature validation,
 * and idempotent course enrollment activation for both online & verified offline payments.
 */
class RazorpayService
{
    public function gatewayConfig(): array
    {
        $toggleEnabled = Setting::getValue('razorpay_enabled', '0') === '1';
        $keyId = trim((string) Setting::getValue('razorpay_key_id', ''));
        $keySecret = trim((string) Setting::getValue('razorpay_key_secret', ''));
        $configured = $keyId !== '' && $keySecret !== '';

        return [
            'razorpay_toggle_enabled' => $toggleEnabled,
            'razorpay_configured' => $configured,
            'razorpay_enabled' => $toggleEnabled && $configured,
            'razorpay_mode' => Setting::getValue('razorpay_mode', 'test') === 'live' ? 'live' : 'test',
            'razorpay_key_id' => $keyId,
            'razorpay_key_secret' => $keySecret,
            'razorpay_webhook_secret' => trim((string) Setting::getValue('razorpay_webhook_secret', '')),
            'offline_payment_enabled' => Setting::getValue('offline_payment_enabled', '1') === '1',
            'offline_payment_title' => trim((string) Setting::getValue('offline_payment_title', 'Offline Bank Transfer / UPI')) ?: 'Offline Bank Transfer / UPI',
            'offline_payment_instructions' => trim((string) Setting::getValue('offline_payment_instructions', '')),
            'offline_require_proof' => Setting::getValue('offline_require_proof', '0') === '1',
            'currency' => strtoupper(trim((string) Setting::getValue('payment_currency', 'INR')) ?: 'INR'),
        ];
    }

    /**
     * Create a server-side Razorpay Order via Razorpay Orders API.
     *
     * @return array{id: string, amount: int, currency: string, receipt: string}
     */
    public function createOrder(Payment $payment, Course $course): array
    {
        $config = $this->gatewayConfig();

        if (! $config['razorpay_enabled'] || $config['razorpay_key_id'] === '' || $config['razorpay_key_secret'] === '') {
            throw new \RuntimeException('Razorpay payment gateway is not configured or enabled.');
        }

        $amountInSubunits = (int) round($payment->amount * 100);
        if ($amountInSubunits < 100) {
            throw new \RuntimeException('Order amount must be at least 1.00 unit in ' . $payment->currency . '.');
        }

        $response = Http::withBasicAuth($config['razorpay_key_id'], $config['razorpay_key_secret'])
            ->acceptJson()
            ->timeout(15)
            ->post('https://api.razorpay.com/v1/orders', [
                'amount' => $amountInSubunits,
                'currency' => $payment->currency,
                'receipt' => $payment->receipt_number,
                'notes' => [
                    'course_id' => (string) $course->id,
                    'course_slug' => (string) $course->slug,
                    'user_id' => (string) $payment->user_id,
                    'payment_id' => (string) $payment->id,
                ],
            ]);

        if (! $response->successful() || ! $response->json('id')) {
            $errorMsg = $response->json('error.description') ?: 'Unable to initialize Razorpay order. Please verify your API keys.';
            throw new \RuntimeException($errorMsg);
        }

        return [
            'id' => (string) $response->json('id'),
            'amount' => (int) $response->json('amount'),
            'currency' => (string) $response->json('currency'),
            'receipt' => (string) ($response->json('receipt') ?? $payment->receipt_number),
        ];
    }

    /**
     * Verify Razorpay Checkout callback HMAC-SHA256 signature in constant time.
     */
    public function verifyPaymentSignature(string $orderId, string $paymentId, string $signature): bool
    {
        $secret = trim((string) Setting::getValue('razorpay_key_secret', ''));
        if ($secret === '' || $orderId === '' || $paymentId === '' || $signature === '') {
            return false;
        }

        $expected = hash_hmac('sha256', $orderId . '|' . $paymentId, $secret);

        return hash_equals($expected, $signature);
    }

    /**
     * Verify Razorpay Webhook payload HMAC-SHA256 signature in constant time.
     */
    public function verifyWebhookSignature(string $rawPayload, string $headerSignature): bool
    {
        $secret = trim((string) Setting::getValue('razorpay_webhook_secret', ''));
        if ($secret === '' || $rawPayload === '' || $headerSignature === '') {
            return false;
        }

        $expected = hash_hmac('sha256', $rawPayload, $secret);

        return hash_equals($expected, $headerSignature);
    }

    /**
     * Idempotently activate enrollment for a paid/verified Payment inside a transaction.
     */
    public function activateEnrollmentForPayment(
        Payment $payment,
        ?int $verifiedByUserId = null,
        ?string $adminNotes = null,
        bool $sendInvoice = true
    ): Enrollment {
        $newlyPaidPaymentId = null;

        $enrollment = DB::transaction(function () use ($payment, $verifiedByUserId, $adminNotes, &$newlyPaidPaymentId) {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::lockForUpdate()->findOrFail($payment->id);
            $wasAlreadyPaid = $lockedPayment->status === 'paid';

            $firstLessonId = CourseLesson::where('course_id', $lockedPayment->course_id)
                ->where('is_published', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->value('id');

            $enrollment = Enrollment::firstOrCreate(
                [
                    'user_id' => $lockedPayment->user_id,
                    'course_id' => $lockedPayment->course_id,
                ],
                [
                    'progress_percent' => 0,
                    'completed_lessons' => 0,
                    'current_lesson_id' => $firstLessonId,
                    'status' => 'active',
                    'enrolled_at' => now(),
                ]
            );

            $updates = [
                'status' => 'paid',
                'enrollment_id' => $enrollment->id,
                'paid_at' => $lockedPayment->paid_at ?? now(),
            ];

            if ($verifiedByUserId !== null) {
                $updates['verified_by'] = $verifiedByUserId;
                $updates['verified_at'] = $lockedPayment->verified_at ?? now();
            }

            if ($adminNotes !== null) {
                $updates['admin_notes'] = $adminNotes;
            }

            $lockedPayment->update($updates);
            app(CartTrackingService::class)->markConverted($lockedPayment->user_id, $lockedPayment->course_id, $lockedPayment->id);

            if (! $wasAlreadyPaid) {
                $newlyPaidPaymentId = $lockedPayment->id;
            }

            return $enrollment;
        });

        if ($sendInvoice && $newlyPaidPaymentId !== null) {
            $freshPayment = Payment::find($newlyPaidPaymentId);
            if ($freshPayment && $freshPayment->status === 'paid') {
                app(StudentMailService::class)->sendPaymentInvoice($freshPayment);
            }
        }

        return $enrollment;
    }
}
