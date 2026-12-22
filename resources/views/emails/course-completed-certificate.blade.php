@extends('emails.layouts.code2work', [
    'emailTitle' => 'Congratulations! Verified Completion Certificate Awarded',
    'headerBadge' => 'CERTIFICATE AWARDED',
    'brand' => $brand,
])

@section('content')
@php
    $accent = $brand['accentColor'] ?? '#ff0000';
    $siteUrl = $brand['siteUrl'] ?? url('/');
    $studentName = $certificate->user?->name ?? 'Graduate';
    $courseTitle = $certificate->course?->title ?? $certificate->title;
    $issuedDate = ($certificate->issued_at ?? $certificate->created_at)?->format('F d, Y') ?? date('F d, Y');
    $certUrl = $certificate->route_key
        ? ($siteUrl . '/student/certificates/' . $certificate->route_key)
        : ($siteUrl . '/student/certificates');
@endphp

<h1 style="margin:0 0 10px; font-size:24px; font-weight:800; color:#0f172a; line-height:1.25;">
    Congratulations, {{ $studentName }}!
</h1>
<p style="margin:0 0 22px; font-size:15px; line-height:1.65; color:#334155;">
    You have officially completed <strong>{{ $courseTitle }}</strong> and unlocked your verified completion credential from <strong>{{ $brand['brandName'] ?? \App\Models\Setting::siteName() }}</strong>.
</p>

<!-- Dark Luxury Credential Showcase Card -->
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#0b1120; border:2px solid {{ $accent }}; border-radius:14px; margin-bottom:24px; color:#f8fafc;">
    <tr>
        <td style="padding:26px 24px; text-align:center;">
            <div style="font-size:11px; letter-spacing:0.16em; text-transform:uppercase; color:{{ $accent }}; font-weight:800; margin-bottom:8px;">
                VERIFIED ACADEMIC CREDENTIAL
            </div>
            <div style="font-size:22px; font-weight:800; color:#ffffff; margin-bottom:6px;">
                {{ $certificate->title }}
            </div>
            <div style="font-size:13px; color:#cbd5e1; margin-bottom:18px;">
                Presented to <strong style="color:#ffffff;">{{ $studentName }}</strong>
                @if(!empty($certificate->user?->cohort))
                    &middot; {{ $certificate->user->cohort }}
                @endif
            </div>
            <div style="display:inline-block; padding:10px 18px; border-radius:8px; background-color:#1e293b; border:1px solid #334155; font-family:monospace; font-size:15px; font-weight:800; color:#ffffff; letter-spacing:0.08em;">
                ID: {{ $certificate->certificate_code }}
            </div>
            <div style="font-size:12px; color:#94a3b8; margin-top:12px;">
                Issued on {{ $issuedDate }}
                @if(!empty($certificate->course?->duration))
                    &middot; Duration: {{ $certificate->course->duration }}
                @endif
            </div>
        </td>
    </tr>
</table>

<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
    <tr>
        <td style="padding-right:10px;">
            <a href="{{ $certUrl }}" style="display:inline-block; padding:13px 24px; background-color:{{ $accent }}; color:#ffffff; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                View &amp; Print Certificate &rarr;
            </a>
        </td>
        <td>
            <a href="{{ $siteUrl . '/student/certificates' }}" style="display:inline-block; padding:13px 18px; background-color:#f1f5f9; border:1px solid #cbd5e1; color:#0f172a; text-decoration:none; border-radius:9px; font-weight:700; font-size:14px;">
                All My Certificates
            </a>
        </td>
    </tr>
</table>

<p style="margin:0; font-size:12px; color:#64748b; line-height:1.6;">
    Share your credential code (<strong>{{ $certificate->certificate_code }}</strong>) with employers or print a high-resolution PDF straight from your Student Portal.
</p>
@endsection
