@extends('emails.layouts.code2work', [
    'emailTitle' => 'Verify Your Email Address — ' . ($brand['brandName'] ?? \App\Models\Setting::siteName()),
    'headerBadge' => 'EMAIL VERIFICATION',
    'brand' => $brand,
])

@section('content')
@php
    $accent = $brand['accentColor'] ?? '#ff0000';
@endphp

<h1 style="margin:0 0 10px; font-size:23px; font-weight:800; color:#0f172a; line-height:1.25;">
    Verify Your Email Address
</h1>
<p style="margin:0 0 18px; font-size:15px; line-height:1.65; color:#334155;">
    Welcome <strong>{{ $user->name }}</strong>! Please confirm your email address (<code>{{ $user->email }}</code>) to activate full access to your Student Learning Portal.
</p>

<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:24px;">
    <tr>
        <td style="padding:22px; text-align:center;">
            <a href="{{ $verificationUrl }}" style="display:inline-block; padding:14px 28px; background-color:{{ $accent }}; color:#ffffff; text-decoration:none; border-radius:10px; font-weight:800; font-size:14px;">
                Verify Email Address &rarr;
            </a>
        </td>
    </tr>
</table>

<p style="margin:0; font-size:12px; color:#64748b; line-height:1.6; word-break:break-all;">
    If you did not create a {{ $brand['brandName'] ?? \App\Models\Setting::siteName() }} account, you can safely ignore this message.<br><br>
    Verification URL: <a href="{{ $verificationUrl }}" style="color:{{ $accent }};">{{ $verificationUrl }}</a>
</p>
@endsection
