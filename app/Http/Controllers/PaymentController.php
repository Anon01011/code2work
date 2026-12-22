<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use App\Services\CartTrackingService;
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

        $existingEnrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->first();

        if ($existingEnrollment) {
            $cartService->markConverted($user->id, $course->id);

            return redirect()->route('student.courses.show', $course->route_key)
                ->with('success', 'You are already enrolled in this course.');
        }

        $cartService->markCheckoutStarted($user, $course, null, 'checkout_page');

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
            ],
        ]);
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

        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $course = Course::where('status', 'published')->findOrFail($resolvedCourseId);

        if (Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->exists()) {
            return response()->json(['message' => 'You are already enrolled in this course.'], 422);
        }

        if (Payment::where('user_id', $user->id)->where('course_id', $course->id)->where('status', 'pending_verification')->exists()) {
            return response()->json(['message' => 'You already have an offline payment awaiting verification for this course.'], 422);
        }

        $payableAmount = $course->effective_price;
        if ($payableAmount <= 0) {
            return response()->json(['message' => 'This course is free and does not require online payment.'], 422);
        }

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

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $user->id,
            'course_id' => $course->id,
            'gateway' => 'razorpay',
            'payment_method_label' => 'Razorpay Online (' . strtoupper($config['razorpay_mode']) . ')',
            'amount' => $payableAmount,
            'currency' => $config['currency'],
            'status' => 'created',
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
                'course_title' => $course->title,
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

                return ['code' => 422, 'body' => ['message' => 'Invalid Razorpay payment signature.']];
            }

            $payment->update([
                'gateway_payment_id' => $validated['razorpay_payment_id'],
                'gateway_signature' => $validated['razorpay_signature'],
                'paid_at' => now(),
            ]);

            $razorpayService->activateEnrollmentForPayment($payment, null, null, false);

            return [
                'code' => 200,
                'paid_payment_id' => $payment->id,
                'body' => [
                    'status' => 'paid',
                    'message' => 'Payment verified and course unlocked!',
                    'redirect_url' => route('student.courses.show', OpaqueId::encode('course', (int) $payment->course_id)),
                    'receipt_number' => $payment->receipt_number,
                ],
            ];
        });

        if (! empty($result['paid_payment_id'])) {
            $paidPayment = Payment::find($result['paid_payment_id']);
            if ($paidPayment && $paidPayment->status === 'paid') {
                app(\App\Services\StudentMailService::class)->sendPaymentInvoice($paidPayment);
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
        if (Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->exists()) {
            return redirect()->route('student.courses.show', $course->route_key)
                ->with('success', 'You are already enrolled in this course.');
        }

        $config = $razorpayService->gatewayConfig();
        if (! $config['offline_payment_enabled']) {
            abort(403, 'Offline manual payments are currently disabled.');
        }

        $proofRules = ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'];
        if ($config['offline_require_proof']) {
            $proofRules = ['required', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'];
        }

        $validated = $request->validate([
            'offline_reference' => ['required', 'string', 'min:3', 'max:120'],
            'offline_notes' => ['nullable', 'string', 'max:1000'],
            'payment_method_label' => ['nullable', 'string', 'max:80'],
            'proof_file' => $proofRules,
        ]);

        $payableAmount = $course->effective_price;
        if ($payableAmount <= 0) {
            return back()->with('error', 'This course is free—use free enrollment instead.');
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

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $user->id,
            'course_id' => $course->id,
            'gateway' => 'offline',
            'payment_method_label' => trim((string) ($validated['payment_method_label'] ?? '')) ?: $config['offline_payment_title'],
            'amount' => $payableAmount,
            'currency' => $config['currency'],
            'status' => 'pending_verification',
            'offline_reference' => trim($validated['offline_reference']),
            'offline_notes' => trim((string) ($validated['offline_notes'] ?? '')) ?: null,
            'proof_path' => $proofData['file_path'] ?? null,
            'proof_name' => $proofData['file_name'] ?? null,
        ]);

        app(CartTrackingService::class)->markCheckoutStarted($user, $course, $payment, 'offline_submitted');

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
            'course:id,slug,title,category,duration,thumbnail',
            'verifier:id,name',
        ])
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $config = $razorpayService->gatewayConfig();

        return Inertia::render('Student/Payments', [
            'payments' => $payments,
            'currency' => $config['currency'],
            'stats' => [
                'totalPaidAmount' => round((float) $payments->where('status', 'paid')->sum('amount'), 2),
                'paidCount' => $payments->where('status', 'paid')->count(),
                'pendingCount' => $payments->where('status', 'pending_verification')->count(),
                'rejectedOrFailedCount' => $payments->whereIn('status', ['rejected', 'failed'])->count(),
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
}
