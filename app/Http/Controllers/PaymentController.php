<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use App\Services\CartTrackingService;
use App\Services\InstallmentPlanService;
use App\Services\LmsFileService;
use App\Services\RazorpayService;
use App\Support\OpaqueId;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PaymentController extends Controller
{
    /**
     * Public entry point from Course / Widget buttons -> requires authenticated student via auth middleware.
     */
    public function checkoutBySlug(Request $request, string $slug, RazorpayService $razorpayService, CartTrackingService $cartService)
    {
        $course = Course::with('instructor:id,name,title,company')
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        return $this->renderCheckout($request, $course, $razorpayService, $cartService);
    }

    /**
     * Authenticated Student Portal checkout route by course ID.
     */
    public function checkoutByCourseId(Request $request, string $courseId, RazorpayService $razorpayService, CartTrackingService $cartService)
    {
        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $course = Course::with('instructor:id,name,title,company')
            ->where('status', 'published')
            ->findOrFail($resolvedCourseId);

        return $this->renderCheckout($request, $course, $razorpayService, $cartService);
    }

    private function renderCheckout(Request $request, Course $course, RazorpayService $razorpayService, CartTrackingService $cartService)
    {
        $user = $request->user();
        if ($user->is_admin) {
            return redirect()->route('admin.lms.courses.show', $course->route_key)
                ->with('error', 'Admin accounts cannot purchase student courses. View or assign courses in Admin LMS.');
        }

        $installmentService = app(InstallmentPlanService::class);
        $paymentSummary = $installmentService->studentCoursePaymentSummary($user->id, $course);
        $existingEnrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->first();

        // Redirect already-enrolled students unless they still owe remaining installment balance
        if ($existingEnrollment && ($paymentSummary['is_fully_paid'] || ! $paymentSummary['has_started_payments'])) {
            $cartService->markConverted($user->id, $course->id);

            return redirect()->route('student.courses.show', $course->route_key)
                ->with('success', 'You are already enrolled in this course.');
        }

        if (! $existingEnrollment) {
            $cartService->markCheckoutStarted($user, $course, null, 'checkout_page');
        }

        $config = $razorpayService->gatewayConfig();
        $pendingPayment = Payment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('status', 'pending_verification')
            ->latest()
            ->first();

        $publishedLessonsCount = CourseLesson::where('course_id', $course->id)
            ->where('is_published', true)
            ->count();

        return Inertia::render('Student/Checkout', [
            'course' => $course,
            'publishedLessonsCount' => $publishedLessonsCount,
            'pendingPayment' => $pendingPayment,
            'hasEnrollment' => (bool) $existingEnrollment,
            'installmentPlan' => $paymentSummary['schedule'],
            'paymentSummary' => $paymentSummary,
            'gatewayConfig' => [
                'razorpay_enabled' => $config['razorpay_enabled'],
                'razorpay_toggle_enabled' => $config['razorpay_toggle_enabled'],
                'razorpay_configured' => $config['razorpay_configured'],
                'razorpay_mode' => $config['razorpay_mode'],
                'razorpay_key_id' => $config['razorpay_enabled'] ? $config['razorpay_key_id'] : '',
                'offline_payment_enabled' => $config['offline_payment_enabled'],
                'offline_payment_title' => $config['offline_payment_title'],
                'offline_payment_instructions' => $config['offline_payment_instructions'],
                'offline_require_proof' => $config['offline_require_proof'],
                'currency' => $config['currency'],
                'allow_student_self_enroll' => Setting::getValue('allow_student_self_enroll', '0') === '1',
                'allow_installment_payments' => $paymentSummary['schedule']['global_enabled'],
            ],
        ]);
    }

    /**
     * Resolve authoritative payment amount & installment metadata on the server.
     *
     * @return array{ok: bool, message?: string, amount?: float, payment_plan?: string, installment_number?: ?int, total_installments?: ?int, due_date?: ?string, settlement?: ?string}
     */
    private function resolveCheckoutCharge(Course $course, int $userId, string $requestedMode, InstallmentPlanService $installmentService): array
    {
        $summary = $installmentService->studentCoursePaymentSummary($userId, $course);
        $hasEnrollment = Enrollment::where('user_id', $userId)->where('course_id', $course->id)->exists();

        if ($course->effective_price <= 0) {
            return ['ok' => false, 'message' => 'This course is free and does not require payment.'];
        }

        // Student has already made partial payment(s) -> paying next installment or remaining balance
        if ($summary['has_started_payments']) {
            if ($summary['is_fully_paid'] || $summary['remaining_balance'] < 0.01) {
                return ['ok' => false, 'message' => 'Tuition fees for this course are already paid in full.'];
            }

            if ($requestedMode === 'remaining' || ! $summary['next_installment']) {
                $nextNum = $summary['next_installment']['number'] ?? ($summary['paid_installments_count'] + 1);

                return [
                    'ok' => true,
                    'amount' => $summary['remaining_balance'],
                    'payment_plan' => 'installment',
                    'installment_number' => $nextNum,
                    'total_installments' => $summary['total_installments_count'],
                    'due_date' => now()->toDateString(),
                    'settlement' => 'full_remaining',
                ];
            }

            $next = $summary['next_installment'];

            return [
                'ok' => true,
                'amount' => min($summary['remaining_balance'], (float) $next['amount_due']),
                'payment_plan' => 'installment',
                'installment_number' => (int) $next['number'],
                'total_installments' => $summary['total_installments_count'],
                'due_date' => $next['due_date'] ?? null,
                'settlement' => 'scheduled_tranche',
            ];
        }

        if ($hasEnrollment) {
            return ['ok' => false, 'message' => 'You are already enrolled in this course.'];
        }

        // First checkout payment: full or installment #1
        if ($requestedMode === 'installment') {
            $schedule = $summary['schedule'];
            if (! $schedule['enabled']) {
                return ['ok' => false, 'message' => 'Installment payments are not enabled for this course.'];
            }
            $first = $schedule['installments'][0] ?? null;
            if (! $first) {
                return ['ok' => false, 'message' => 'Unable to compute first installment for this course.'];
            }

            return [
                'ok' => true,
                'amount' => (float) $first['amount'],
                'payment_plan' => 'installment',
                'installment_number' => 1,
                'total_installments' => $schedule['count'],
                'due_date' => $first['due_date'] ?? now()->toDateString(),
                'settlement' => 'first_installment',
            ];
        }

        return [
            'ok' => true,
            'amount' => $course->effective_price,
            'payment_plan' => 'full',
            'installment_number' => null,
            'total_installments' => null,
            'due_date' => null,
            'settlement' => null,
        ];
    }

    /**
     * Create a server-authoritative Razorpay Order and local Payment record.
     */
    public function createRazorpayOrder(Request $request, string $courseId, RazorpayService $razorpayService, CartTrackingService $cartService)
    {
        $user = $request->user();
        if ($user->is_admin) {
            abort(403, 'Only student accounts can initiate course payments.');
        }

        $validatedMode = $request->validate([
            'payment_mode' => ['nullable', 'in:full,installment,remaining'],
        ]);
        $requestedMode = (string) ($validatedMode['payment_mode'] ?? 'full');

        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $course = Course::where('status', 'published')->findOrFail($resolvedCourseId);

        if (Payment::where('user_id', $user->id)->where('course_id', $course->id)->where('status', 'pending_verification')->exists()) {
            return response()->json(['message' => 'You already have an offline payment awaiting verification for this course.'], 422);
        }

        $charge = $this->resolveCheckoutCharge($course, $user->id, $requestedMode, app(InstallmentPlanService::class));
        if (! $charge['ok']) {
            return response()->json(['message' => $charge['message']], 422);
        }

        $payableAmount = (float) $charge['amount'];

        $config = $razorpayService->gatewayConfig();
        if (! $config['razorpay_enabled']) {
            return response()->json(['message' => 'Razorpay online checkout is currently disabled or missing API keys.'], 422);
        }

        // Cleanly supersede any prior abandoned Razorpay attempts for the same course
        Payment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('gateway', 'razorpay')
            ->where('status', 'created')
            ->update([
                'status' => 'failed',
                'admin_notes' => 'Superseded by a new checkout attempt.',
            ]);

        $planLabel = $charge['payment_plan'] === 'installment'
            ? " • Installment {$charge['installment_number']}/{$charge['total_installments']}"
            : '';

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $user->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'payment_method_label' => 'Razorpay Online (' . strtoupper($config['razorpay_mode']) . ')' . $planLabel,
            'amount' => $payableAmount,
            'currency' => $config['currency'],
            'payment_plan' => $charge['payment_plan'],
            'installment_number' => $charge['installment_number'],
            'total_installments' => $charge['total_installments'],
            'due_date' => $charge['due_date'],
            'status' => 'created',
            'meta' => $charge['settlement'] ? ['settlement' => $charge['settlement']] : null,
        ]);

        try {
            $order = $razorpayService->createOrder($payment, $course);
            $payment->update([
                'gateway_order_id' => $order['id'],
            ]);
            $cartService->markCheckoutStarted($user, $course, $payment, 'razorpay_modal');

            return response()->json([
                'payment_id' => $payment->id,
                'receipt_number' => $payment->receipt_number,
                'order_id' => $order['id'],
                'amount' => $order['amount'],
                'currency' => $order['currency'],
                'key_id' => $config['razorpay_key_id'],
                'course_title' => $course->title . $planLabel,
                'student_name' => $user->name,
                'student_email' => $user->email,
                'student_phone' => $user->phone ?: '',
            ]);
        } catch (\Throwable $e) {
            $payment->update([
                'status' => 'failed',
                'admin_notes' => 'Order init failed: ' . $e->getMessage(),
            ]);
            $cartService->markAbandoned($user->id, $course->id, $payment->id, 'Order init failed: ' . $e->getMessage());

            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    /**
     * Verify signed Razorpay checkout response on server & unlock course enrollment atomically.
     */
    public function verifyRazorpay(Request $request, RazorpayService $razorpayService)
    {
        $user = $request->user();
        $validated = $request->validate([
            'payment_id' => ['required', 'integer', 'exists:payments,id'],
            'razorpay_order_id' => ['required', 'string', 'max:120'],
            'razorpay_payment_id' => ['required', 'string', 'max:120'],
            'razorpay_signature' => ['required', 'string', 'max:255'],
        ]);

        $result = DB::transaction(function () use ($user, $validated, $razorpayService) {
            $payment = Payment::where('id', (int) $validated['payment_id'])
                ->where('user_id', $user->id)
                ->where('gateway', 'razorpay')
                ->lockForUpdate()
                ->firstOrFail();

            if (! $payment->gateway_order_id || ! hash_equals($payment->gateway_order_id, $validated['razorpay_order_id'])) {
                return ['code' => 422, 'body' => ['message' => 'Razorpay order mismatch detected.']];
            }

            if ($payment->status === 'rejected') {
                return ['code' => 422, 'body' => ['message' => 'This payment record cannot be verified.']];
            }

            // Prevent replay of already-used gateway_payment_id on another Payment record
            $replayed = Payment::where('gateway_payment_id', $validated['razorpay_payment_id'])
                ->where('id', '!=', $payment->id)
                ->exists();
            if ($replayed) {
                return ['code' => 422, 'body' => ['message' => 'Payment reference has already been claimed.']];
            }

            if ($payment->status === 'paid' && $payment->enrollment_id) {
                return [
                    'code' => 200,
                    'body' => [
                        'status' => 'paid',
                        'redirect_url' => route('student.courses.show', OpaqueId::encode('course', (int) $payment->course_id)),
                        'receipt_number' => $payment->receipt_number,
                    ],
                ];
            }

            if (! $razorpayService->verifyPaymentSignature(
                $validated['razorpay_order_id'],
                $validated['razorpay_payment_id'],
                $validated['razorpay_signature']
            )) {
                $payment->update([
                    'status' => 'failed',
                    'admin_notes' => 'Razorpay cryptographic signature verification failed.',
                ]);
                app(\App\Services\AdminNotificationService::class)->notifyPaymentFailed($payment, 'Cryptographic signature verification failed.');

                return ['code' => 422, 'body' => ['message' => 'Invalid Razorpay payment signature.']];
            }

            $payment->update([
                'gateway_payment_id' => $validated['razorpay_payment_id'],
                'gateway_signature' => $validated['razorpay_signature'],
                'paid_at' => now(),
            ]);

            $razorpayService->activateEnrollmentForPayment($payment, null, null, false);
            $freshEnrollment = Enrollment::where('user_id', $user->id)->where('course_id', $payment->course_id)->exists();
            $redirectUrl = $freshEnrollment
                ? route('student.courses.show', OpaqueId::encode('course', (int) $payment->course_id))
                : route('student.payments');

            return [
                'code' => 200,
                'paid_payment_id' => $payment->id,
                'body' => [
                    'status' => 'paid',
                    'message' => $freshEnrollment
                        ? 'Payment verified and course unlocked!'
                        : 'Installment verified! Complete the remaining balance to unlock course access.',
                    'redirect_url' => $redirectUrl,
                    'receipt_number' => $payment->receipt_number,
                ],
            ];
        });

        if (! empty($result['paid_payment_id'])) {
            $paidPayment = Payment::with(['user', 'course', 'enrollment'])->find($result['paid_payment_id']);
            if ($paidPayment && $paidPayment->status === 'paid') {
                $invoice = app(\App\Services\InvoiceService::class)->syncInvoiceForPayment($paidPayment);
                $mailService = app(\App\Services\StudentMailService::class);
                $mailService->sendPaymentInvoice($paidPayment);

                if ($paidPayment->payment_plan === 'installment' && $paidPayment->user && $paidPayment->course) {
                    $summary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($paidPayment->user_id, $paidPayment->course);
                    $payload = [
                        'student' => $paidPayment->user,
                        'course' => $paidPayment->course,
                        'summary' => $summary,
                        'payment' => $paidPayment,
                        'invoice' => $invoice,
                        'installment_number' => $paidPayment->installment_number ?? 1,
                        'total_installments' => $paidPayment->total_installments ?? ($summary['total_installments_count'] ?? 1),
                        'amount_paid' => (float) $paidPayment->amount,
                        'remaining_balance' => (float) ($summary['remaining_balance'] ?? 0),
                        'currency' => strtoupper((string) $paidPayment->currency),
                    ];
                    if ($summary['is_fully_paid'] ?? false) {
                        $mailService->dispatchInstallmentEventSafely($paidPayment->user->email, 'plan_completed', $payload);
                    } elseif ((int) ($paidPayment->installment_number ?? 1) === 1) {
                        $mailService->dispatchInstallmentEventSafely($paidPayment->user->email, 'plan_created', $payload);
                    } else {
                        $mailService->dispatchInstallmentEventSafely($paidPayment->user->email, 'payment_success', $payload);
                    }
                }
            }
        }

        return response()->json($result['body'], $result['code']);
    }

    /**
     * Record client-reported Razorpay payment cancellation/failure safely.
     */
    public function markRazorpayFailed(Request $request, CartTrackingService $cartService)
    {
        $validated = $request->validate([
            'payment_id' => ['required', 'integer', 'exists:payments,id'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $payment = Payment::where('id', (int) $validated['payment_id'])
            ->where('user_id', $request->user()->id)
            ->where('gateway', 'razorpay')
            ->firstOrFail();

        $reason = $validated['reason'] ?: 'Checkout dismissed or payment declined by gateway.';
        if ($payment->status === 'created') {
            $payment->update([
                'status' => 'failed',
                'admin_notes' => $reason,
            ]);
        }

        if ($payment->status !== 'paid') {
            $cartService->markAbandoned($payment->user_id, $payment->course_id, $payment->id, $reason);
            app(\App\Services\AdminNotificationService::class)->notifyPaymentFailed($payment, $reason);

            if ($payment->payment_plan === 'installment' && $payment->user && $payment->course) {
                $summary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($payment->user_id, $payment->course);
                app(\App\Services\StudentMailService::class)->dispatchInstallmentEventSafely($payment->user->email, 'payment_failed', [
                    'student' => $payment->user,
                    'course' => $payment->course,
                    'summary' => $summary,
                    'payment' => $payment,
                    'installment_number' => $payment->installment_number ?? 1,
                    'total_installments' => $payment->total_installments ?? 1,
                    'amount_due' => (float) $payment->amount,
                    'remaining_balance' => (float) ($summary['remaining_balance'] ?? 0),
                    'currency' => strtoupper((string) $payment->currency),
                ]);
            }
        }

        return response()->json(['status' => $payment->status]);
    }

    /**
     * Razorpay server-to-server webhook for payment.captured fallback reconciliation.
     */
    public function razorpayWebhook(Request $request, RazorpayService $razorpayService)
    {
        $rawPayload = $request->getContent();
        $signature = (string) $request->header('X-Razorpay-Signature', '');

        if (! $razorpayService->verifyWebhookSignature($rawPayload, $signature)) {
            return response()->json(['error' => 'Invalid webhook signature'], 403);
        }

        $payload = json_decode($rawPayload, true);
        if (! is_array($payload)) {
            return response()->json(['error' => 'Malformed JSON payload'], 400);
        }

        $event = (string) ($payload['event'] ?? '');
        $entity = $payload['payload']['payment']['entity'] ?? [];
        $orderId = (string) ($entity['order_id'] ?? '');
        $gatewayPaymentId = (string) ($entity['id'] ?? '');

        if ($orderId === '' || $gatewayPaymentId === '') {
            return response()->json(['received' => true]);
        }

        $paidPaymentId = null;

        DB::transaction(function () use ($event, $entity, $orderId, $gatewayPaymentId, $razorpayService, &$paidPaymentId) {
            $payment = Payment::where('gateway_order_id', $orderId)
                ->where('gateway', 'razorpay')
                ->lockForUpdate()
                ->first();

            if (! $payment) {
                return;
            }

            if ($event === 'payment.captured' && $payment->status !== 'paid') {
                // Prevent cross-payment replay of gateway_payment_id
                $replayed = Payment::where('gateway_payment_id', $gatewayPaymentId)
                    ->where('id', '!=', $payment->id)
                    ->exists();
                if ($replayed) {
                    $payment->update([
                        'status' => 'failed',
                        'admin_notes' => 'Rejected duplicate webhook payment reference.',
                    ]);

                    return;
                }

                // Strictly verify captured status, currency, and amount if supplied in webhook payload
                $entityStatus = strtolower((string) ($entity['status'] ?? 'captured'));
                $entityCurrency = strtoupper((string) ($entity['currency'] ?? $payment->currency));
                $expectedSubunits = (int) round($payment->amount * 100);
                $entityAmount = isset($entity['amount']) ? (int) $entity['amount'] : $expectedSubunits;

                if ($entityStatus !== 'captured' || $entityCurrency !== strtoupper($payment->currency) || $entityAmount < $expectedSubunits) {
                    $payment->update([
                        'status' => 'failed',
                        'admin_notes' => sprintf(
                            'Webhook mismatch (status=%s, amount=%d/%d, currency=%s/%s).',
                            $entityStatus,
                            $entityAmount,
                            $expectedSubunits,
                            $entityCurrency,
                            $payment->currency
                        ),
                    ]);

                    return;
                }

                $payment->update([
                    'gateway_payment_id' => $gatewayPaymentId,
                    'paid_at' => now(),
                    'meta' => array_merge($payment->meta ?? [], ['webhook_event' => 'payment.captured']),
                ]);
                $razorpayService->activateEnrollmentForPayment($payment, null, null, false);
                $paidPaymentId = $payment->id;
            } elseif ($event === 'payment.failed' && $payment->status === 'created') {
                $reason = (string) ($entity['error_description'] ?? 'Payment failed via webhook.');
                $payment->update([
                    'status' => 'failed',
                    'admin_notes' => $reason,
                ]);
                app(CartTrackingService::class)->markAbandoned($payment->user_id, $payment->course_id, $payment->id, $reason);
            }
        });

        if ($paidPaymentId !== null) {
            $paidPayment = Payment::find($paidPaymentId);
            if ($paidPayment && $paidPayment->status === 'paid') {
                app(\App\Services\StudentMailService::class)->sendPaymentInvoice($paidPayment);
            }
        }

        return response()->json(['received' => true]);
    }

    /**
     * Submit an Offline Bank / UPI payment for Admin manual verification.
     */
    public function submitOfflinePayment(
        Request $request,
        string $courseId,
        RazorpayService $razorpayService,
        LmsFileService $fileService
    ) {
        $user = $request->user();
        if ($user->is_admin) {
            abort(403, 'Admin accounts cannot submit student offline payments.');
        }

        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $course = Course::where('status', 'published')->findOrFail($resolvedCourseId);

        $config = $razorpayService->gatewayConfig();
        if (! $config['offline_payment_enabled']) {
            abort(403, 'Offline manual payments are currently disabled.');
        }

        $proofRules = ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'];
        if ($config['offline_require_proof']) {
            $proofRules = ['required', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'];
        }

        $validated = $request->validate([
            'payment_mode' => ['nullable', 'in:full,installment,remaining'],
            'offline_reference' => ['required', 'string', 'min:3', 'max:120'],
            'offline_notes' => ['nullable', 'string', 'max:1000'],
            'payment_method_label' => ['nullable', 'string', 'max:80'],
            'proof_file' => $proofRules,
        ]);

        $requestedMode = (string) ($validated['payment_mode'] ?? 'full');
        $charge = $this->resolveCheckoutCharge($course, $user->id, $requestedMode, app(InstallmentPlanService::class));
        if (! $charge['ok']) {
            return back()->with('error', $charge['message']);
        }

        $alreadyPending = Payment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('status', 'pending_verification')
            ->exists();
        if ($alreadyPending) {
            return redirect()->route('student.payments')
                ->with('error', 'You already have a payment awaiting verification for this course.');
        }

        $proofData = null;
        if ($request->hasFile('proof_file')) {
            $proofData = $fileService->storePrivateFile(
                $request->file('proof_file'),
                'payment_proofs',
                LmsFileService::PROOF_ALLOWED_EXTENSIONS
            );
        }

        $planLabel = $charge['payment_plan'] === 'installment'
            ? " (Installment {$charge['installment_number']}/{$charge['total_installments']})"
            : '';

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $user->id,
            'course_id' => $course->id,
            'gateway' => 'offline',
            'payment_method_label' => (trim((string) ($validated['payment_method_label'] ?? '')) ?: $config['offline_payment_title']) . $planLabel,
            'amount' => (float) $charge['amount'],
            'currency' => $config['currency'],
            'payment_plan' => $charge['payment_plan'],
            'installment_number' => $charge['installment_number'],
            'total_installments' => $charge['total_installments'],
            'due_date' => $charge['due_date'],
            'status' => 'pending_verification',
            'offline_reference' => trim($validated['offline_reference']),
            'offline_notes' => trim((string) ($validated['offline_notes'] ?? '')) ?: null,
            'proof_path' => $proofData['file_path'] ?? null,
            'proof_name' => $proofData['file_name'] ?? null,
            'meta' => $charge['settlement'] ? ['settlement' => $charge['settlement']] : null,
        ]);

        app(CartTrackingService::class)->markCheckoutStarted($user, $course, $payment, 'offline_submitted');

        $invoice = app(\App\Services\InvoiceService::class)->syncInvoiceForPayment($payment);
        app(\App\Services\AdminNotificationService::class)->notifyOfflineSubmitted($payment);

        $summary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($user->id, $course);
        app(\App\Services\StudentMailService::class)->dispatchInstallmentEventSafely($user->email, 'offline_submitted', [
            'student' => $user,
            'course' => $course,
            'summary' => $summary,
            'payment' => $payment,
            'invoice' => $invoice,
            'installment_number' => $payment->installment_number ?? 1,
            'total_installments' => $payment->total_installments ?? 1,
            'amount_due' => (float) $payment->amount,
            'remaining_balance' => (float) ($summary['remaining_balance'] ?? 0),
            'currency' => strtoupper((string) $payment->currency),
        ]);

        return redirect()->route('student.payments')
            ->with('success', 'Offline payment submitted! Once verified by Admissions/Admin, your course access will unlock automatically.');
    }

    /**
     * Student Payment History & Receipts page.
     */
    public function studentHistory(Request $request, RazorpayService $razorpayService)
    {
        $user = $request->user();
        $payments = Payment::with([
            'course:id,slug,title,category,duration,thumbnail,price,discount_price,is_free,allow_installments,installment_count,installment_frequency,installment_interval_days,installment_plan_json',
            'verifier:id,name',
            'invoice:id,payment_id,invoice_number,status,invoice_type',
        ])
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $installmentService = app(InstallmentPlanService::class);
        $installmentLedgers = $payments->pluck('course')
            ->filter()
            ->unique('id')
            ->map(function (Course $c) use ($user, $installmentService) {
                $summary = $installmentService->studentCoursePaymentSummary($user->id, $c);
                return [
                    'course_id' => $c->id,
                    'course_route_key' => $c->route_key,
                    'course_title' => $c->title,
                    'duration' => $c->duration,
                    ...$summary,
                ];
            })
            ->filter(fn ($row) => $row['remaining_balance'] > 0 || $row['is_installment_enrollment'])
            ->values();

        $config = $razorpayService->gatewayConfig();

        $invoices = \App\Models\Invoice::with('course:id,title')
            ->where('user_id', $user->id)
            ->orderByDesc('issued_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (\App\Models\Invoice $inv) => [
                'id' => $inv->id,
                'route_key' => $inv->route_key,
                'invoice_number' => $inv->invoice_number,
                'payment_id' => $inv->payment_id,
                'course_title' => $inv->course?->title ?? 'Course',
                'type' => $inv->invoice_type,
                'status' => $inv->status,
                'currency' => $inv->currency,
                'amount' => (float) $inv->current_amount,
                'remaining_balance' => (float) $inv->remaining_balance,
                'is_receipt' => $inv->status === 'paid' && $inv->invoice_type !== 'credit_note',
                'issued_at' => $inv->issued_at?->toIso8601String(),
                'due_date' => $inv->due_date?->toDateString(),
            ]);

        return Inertia::render('Student/Payments', [
            'payments' => $payments,
            'invoices' => $invoices,
            'installmentLedgers' => $installmentLedgers,
            'currency' => $config['currency'],
            'stats' => [
                'totalPaidAmount' => round((float) $payments->where('status', 'paid')->sum('amount'), 2),
                'paidCount' => $payments->where('status', 'paid')->count(),
                'pendingCount' => $payments->where('status', 'pending_verification')->count(),
                'rejectedOrFailedCount' => $payments->whereIn('status', ['rejected', 'failed'])->count(),
                'totalRemainingBalance' => round((float) $installmentLedgers->sum('remaining_balance'), 2),
            ],
        ]);
    }

    /**
     * IDOR-protected download of student's own offline payment proof.
     */
    public function downloadStudentProof(Request $request, string $paymentId, LmsFileService $fileService)
    {
        $resolvedId = Payment::resolveOpaqueId($paymentId);
        $payment = Payment::where('id', $resolvedId)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        return $fileService->downloadPrivateFile($payment->proof_path, $payment->proof_name);
    }

    /**
     * IDOR-protected HTML / Print-PDF Invoice View for the owning student.
     */
    public function viewInvoice(Request $request, string $invoiceId, \App\Services\InvoiceService $invoiceService)
    {
        $resolvedId = \App\Models\Invoice::resolveOpaqueId($invoiceId);
        $invoice = \App\Models\Invoice::where('id', $resolvedId)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $data = $invoiceService->buildInvoiceViewData($invoice);
        $data['downloadUrl'] = route('student.invoices.download', $invoice->route_key);
        $data['isDownload'] = false;

        return response()->view('invoices.show', $data);
    }

    /**
     * IDOR-protected Invoice Download for the owning student.
     */
    public function downloadInvoice(Request $request, string $invoiceId, \App\Services\InvoiceService $invoiceService)
    {
        $resolvedId = \App\Models\Invoice::resolveOpaqueId($invoiceId);
        $invoice = \App\Models\Invoice::where('id', $resolvedId)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $data = $invoiceService->buildInvoiceViewData($invoice);
        $data['isDownload'] = true;

        $html = view('invoices.show', $data)->render();
        $safeFilename = preg_replace('/[^A-Za-z0-9_-]/', '-', $invoice->invoice_number) . '.html';

        return response($html, 200, [
            'Content-Type' => 'text/html; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $safeFilename . '"',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
