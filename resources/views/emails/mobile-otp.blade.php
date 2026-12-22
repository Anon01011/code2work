@extends('emails.layouts.code2work', [
    'emailTitle' => 'Your One-Time Login Code — ' . ($brand['brandName'] ?? \App\Models\Setting::siteName()),
    'headerBadge' => 'LOGIN OTP',
    'brand' => $brand,
])

@section('content')
@php
    $accent = $brand['accentColor'] ?? '#ff0000';
@endphp

<h1 style="margin:0 0 10px; font-size:23px; font-weight:800; color:#0f172a; line-height:1.25;">
    One-Time Login Verification Code
</h1>
<p style="margin:0 0 18px; font-size:15px; line-height:1.65; color:#334155;">
    @if(($otpMethod ?? 'mobile') === 'email')
        Hello <strong>{{ $user->name }}</strong>, use the 6-digit One-Time Password (OTP) below to sign in to your Student Portal using your registered email address (<strong>{{ $user->email }}</strong>).
    @else
        Hello <strong>{{ $user->name }}</strong>, use the 6-digit One-Time Password (OTP) below to sign in to your Student Portal using your registered mobile number (<strong>{{ $user->phone ?: 'Registered Mobile' }}</strong>).
    @endif
</p>

<!-- OTP Display Card -->
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#0f172a; border:2px solid {{ $accent }}; border-radius:14px; margin-bottom:22px;">
    <tr>
        <td style="padding:26px 20px; text-align:center;">
            <div style="font-size:11px; letter-spacing:0.18em; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:10px;">
                YOUR 6-DIGIT VERIFICATION CODE
            </div>
            <div style="display:inline-block; padding:12px 26px; border-radius:10px; background-color:#1e293b; border:1px solid #334155; font-family:'Courier New',Courier,monospace; font-size:32px; font-weight:900; letter-spacing:0.28em; color:#ffffff;">
                {{ $otpCode }}
            </div>
            <div style="font-size:12px; color:#cbd5e1; margin-top:12px;">
                Expires in <strong>{{ $expiryMinutes }} minutes</strong> &middot; Single-use only
            </div>
        </td>
    </tr>
</table>

<div style="margin:0 0 18px; padding:12px 16px; background-color:#fef2f2; border:1px solid #fecaca; border-radius:10px; font-size:13px; color:#991b1b; line-height:1.55;">
    <strong>Security Notice:</strong> {{ $brand['brandName'] ?? \App\Models\Setting::siteName() }} staff will never ask you for this code. If you did not request a login OTP (Request IP: <code>{{ $ipAddress }}</code>), ignore this email and consider updating your password.
</div>

<p style="margin:0; font-size:12px; color:#64748b; line-height:1.6;">
    For your protection, entering an incorrect code 5 times invalidates this OTP automatically.
</p>
@endsection
