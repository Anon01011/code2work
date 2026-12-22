<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Payment;
use App\Models\User;
use App\Services\AdminAuditService;
use App\Services\LmsFileService;
use App\Services\RazorpayService;
use App\Services\StudentMailService;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminPaymentController extends Controller
{
    public function index(Request $request, RazorpayService $razorpayService)
    {
        $search = trim((string) $request->input('search', ''));
        $status = trim((string) $request->input('status', 'all'));
        $gateway = trim((string) $request->input('gateway', 'all'));

        $payments = Payment::with([
            'user:id,name,email,phone,cohort',
            'course:id,slug,title,category,price,discount_price,is_free',
            'verifier:id,name',
        ])
            ->when($status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($gateway !== 'all', fn ($q) => $q->where('gateway', $gateway))
            ->when($search !== '', function ($q) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $q->where(function ($sub) use ($like) {
                    $sub->where('receipt_number', 'like', "%{$like}%")
                        ->orWhere('gateway_order_id', 'like', "%{$like}%")
                        ->orWhere('gateway_payment_id', 'like', "%{$like}%")
                        ->orWhere('offline_reference', 'like', "%{$like}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$like}%")->orWhere('email', 'like', "%{$like}%"))
                        ->orWhereHas('course', fn ($c) => $c->where('title', 'like', "%{$like}%"));
                });
            })
            ->orderByRaw("CASE WHEN status = 'pending_verification' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $paymentAggregates = Payment::selectRaw('status, gateway, COUNT(*) as cnt, COALESCE(SUM(amount), 0) as total_amount')
            ->groupBy('status', 'gateway')
            ->get();

        $config = $razorpayService->gatewayConfig();

        $students = User::where('is_admin', false)
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        $courses = Course::orderBy('title')
            ->get(['id', 'title', 'price', 'discount_price', 'is_free', 'status']);

        return Inertia::render('Admin/Lms/Payments', [
            'payments' => $payments,
            'students' => $students,
            'courses' => $courses,
            'currency' => $config['currency'],
            'gatewayStatus' => [
                'razorpay_enabled' => $config['razorpay_enabled'],
                'razorpay_toggle_enabled' => $config['razorpay_toggle_enabled'],
                'razorpay_configured' => $config['razorpay_configured'],
                'razorpay_mode' => $config['razorpay_mode'],
                'offline_payment_enabled' => $config['offline_payment_enabled'],
            ],
            'stats' => [
                'totalRevenue' => round((float) $paymentAggregates->where('status', 'paid')->sum('total_amount'), 2),
                'paidCount' => (int) $paymentAggregates->where('status', 'paid')->sum('cnt'),
                'pendingVerificationCount' => (int) $paymentAggregates->where('status', 'pending_verification')->sum('cnt'),
                'razorpayCount' => (int) $paymentAggregates->where('gateway', 'razorpay')->where('status', 'paid')->sum('cnt'),
                'offlineCount' => (int) $paymentAggregates->where('gateway', 'offline')->sum('cnt'),
                'failedOrRejectedCount' => (int) $paymentAggregates->whereIn('status', ['failed', 'rejected'])->sum('cnt'),
            ],
            'filters' => [
                'search' => $search,
                'status' => $status,
                'gateway' => $gateway,
            ],
        ]);
    }

    /**
     * Admin verifies an offline/pending payment and activates course enrollment atomically.
     */
    public function approve(Request $request, string $id, RazorpayService $razorpayService)
    {
        $payment = Payment::findByRouteKeyOrFail($id);
        $validated = $request->validate([
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($payment->status === 'paid' && $payment->enrollment_id) {
            return back()->with('success', "Payment {$payment->receipt_number} is already verified.");
        }

        $note = trim((string) ($validated['admin_notes'] ?? '')) ?: 'Verified and approved by administrator.';
        $razorpayService->activateEnrollmentForPayment($payment, $request->user()->id, $note);

        AdminAuditService::log(
            'payment.verified',
            "Verified payment {$payment->receipt_number} and activated enrollment.",
            'payment',
            $payment->route_key,
            $payment->receipt_number,
            ['amount' => $payment->amount, 'currency' => $payment->currency, 'gateway' => $payment->gateway]
        );

        return back()->with('success', "Payment {$payment->receipt_number} verified and student enrollment activated.");
    }

    /**
     * Admin rejects an offline payment submission without granting course access.
     */
    public function reject(Request $request, string $id)
    {
        $payment = Payment::findByRouteKeyOrFail($id);
        if ($payment->status === 'paid') {
            return back()->with('error', 'Paid and verified payments cannot be rejected directly.');
        }

        $validated = $request->validate([
            'admin_notes' => ['required', 'string', 'min:3', 'max:1000'],
        ]);

        $payment->update([
            'status' => 'rejected',
            'admin_notes' => trim($validated['admin_notes']),
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
        ]);

        AdminAuditService::log(
            'payment.rejected',
            "Rejected offline payment {$payment->receipt_number}.",
            'payment',
            $payment->route_key,
            $payment->receipt_number,
            ['reason' => trim($validated['admin_notes'])]
        );

        return back()->with('success', "Payment {$payment->receipt_number} marked as rejected.");
    }

    /**
     * Admin records a manual offline/cash/wire payment directly and enrolls the student.
     */
    public function storeManual(Request $request, RazorpayService $razorpayService)
    {
        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'amount' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'payment_method_label' => ['nullable', 'string', 'max:80'],
            'offline_reference' => ['required', 'string', 'max:120'],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $student = User::where('is_admin', false)->findOrFail((int) $validated['user_id']);
        $course = Course::findOrFail((int) $validated['course_id']);
        $config = $razorpayService->gatewayConfig();

        $amount = $validated['amount'] !== null && $validated['amount'] !== ''
            ? round((float) $validated['amount'], 2)
            : $course->effective_price;

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'admin_manual',
            'payment_method_label' => trim((string) ($validated['payment_method_label'] ?? '')) ?: 'Manual / Cash Verification',
            'amount' => $amount,
            'currency' => $config['currency'],
            'status' => 'paid',
            'offline_reference' => trim($validated['offline_reference']),
            'admin_notes' => trim((string) ($validated['admin_notes'] ?? '')) ?: 'Recorded and verified by admin.',
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
            'paid_at' => now(),
        ]);

        $razorpayService->activateEnrollmentForPayment($payment, $request->user()->id, $payment->admin_notes);
        app(StudentMailService::class)->sendPaymentInvoice($payment);

        AdminAuditService::log(
            'payment.manual_recorded',
            "Recorded manual payment {$payment->receipt_number} for {$student->email} ({$course->title}).",
            'payment',
            $payment->route_key,
            $payment->receipt_number,
            ['amount' => $payment->amount, 'currency' => $payment->currency, 'student_email' => $student->email]
        );

        return back()->with('success', "Recorded payment {$payment->receipt_number}, emailed invoice, and enrolled {$student->name} into {$course->title}.");
    }

    /**
     * Admin emails / resends the payment invoice receipt to the student.
     */
    public function sendInvoice(string $id, StudentMailService $mailService)
    {
        $resolvedId = Payment::resolveOpaqueId($id);
        $payment = Payment::with(['user:id,name,email', 'course:id,title'])->findOrFail($resolvedId);
        if ($payment->status !== 'paid') {
            return back()->with('error', 'Invoices can only be emailed for paid and verified transactions.');
        }

        $sent = $mailService->sendPaymentInvoice($payment);
        if (! $sent) {
            return back()->with('error', 'Failed to send invoice email — check student email and SMTP settings.');
        }

        return back()->with('success', "Payment invoice {$payment->receipt_number} emailed to {$payment->user->email}.");
    }

    /**
     * Admin downloads a student's uploaded offline payment proof from private storage.
     */
    public function downloadProof(string $id, LmsFileService $fileService)
    {
        $payment = Payment::findByRouteKeyOrFail($id);

        return $fileService->downloadPrivateFile($payment->proof_path, $payment->proof_name);
    }
}
