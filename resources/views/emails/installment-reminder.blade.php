@extends('emails.layouts.code2work', [
    'emailTitle' => 'Installment Payment Reminder — ' . $course->title,
    'headerBadge' => 'INSTALLMENT REMINDER',
    'brand' => $brand,
])

@section('content')
@php
    $accent = $brand['accentColor'] ?? '#ff0000';
    $siteUrl = $brand['siteUrl'] ?? url('/');
    $next = $summary['next_installment'] ?? null;
    $amountDue = (float) ($next['amount_due'] ?? ($summary['remaining_balance'] ?? 0));
    $dueDate = $next['due_date'] ?? now()->toDateString();
    $instNum = $next['number'] ?? (($summary['paid_installments_count'] ?? 0) + 1);
    $totalInst = $summary['total_installments_count'] ?? 2;
    $paidTotal = (float) ($summary['paid_total'] ?? 0);
    $totalFee = (float) ($summary['total_fee'] ?? $course->effective_price);
    $remaining = (float) ($summary['remaining_balance'] ?? $amountDue);
    $checkoutUrl = $siteUrl . '/student/courses/' . $course->route_key . '/checkout';
    $paymentsUrl = $siteUrl . '/student/payments';
@endphp

<h1 style="margin:0 0 10px; font-size:23px; font-weight:800; color:#0f172a; line-height:1.25;">
    Tuition Installment #{{ $instNum }} Reminder
</h1>
<p style="margin:0 0 18px; font-size:15px; line-height:1.65; color:#334155;">
    Hi <strong>{{ $student->name }}</strong>, this is a friendly reminder regarding your upcoming tuition installment for <strong>{{ $course->title }}</strong>.
</p>

@if(!empty($customNote))
<div style="margin:0 0 20px; padding:14px 18px; background-color:#fffbeb; border-left:4px solid {{ $accent }}; border-radius:0 10px 10px 0; font-size:14px; color:#334155; line-height:1.6;">
    <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.06em; color:{{ $accent }}; margin-bottom:4px;">Message from Accounts &amp; Admissions</div>
    {{ $customNote }}
</div>
@endif

<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:24px;">
    <tr>
        <td style="padding:18px 20px; border-bottom:1px solid #e2e8f0;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                    <td>
                        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#64748b; font-weight:700;">Installment Due</div>
                        <div style="font-size:16px; font-weight:800; color:#0f172a; margin-top:3px;">Installment {{ $instNum }} of {{ $totalInst }}</div>
                    </td>
                    <td align="right">
                        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#64748b; font-weight:700;">Amount Due</div>
                        <div style="font-size:20px; font-weight:900; color:{{ $accent }}; margin-top:2px;">{{ $currency }} {{ number_format($amountDue, 2) }}</div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
    <tr>
        <td style="padding:16px 20px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:13px; color:#334155;">
                <tr>
                    <td style="padding:5px 0; color:#64748b; width:175px;">Course Program</td>
                    <td style="padding:5px 0; font-weight:700; color:#0f172a;">{{ $course->title }}</td>
                </tr>
                <tr>
                    <td style="padding:5px 0; color:#64748b;">Scheduled Due Date</td>
                    <td style="padding:5px 0; font-weight:700; color:#0f172a;">{{ \Carbon\Carbon::parse($dueDate)->format('M d, Y') }}</td>
                </tr>
                <tr>
                    <td style="padding:5px 0; color:#64748b;">Total Paid So Far</td>
                    <td style="padding:5px 0; font-weight:600;">{{ $currency }} {{ number_format($paidTotal, 2) }} / {{ $currency }} {{ number_format($totalFee, 2) }}</td>
                </tr>
                <tr>
                    <td style="padding:5px 0; color:#64748b;">Remaining Course Balance</td>
                    <td style="padding:5px 0; font-weight:700; color:#0f172a;">{{ $currency }} {{ number_format($remaining, 2) }}</td>
                </tr>
            </table>
        </td>
    </tr>
</table>

<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
    <tr>
        <td style="padding-right:10px;">
            <a href="{{ $checkoutUrl }}" style="display:inline-block; padding:13px 24px; background-color:{{ $accent }}; color:#ffffff; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                Pay Installment Now &rarr;
            </a>
        </td>
        <td>
            <a href="{{ $paymentsUrl }}" style="display:inline-block; padding:13px 18px; background-color:#f1f5f9; border:1px solid #cbd5e1; color:#0f172a; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                View Payment Schedule
            </a>
        </td>
    </tr>
</table>

<p style="margin:0; font-size:12px; color:#64748b; line-height:1.6;">
    Already submitted an offline bank or UPI payment? No worries—once our team verifies your receipt reference, your schedule updates automatically.
</p>
@endsection
