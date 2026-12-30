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
            'invoice:id,payment_id,invoice_number,status,invoice_type',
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
            ->get(['id', 'title', 'duration', 'price', 'discount_price', 'is_free', 'allow_installments', 'installment_count', 'status']);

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
        $payment->refresh();

        $invoice = app(\App\Services\InvoiceService::class)->syncInvoiceForPayment($payment);
        app(\App\Services\AdminNotificationService::class)->notifyOfflineApproved($payment);
        if ($payment->user && $payment->course) {
            $summary = app(\App\Services\InstallmentPlanService::class)->studentCoursePaymentSummary($payment->user_id, $payment->course);
            app(StudentMailService::class)->dispatchInstallmentEventSafely($payment->user->email, 'offline_approved', [
                'student' => $payment->user,
                'course' => $payment->course,
                'summary' => $summary,
                'payment' => $payment,
                'invoice' => $invoice,
                'installment_number' => $payment->installment_number ?? 1,
                'total_installments' => $payment->total_installments ?? 1,
                'amount_paid' => (float) $payment->amount,
                'remaining_balance' => (float) ($summary['remaining_balance'] ?? 0),
                'currency' => strtoupper((string) $payment->currency),
            ]);
        }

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

        $payment->loadMissing(['user', 'course']);
        $invoice = app(\App\Services\InvoiceService::class)->syncInvoiceForPayment($payment);
        app(\App\Services\AdminNotificationService::class)->notifyOfflineRejected($payment, trim($validated['admin_notes']));
        if ($payment->user && $payment->course) {
            $summary = app(\App\Services\InstallmentPlanService::class)->studentCoursePaymentSummary($payment->user_id, $payment->course);
            app(StudentMailService::class)->dispatchInstallmentEventSafely($payment->user->email, 'offline_rejected', [
                'student' => $payment->user,
                'course' => $payment->course,
                'summary' => $summary,
                'payment' => $payment,
                'invoice' => $invoice,
                'installment_number' => $payment->installment_number ?? 1,
                'total_installments' => $payment->total_installments ?? 1,
                'amount_due' => (float) $payment->amount,
                'remaining_balance' => (float) ($summary['remaining_balance'] ?? 0),
                'currency' => strtoupper((string) $payment->currency),
                'custom_note' => trim($validated['admin_notes']),
            ]);
        }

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
            'payment_plan' => ['nullable', 'in:full,installment'],
            'installment_number' => ['nullable', 'integer', 'min:1', 'max:12'],
            'total_installments' => ['nullable', 'integer', 'min:2', 'max:12'],
            'payment_method_label' => ['nullable', 'string', 'max:80'],
            'offline_reference' => ['required', 'string', 'max:120'],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $student = User::where('is_admin', false)->findOrFail((int) $validated['user_id']);
        $course = Course::findOrFail((int) $validated['course_id']);
        $config = $razorpayService->gatewayConfig();

        $paymentPlan = ($validated['payment_plan'] ?? 'full') === 'installment' ? 'installment' : 'full';
        $summary = $paymentPlan === 'installment'
            ? app(\App\Services\InstallmentPlanService::class)->studentCoursePaymentSummary($student->id, $course)
            : null;

        $amount = $validated['amount'] !== null && $validated['amount'] !== ''
            ? round((float) $validated['amount'], 2)
            : ($paymentPlan === 'installment'
                ? (float) ($summary['next_installment']['amount_due'] ?? $course->effective_price)
                : $course->effective_price);

        $instNumber = $paymentPlan === 'installment'
            ? (int) ($validated['installment_number'] ?? ($summary['next_installment']['number'] ?? 1))
            : null;
        $totalInst = $paymentPlan === 'installment'
            ? (int) ($validated['total_installments'] ?? ($summary['total_installments_count'] ?? 2))
            : null;
        $planSuffix = $paymentPlan === 'installment' && $instNumber ? " • Installment {$instNumber}/{$totalInst}" : '';

        $payment = Payment::create([
            'receipt_number' => Payment::generateReceiptNumber(),
            'user_id' => $student->id,
            'course_id' => $course->id,
            'gateway' => 'admin_manual',
            'payment_method_label' => (trim((string) ($validated['payment_method_label'] ?? '')) ?: 'Manual / Cash Verification') . $planSuffix,
            'amount' => $amount,
            'currency' => $config['currency'],
            'payment_plan' => $paymentPlan,
            'installment_number' => $instNumber,
            'total_installments' => $totalInst,
            'status' => 'paid',
            'offline_reference' => trim($validated['offline_reference']),
            'admin_notes' => trim((string) ($validated['admin_notes'] ?? '')) ?: 'Recorded and verified by admin.',
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
            'paid_at' => now(),
        ]);

        $razorpayService->activateEnrollmentForPayment($payment, $request->user()->id, $payment->admin_notes);
        $payment->refresh();
        app(\App\Services\InvoiceService::class)->syncInvoiceForPayment($payment);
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

    /**
     * Admin processes a full or partial refund and issues a Credit Note invoice.
     */
    public function refund(Request $request, string $id, \App\Services\InvoiceService $invoiceService)
    {
        $payment = Payment::findByRouteKeyOrFail($id);
        $validated = $request->validate([
            'refund_amount' => ['required', 'numeric', 'min:0.01', 'max:' . max(0.01, (float) $payment->amount)],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ]);

        try {
            $creditNote = $invoiceService->refundPayment(
                $payment,
                (float) $validated['refund_amount'],
                trim($validated['reason']),
                $request->user()->id
            );
        } catch (\Throwable $e) {
            return back()->with('error', $e->getMessage());
        }

        app(\App\Services\AdminNotificationService::class)->notifyPaymentRefunded(
            $payment->fresh(['user', 'course']),
            (float) $validated['refund_amount'],
            trim($validated['reason'])
        );

        AdminAuditService::log(
            'payment.refunded',
            "Refunded {$payment->currency} " . number_format((float) $validated['refund_amount'], 2) . " on {$payment->receipt_number} ({$creditNote->invoice_number}).",
            'payment',
            $payment->route_key,
            $payment->receipt_number,
            ['credit_note' => $creditNote->invoice_number, 'reason' => trim($validated['reason'])]
        );

        return back()->with('success', "Refund recorded and Credit Note {$creditNote->invoice_number} issued.");
    }

    /**
     * Admin views any invoice or credit note.
     */
    public function viewInvoice(string $invoiceId, \App\Services\InvoiceService $invoiceService)
    {
        $invoice = \App\Models\Invoice::findByRouteKeyOrFail($invoiceId);
        $data = $invoiceService->buildInvoiceViewData($invoice);
        $data['downloadUrl'] = route('admin.lms.invoices.download', $invoice->route_key);
        $data['isDownload'] = false;

        return response()->view('invoices.show', $data);
    }

    /**
     * Admin downloads any invoice or credit note.
     */
    public function downloadInvoice(string $invoiceId, \App\Services\InvoiceService $invoiceService)
    {
        $invoice = \App\Models\Invoice::findByRouteKeyOrFail($invoiceId);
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
