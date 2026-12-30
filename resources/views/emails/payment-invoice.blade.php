@extends('emails.layouts.code2work', [
    'emailTitle' => 'Payment Invoice & Receipt — ' . $payment->receipt_number,
    'headerBadge' => 'PAID RECEIPT',
    'brand' => $brand,
])

@section('content')
@php
    $accent = $brand['accentColor'] ?? '#ff0000';
    $siteUrl = $brand['siteUrl'] ?? url('/');
    $studentName = $payment->user?->name ?? 'Student';
    $courseTitle = $payment->course?->title ?? 'Course Enrollment';
    $courseRouteKey = $payment->course?->route_key;
    $courseClassroomUrl = $courseRouteKey ? ($siteUrl . '/student/courses/' . $courseRouteKey) : ($siteUrl . '/student/courses');
    $formattedAmount = $payment->currency . ' ' . number_format((float) $payment->amount, 2);
    $gatewayRef = $payment->gateway_payment_id ?: ($payment->offline_reference ?: ($payment->gateway_order_id ?: $payment->receipt_number));
@endphp

<h1 style="margin:0 0 10px; font-size:23px; font-weight:800; color:#0f172a; line-height:1.25;">
    Payment Confirmed &amp; Course Unlocked
</h1>
<p style="margin:0 0 22px; font-size:15px; line-height:1.65; color:#334155;">
    Hello <strong>{{ $studentName }}</strong>, thank you for your payment! Your tuition fee has been verified and your enrollment in <strong>{{ $courseTitle }}</strong> is now active.
</p>

<!-- Receipt Summary Box -->
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:24px;">
    <tr>
        <td style="padding:18px 20px; border-bottom:1px solid #e2e8f0;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                    <td>
                        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#64748b; font-weight:700;">Receipt / Invoice Number</div>
                        <div style="font-size:16px; font-weight:800; color:#0f172a; font-family:monospace; margin-top:3px;">{{ $payment->receipt_number }}</div>
                    </td>
                    <td align="right">
                        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#64748b; font-weight:700;">Amount Paid</div>
                        <div style="font-size:20px; font-weight:900; color:{{ $accent }}; margin-top:2px;">{{ $formattedAmount }}</div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
    <tr>
        <td style="padding:16px 20px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:13px; color:#334155;">
                <tr>
                    <td style="padding:6px 0; color:#64748b; width:165px;">Course Program</td>
                    <td style="padding:6px 0; font-weight:700; color:#0f172a;">{{ $courseTitle }}</td>
                </tr>
                <tr>
                    <td style="padding:6px 0; color:#64748b;">Payment Method</td>
                    <td style="padding:6px 0; font-weight:600;">{{ $payment->payment_method_label ?: ucfirst($payment->gateway) }}</td>
                </tr>
                @if($payment->payment_plan === 'installment' && $payment->installment_number)
                <tr>
                    <td style="padding:6px 0; color:#64748b;">Installment Plan</td>
                    <td style="padding:6px 0; font-weight:700; color:#0f172a;">Installment {{ $payment->installment_number }}{{ $payment->total_installments ? ' of ' . $payment->total_installments : '' }}</td>
                </tr>
                @endif
                <tr>
                    <td style="padding:6px 0; color:#64748b;">Transaction Reference</td>
                    <td style="padding:6px 0; font-family:monospace; font-weight:600;">{{ $gatewayRef }}</td>
                </tr>
                <tr>
                    <td style="padding:6px 0; color:#64748b;">Payment Date</td>
                    <td style="padding:6px 0;">{{ ($payment->paid_at ?? $payment->created_at)?->format('M d, Y h:i A T') }}</td>
                </tr>
                <tr>
                    <td style="padding:6px 0; color:#64748b;">Invoice Status</td>
                    <td style="padding:6px 0;"><span style="display:inline-block; padding:2px 10px; border-radius:999px; background-color:#dcfce7; color:#15803d; font-size:11px; font-weight:700; text-transform:uppercase;">Paid &amp; Verified</span></td>
                </tr>
            </table>
        </td>
    </tr>
</table>

<!-- Action Buttons -->
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
    <tr>
        <td style="padding-right:10px;">
            <a href="{{ $courseClassroomUrl }}" style="display:inline-block; padding:12px 22px; background-color:{{ $accent }}; color:#ffffff; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                Open Course Classroom &rarr;
            </a>
        </td>
        <td>
            <a href="{{ $siteUrl . '/student/payments' }}" style="display:inline-block; padding:12px 18px; background-color:#f1f5f9; border:1px solid #cbd5e1; color:#0f172a; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                View All Receipts
            </a>
        </td>
    </tr>
</table>

<p style="margin:0; font-size:12px; color:#64748b; line-height:1.6;">
    Please keep this invoice email for your academic and reimbursement records. You can also download or print an official copy anytime inside your Student Portal under <strong>Payments</strong>.
</p>
@endsection
