@extends('emails.layouts.code2work')

@php
    $student = $payload['student'] ?? null;
    $course = $payload['course'] ?? null;
    $summary = $payload['summary'] ?? [];
    $invoice = $payload['invoice'] ?? null;
    $payment = $payload['payment'] ?? null;
    $currency = strtoupper((string) ($payload['currency'] ?? 'INR'));
    $amountDue = (float) ($payload['amount_due'] ?? 0);
    $amountPaid = (float) ($payload['amount_paid'] ?? ($payment?->amount ?? 0));
    $remaining = (float) ($payload['remaining_balance'] ?? ($summary['remaining_balance'] ?? 0));
    $courseFee = (float) ($summary['total_fee'] ?? ($course?->effective_price ?? 0));
    $instNum = $payload['installment_number'] ?? ($payment?->installment_number ?? 1);
    $totalInst = $payload['total_installments'] ?? ($summary['total_installments_count'] ?? ($payment?->total_installments ?? 1));
    $dueDate = $payload['due_date'] ?? null;
    $daysOverdue = (int) ($payload['days_overdue'] ?? 0);
    $customNote = $payload['custom_note'] ?? null;

    $checkoutUrl = $course ? url('/checkout/course/' . $course->route_key) : url('/student/payments');
    $dashboardUrl = url('/student/dashboard');
    $paymentsUrl = url('/student/payments');
    $invoiceUrl = $invoice ? url('/student/invoices/' . $invoice->route_key) : null;

    $heading = match ($eventType) {
        'plan_created' => 'Your Course Installment Plan Has Been Created',
        'upcoming_reminder' => 'Upcoming Installment Payment Reminder',
        'due_today' => 'Your Course Installment Payment Is Due Today',
        'overdue_reminder' => 'Your Course Installment Payment Is Overdue',
        'payment_success' => 'Your Installment Payment Has Been Received',
        'payment_failed' => 'Your Installment Payment Could Not Be Completed',
        'plan_completed' => 'Your Course Payment Is Now Complete',
        'offline_submitted' => 'Offline Payment Submitted for Verification',
        'offline_approved' => 'Offline Payment Approved',
        'offline_rejected' => 'Offline Payment Could Not Be Verified',
        default => 'Course Installment Payment Update',
    };
@endphp

