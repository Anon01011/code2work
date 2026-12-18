@extends('emails.layouts.code2work', [
    'emailTitle' => 'Complete Your Enrollment — ' . ($cartItem->course?->title ?? 'Course Cart Reminder'),
    'headerBadge' => 'SEAT SAVED',
    'brand' => $brand,
])

@section('content')
@php
    $accent = $brand['accentColor'] ?? '#ff0000';
    $siteUrl = $brand['siteUrl'] ?? url('/');
    $studentName = $cartItem->user?->name ?? 'Learner';
    $course = $cartItem->course;
    $courseTitle = $course?->title ?? 'Your Selected Track';
    $amountDisplay = ((float) ($cartItem->amount ?? 0)) > 0
        ? $cartItem->currency . ' ' . number_format((float) $cartItem->amount, 2)
        : 'Open / Advisor Enrollment';
    $checkoutUrl = $course?->slug
        ? ($siteUrl . '/checkout/course/' . $course->slug)
        : ($siteUrl . '/student/cart');
@endphp

<h1 style="margin:0 0 10px; font-size:23px; font-weight:800; color:#0f172a; line-height:1.25;">
    Your Seat in {{ $courseTitle }} Is Waiting
</h1>
<p style="margin:0 0 18px; font-size:15px; line-height:1.65; color:#334155;">
    Hi <strong>{{ $studentName }}</strong>, we noticed you started reserving your seat in <strong>{{ $courseTitle }}</strong> but haven't finalized checkout yet.
</p>

@if(!empty($customNote))
<div style="margin:0 0 20px; padding:14px 18px; background-color:#fffbeb; border-left:4px solid {{ $accent }}; border-radius:0 10px 10px 0; font-size:14px; color:#334155; line-height:1.6;">
    <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.06em; color:{{ $accent }}; margin-bottom:4px;">Note from Admissions</div>
    {{ $customNote }}
</div>
@endif

<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:24px;">
    <tr>
        <td style="padding:18px 20px;">
            <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:{{ $accent }}; font-weight:800; margin-bottom:4px;">
                {{ $course?->category ?? 'Cohort Program' }}
            </div>
            <div style="font-size:18px; font-weight:800; color:#0f172a; margin-bottom:6px;">{{ $courseTitle }}</div>
            <div style="font-size:13px; color:#475569; margin-bottom:10px;">
                Duration: <strong>{{ $course?->duration ?? 'Cohort Track' }}</strong> &middot; Tuition: <strong style="color:#0f172a;">{{ $amountDisplay }}</strong>
            </div>
            <div style="font-size:12px; color:#64748b;">
                Includes structured interactive lessons, mentor code reviews, downloadable starter kits, and a verified completion certificate.
            </div>
        </td>
    </tr>
</table>

<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
    <tr>
        <td style="padding-right:10px;">
            <a href="{{ $checkoutUrl }}" style="display:inline-block; padding:13px 24px; background-color:{{ $accent }}; color:#ffffff; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                Resume Checkout &amp; Enroll &rarr;
            </a>
        </td>
        <td>
            <a href="{{ $siteUrl . '/student/cart' }}" style="display:inline-block; padding:13px 18px; background-color:#f1f5f9; border:1px solid #cbd5e1; color:#0f172a; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                Open My Cart
            </a>
        </td>
    </tr>
</table>

<p style="margin:0; font-size:12px; color:#64748b; line-height:1.6;">
    Having trouble paying online or want offline UPI / bank transfer instructions? Reply directly to this email and our admissions team will help you right away.
</p>
@endsection
