@extends('emails.layouts.code2work', [
    'emailTitle' => 'Reset Your Password — ' . ($brand['brandName'] ?? \App\Models\Setting::siteName()),
    'headerBadge' => 'SECURITY RESET',
    'brand' => $brand,
])

@section('content')
@php
    $accent = $brand['accentColor'] ?? '#ff0000';
@endphp

<h1 style="margin:0 0 10px; font-size:23px; font-weight:800; color:#0f172a; line-height:1.25;">
    Password Reset Request
</h1>
<p style="margin:0 0 18px; font-size:15px; line-height:1.65; color:#334155;">
    Hello <strong>{{ $user->name }}</strong>, we received a request to reset the password for your <strong>{{ $brand['brandName'] ?? \App\Models\Setting::siteName() }}</strong> account (<code>{{ $user->email }}</code>).
</p>

<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:24px;">
    <tr>
        <td style="padding:20px; text-align:center;">
            <p style="margin:0 0 16px; font-size:14px; color:#475569; line-height:1.6;">
                Click the button below to choose a strong new password. This link remains valid for <strong>{{ $expireMinutes }} minutes</strong> and can only be used once.
            </p>
            <a href="{{ $resetUrl }}" style="display:inline-block; padding:14px 28px; background-color:{{ $accent }}; color:#ffffff; text-decoration:none; border-radius:10px; font-weight:800; font-size:14px; letter-spacing:0.03em;">
                Reset My Password &rarr;
            </a>
        </td>
    </tr>
</table>

<div style="margin:0 0 18px; padding:12px 16px; background-color:#fef2f2; border:1px solid #fecaca; border-radius:10px; font-size:13px; color:#991b1b; line-height:1.55;">
    <strong>Didn't request this?</strong> If you did not initiate this password reset, no action is required—your password remains unchanged. Never share reset links with anyone.
</div>

<p style="margin:0; font-size:12px; color:#64748b; line-height:1.6; word-break:break-all;">
    If the button does not open, copy and paste this URL into your browser:<br>
    <a href="{{ $resetUrl }}" style="color:{{ $accent }}; text-decoration:underline;">{{ $resetUrl }}</a>
</p>
@endsection