@section('content')
    <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#0f172a;">{{ $heading }}</h1>
    <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#334155;">
        Hello {{ $student?->name ?? 'Student' }},
    </p>

    @if($eventType === 'plan_created')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
            Your installment payment plan for <strong>{{ $course?->title ?? 'your course' }}</strong> is now active. Below is your schedule summary and upcoming due dates.
        </p>
    @elseif($eventType === 'upcoming_reminder')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
            This is a friendly reminder that Installment <strong>{{ $instNum }} of {{ $totalInst }}</strong> for <strong>{{ $course?->title ?? 'your course' }}</strong> is coming up on <strong>{{ $dueDate }}</strong>.
        </p>
    @elseif($eventType === 'due_today')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
            Installment <strong>{{ $instNum }} of {{ $totalInst }}</strong> for <strong>{{ $course?->title ?? 'your course' }}</strong> is due today (<strong>{{ $dueDate }}</strong>).
        </p>
    @elseif($eventType === 'overdue_reminder')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#991b1b;">
            Installment <strong>{{ $instNum }} of {{ $totalInst }}</strong> for <strong>{{ $course?->title ?? 'your course' }}</strong> was due on <strong>{{ $dueDate }}</strong> ({{ $daysOverdue }} {{ $daysOverdue === 1 ? 'day' : 'days' }} overdue). Please settle this installment at your earliest convenience.
        </p>
    @elseif($eventType === 'payment_success')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
            We have received your payment for <strong>{{ $course?->title ?? 'your course' }}</strong>. Thank you for keeping your installment schedule on track.
        </p>
    @elseif($eventType === 'payment_failed')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#991b1b;">
            Your recent attempt to pay Installment <strong>{{ $instNum }} of {{ $totalInst }}</strong> for <strong>{{ $course?->title ?? 'your course' }}</strong> could not be completed. No duplicate charge was confirmed. You may retry safely from your student portal.
        </p>
    @elseif($eventType === 'plan_completed')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#166534;">
            Congratulations! Your tuition fee for <strong>{{ $course?->title ?? 'your course' }}</strong> is now paid in full with zero remaining balance.
        </p>
    @elseif($eventType === 'offline_submitted')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
            We have received your offline payment submission for <strong>{{ $course?->title ?? 'your course' }}</strong>. Our finance team will review and verify it shortly.
        </p>
    @elseif($eventType === 'offline_approved')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#166534;">
            Your offline payment for <strong>{{ $course?->title ?? 'your course' }}</strong> has been verified and approved. Your official payment receipt is ready.
        </p>
    @elseif($eventType === 'offline_rejected')
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#991b1b;">
            Your offline payment submission for <strong>{{ $course?->title ?? 'your course' }}</strong> could not be verified. Please check your payment reference or contact support to resubmit.
        </p>
    @endif

    @if(!empty($customNote))
        <div style="margin:0 0 18px;padding:12px 14px;background:#f8fafc;border-left:4px solid #64748b;border-radius:6px;font-size:13px;color:#334155;">
            <strong>Note from Admissions:</strong> {{ $customNote }}
        </div>
    @endif

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;border-collapse:collapse;">
        <tr style="background:#f8fafc;">
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Course</td>
            <td style="padding:10px 14px;font-size:13px;font-weight:600;color:#0f172a;border-bottom:1px solid #e2e8f0;text-align:right;">{{ $course?->title ?? 'Course' }}</td>
        </tr>
        @if($invoice)
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Invoice Reference</td>
            <td style="padding:10px 14px;font-size:13px;color:#0f172a;border-bottom:1px solid #e2e8f0;text-align:right;">{{ $invoice->invoice_number }}</td>
        </tr>
        @endif
        @if($payment?->receipt_number)
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Payment Reference</td>
            <td style="padding:10px 14px;font-size:13px;color:#0f172a;border-bottom:1px solid #e2e8f0;text-align:right;">{{ $payment->receipt_number }}</td>
        </tr>
        @endif
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Total Course Fee</td>
            <td style="padding:10px 14px;font-size:13px;color:#0f172a;border-bottom:1px solid #e2e8f0;text-align:right;">{{ $currency }} {{ number_format($courseFee, 2) }}</td>
        </tr>
        @if(in_array($eventType, ['payment_success', 'offline_approved', 'plan_completed'], true))
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Amount Received</td>
            <td style="padding:10px 14px;font-size:14px;font-weight:700;color:#15803d;border-bottom:1px solid #e2e8f0;text-align:right;">{{ $currency }} {{ number_format($amountPaid, 2) }}</td>
        </tr>
        @else
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Installment {{ $instNum }} of {{ $totalInst }}</td>
            <td style="padding:10px 14px;font-size:14px;font-weight:700;color:#0f172a;border-bottom:1px solid #e2e8f0;text-align:right;">{{ $currency }} {{ number_format($amountDue ?: $amountPaid, 2) }}</td>
        </tr>
        @endif
        @if($dueDate && !in_array($eventType, ['payment_success', 'plan_completed', 'offline_approved'], true))
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Due Date</td>
            <td style="padding:10px 14px;font-size:13px;color:#0f172a;border-bottom:1px solid #e2e8f0;text-align:right;">{{ $dueDate }}</td>
        </tr>
        @endif
        <tr style="background:#f8fafc;">
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#475569;">Remaining Balance</td>
            <td style="padding:10px 14px;font-size:13px;font-weight:700;color:#0f172a;text-align:right;">{{ $currency }} {{ number_format($remaining, 2) }}</td>
        </tr>
    </table>

    @if($eventType === 'plan_completed')
        <div style="margin:0 0 18px;padding:12px 14px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;font-size:13px;color:#166534;">
            <strong>Payment Status:</strong> Fully Settled ({{ $currency }} 0.00 remaining).<br>
            <strong>Academic &amp; Certificate Eligibility:</strong> Certificate issuance remains subject to completing all required course lessons and assessments in your learning portal.
        </div>
    @endif

    @if(!empty($summary['tranches']) && in_array($eventType, ['plan_created', 'payment_success'], true))
        <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0f172a;">Installment Schedule Overview</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;font-size:12px;">
            <tr style="background:#f1f5f9;">
                <th align="left" style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">Installment</th>
                <th align="left" style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">Due Date</th>
                <th align="right" style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">Amount</th>
                <th align="right" style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">Status</th>
            </tr>
            @foreach($summary['tranches'] as $row)
                <tr>
                    <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;">#{{ $row['number'] }}</td>
                    <td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;">{{ $row['due_date'] ?? '—' }}</td>
                    <td align="right" style="padding:8px 10px;border-bottom:1px solid #f1f5f9;">{{ $currency }} {{ number_format((float) $row['amount'], 2) }}</td>
                    <td align="right" style="padding:8px 10px;border-bottom:1px solid #f1f5f9;text-transform:uppercase;">{{ $row['status'] ?? 'pending' }}</td>
                </tr>
            @endforeach
        </table>
    @endif

    <div style="margin:22px 0 8px;text-align:center;">
        @if(in_array($eventType, ['upcoming_reminder', 'due_today', 'overdue_reminder', 'payment_failed'], true))
            <a href="{{ $checkoutUrl }}" style="display:inline-block;padding:12px 22px;background:{{ $brand['primary_color'] ?? '#ff0000' }};color:#ffffff;text-decoration:none;font-weight:700;border-radius:8px;font-size:14px;margin:4px;">
                {{ $eventType === 'payment_failed' ? 'Retry Payment' : 'Pay Installment Now' }}
            </a>
        @endif
        @if($invoiceUrl)
            <a href="{{ $invoiceUrl }}" style="display:inline-block;padding:12px 20px;background:#0f172a;color:#ffffff;text-decoration:none;font-weight:700;border-radius:8px;font-size:14px;margin:4px;">
                View Invoice
            </a>
        @endif
        <a href="{{ $eventType === 'plan_created' ? $dashboardUrl : $paymentsUrl }}" style="display:inline-block;padding:12px 20px;background:#f1f5f9;color:#0f172a;text-decoration:none;font-weight:700;border-radius:8px;font-size:14px;margin:4px;border:1px solid #cbd5e1;">
            Open Student Portal
        </a>
    </div>

    <p style="margin:18px 0 0;font-size:12px;color:#64748b;line-height:1.5;">
        Need assistance? Contact us at <a href="mailto:{{ $brand['contact_email'] ?? 'support@example.com' }}" style="color:#0f172a;">{{ $brand['contact_email'] ?? 'support@example.com' }}</a>.
    </p>
@endsection
