<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $emailTitle ?? ($brand['brandName'] ?? \App\Models\Setting::siteName()) }}</title>
</head>
<body style="margin:0; padding:0; background-color:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#0f172a; -webkit-font-smoothing:antialiased;">
@php
    $brandName    = $brand['brandName'] ?? \App\Models\Setting::siteName();
    $brandTagline = $brand['brandTagline'] ?? '';
    $accent       = $brand['accentColor'] ?? '#ff0000';
    $supportEmail = $brand['supportEmail'] ?? (config('mail.from.address') ?: 'no-reply@example.com');
    $siteUrl      = $brand['siteUrl'] ?? url('/');
    $address      = $brand['address'] ?? '';
@endphp
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f1f5f9; padding:32px 14px;">
    <tr>
        <td align="center">
            <table role="presentation" cellpadding="0" cellspacing="0" width="620" style="max-width:620px; width:100%; background-color:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0; box-shadow:0 12px 30px rgba(15,23,42,0.06);">
                <!-- Executive Header -->
                <tr>
                    <td style="background:#0f172a; padding:26px 32px; border-bottom:4px solid {{ $accent }};">
                        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                            <tr>
                                <td style="vertical-align:middle;">
                                    <div style="font-size:20px; font-weight:800; letter-spacing:0.06em; color:#ffffff; line-height:1.2;">
                                        {{ $brandName }}
                                    </div>
                                    <div style="font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#94a3b8; margin-top:4px;">
                                        {{ $brandTagline }}
                                    </div>
                                </td>
                                @if(!empty($headerBadge))
                                <td align="right" style="vertical-align:middle;">
                                    <span style="display:inline-block; padding:6px 12px; border-radius:999px; background-color:{{ $accent }}; color:#ffffff; font-size:11px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase;">
                                        {{ $headerBadge }}
                                    </span>
                                </td>
                                @endif
                            </tr>
                        </table>
                    </td>
                </tr>

                <!-- Main Body -->
                <tr>
                    <td style="padding:32px;">
                        @yield('content')
                    </td>
                </tr>

                <!-- Footer -->
                <tr>
                    <td style="background-color:#f8fafc; padding:22px 32px; border-top:1px solid #e2e8f0; font-size:12px; color:#64748b; line-height:1.6;">
                        <div style="font-weight:700; color:#334155; margin-bottom:4px;">
                            {{ $brandName }} Academy &amp; Student Support
                        </div>
                        <div>
                            Questions? Reply or contact us at
                            <a href="mailto:{{ $supportEmail }}" style="color:{{ $accent }}; text-decoration:none; font-weight:600;">{{ $supportEmail }}</a>
                            &middot;
                            <a href="{{ $siteUrl }}" style="color:#475569; text-decoration:none;">Visit Portal</a>
                        </div>
                        @if($address !== '')
                            <div style="margin-top:4px; color:#94a3b8;">{{ $address }}</div>
                        @endif
                        <div style="margin-top:8px; color:#94a3b8; font-size:11px;">
                            &copy; {{ date('Y') }} {{ $brandName }}. Automated account &amp; academic notification.
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
</body>
</html>
