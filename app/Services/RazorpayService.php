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
                'notes' => array_filter([
                    'course_id' => (string) $course->id,
                    'course_slug' => (string) $course->slug,
                    'user_id' => (string) $payment->user_id,
                    'payment_id' => (string) $payment->id,
                    'payment_plan' => (string) ($payment->payment_plan ?: 'full'),
                    'installment' => $payment->installment_number
                        ? "{$payment->installment_number}/" . ($payment->total_installments ?: $payment->installment_number)
                        : null,
                ], fn ($v) => $v !== null),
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
     * Respects `installment_unlock_policy` when a course is paid in installments.
     */
    public function activateEnrollmentForPayment(
        Payment $payment,
        ?int $verifiedByUserId = null,
        ?string $adminNotes = null,
        bool $sendInvoice = true
    ): ?Enrollment {
        $newlyPaidPaymentId = null;

        $enrollment = DB::transaction(function () use ($payment, $verifiedByUserId, $adminNotes, &$newlyPaidPaymentId) {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::lockForUpdate()->findOrFail($payment->id);
            $wasAlreadyPaid = $lockedPayment->status === 'paid';
            $course = Course::find($lockedPayment->course_id);

            $alreadyPaidBefore = (float) Payment::where('user_id', $lockedPayment->user_id)
                ->where('course_id', $lockedPayment->course_id)
                ->where('status', 'paid')
                ->where('id', '!=', $lockedPayment->id)
                ->sum('amount');
            $totalPaidAfter = round($alreadyPaidBefore + (float) $lockedPayment->amount, 2);

            $unlockPolicy = (string) Setting::getValue('installment_unlock_policy', 'on_first_payment');
            $shouldUnlock = true;
            if (
                $lockedPayment->payment_plan === 'installment'
                && $unlockPolicy === 'on_full_payment'
                && $course
                && $totalPaidAfter + 0.01 < $course->effective_price
            ) {
                $shouldUnlock = false;
            }

            $enrollment = Enrollment::where('user_id', $lockedPayment->user_id)
                ->where('course_id', $lockedPayment->course_id)
                ->first();

            $agreedSnapshot = [];
            if ($lockedPayment->payment_plan === 'installment' && $course) {
                $schedule = app(InstallmentPlanService::class)->buildCourseSchedule($course, $lockedPayment->paid_at ? \Carbon\Carbon::parse($lockedPayment->paid_at) : now());
                $agreedSnapshot = [
                    'agreed_fee' => (float) $course->effective_price,
                    'agreed_currency' => strtoupper((string) ($lockedPayment->currency ?: 'INR')),
                    'agreed_installment_count' => (int) ($lockedPayment->total_installments ?: $schedule['count']),
                    'agreed_schedule_json' => $schedule['installments'],
                ];
            }

            if ($shouldUnlock && ! $enrollment) {
                $firstLessonId = CourseLesson::where('course_id', $lockedPayment->course_id)
                    ->where('is_published', true)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->value('id');

                $enrollment = Enrollment::create(array_merge([
                    'user_id' => $lockedPayment->user_id,
                    'course_id' => $lockedPayment->course_id,
                    'progress_percent' => 0,
                    'completed_lessons' => 0,
                    'current_lesson_id' => $firstLessonId,
                    'status' => 'active',
                    'enrolled_at' => now(),
                ], $agreedSnapshot));
            } elseif ($enrollment && $enrollment->agreed_fee === null && ! empty($agreedSnapshot)) {
                $enrollment->update($agreedSnapshot);
            }

            $updates = [
                'status' => 'paid',
                'enrollment_id' => $enrollment?->id,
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

        if ($newlyPaidPaymentId !== null) {
            $freshPayment = Payment::with(['user', 'course', 'enrollment'])->find($newlyPaidPaymentId);
            if ($freshPayment && $freshPayment->status === 'paid') {
                $invoice = app(InvoiceService::class)->syncInvoiceForPayment($freshPayment);
                $adminNotifications = app(AdminNotificationService::class);
                $adminNotifications->notifyPaymentPaid($freshPayment);

                $isInstallment = $freshPayment->payment_plan === 'installment';
                if ($isInstallment && (int) ($freshPayment->installment_number ?? 1) === 1) {
                    $adminNotifications->notifyInstallmentEnrolled($freshPayment, $enrollment);
                }

                $summary = ($freshPayment->course)
                    ? app(InstallmentPlanService::class)->studentCoursePaymentSummary($freshPayment->user_id, $freshPayment->course)
                    : null;

                $isPlanCompleted = $isInstallment && $summary && ($summary['is_fully_paid'] ?? false);
                if ($isPlanCompleted) {
                    $adminNotifications->notifyInstallmentCompleted($freshPayment);
                    if ($enrollment && $enrollment->progress_percent >= 100) {
                        app(LmsProgressService::class)->syncEnrollment($enrollment->fresh());
                    }
                }

                if ($sendInvoice) {
                    $mailService = app(StudentMailService::class);
                    $mailService->sendPaymentInvoice($freshPayment);

                    if ($isInstallment && $freshPayment->user && $freshPayment->course && $summary) {
                        $payload = [
                            'student' => $freshPayment->user,
                            'course' => $freshPayment->course,
                            'summary' => $summary,
                            'payment' => $freshPayment,
                            'invoice' => $invoice,
                            'installment_number' => $freshPayment->installment_number ?? 1,
                            'total_installments' => $freshPayment->total_installments ?? ($summary['total_installments_count'] ?? 1),
                            'amount_paid' => (float) $freshPayment->amount,
                            'remaining_balance' => (float) ($summary['remaining_balance'] ?? 0),
                            'currency' => strtoupper((string) $freshPayment->currency),
                        ];

                        if ((int) ($freshPayment->installment_number ?? 1) === 1 && ! $isPlanCompleted) {
                            $mailService->dispatchInstallmentEventSafely($freshPayment->user->email, 'plan_created', $payload);
                        } elseif ($isPlanCompleted) {
                            $mailService->dispatchInstallmentEventSafely($freshPayment->user->email, 'plan_completed', $payload);
                        } else {
                            $mailService->dispatchInstallmentEventSafely($freshPayment->user->email, 'payment_success', $payload);
                        }
                    }
                }
            }
        }

        return $enrollment;
    }
}
