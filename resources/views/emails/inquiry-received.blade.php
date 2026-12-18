<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>New Admissions &amp; Course Inquiry</title>
</head>
<body style="font-family: Arial, sans-serif; background:#f8fafc; color:#0f172a; padding:24px;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:24px;">
        <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#ff0000; margin-bottom:6px;">
            {{ $siteName ?? \App\Models\Setting::siteName() }} Admissions Inbox
        </div>
        <h2 style="margin:0 0 16px; font-size:20px; color:#0f172a;">
            New Student Course / Admissions Inquiry (#{{ $inquiry->id }})
        </h2>

        <table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:18px;">
            <tr>
                <td style="padding:8px 0; color:#64748b; width:140px;"><strong>Name:</strong></td>
                <td style="padding:8px 0;">{{ $inquiry->name }}</td>
            </tr>
            <tr>
                <td style="padding:8px 0; color:#64748b;"><strong>Email:</strong></td>
                <td style="padding:8px 0;">{{ $inquiry->email }}</td>
            </tr>
            <tr>
                <td style="padding:8px 0; color:#64748b;"><strong>Phone:</strong></td>
                <td style="padding:8px 0;">{{ $inquiry->phone ?: 'Not provided' }}</td>
            </tr>
            <tr>
                <td style="padding:8px 0; color:#64748b;"><strong>Course:</strong></td>
                <td style="padding:8px 0;">{{ $inquiry->course?->title ?: 'General Inquiry' }}</td>
            </tr>
            <tr>
                <td style="padding:8px 0; color:#64748b;"><strong>Subject:</strong></td>
                <td style="padding:8px 0;">{{ $inquiry->subject }}</td>
            </tr>
        </table>

        <div style="background:#f1f5f9; border-radius:8px; padding:14px; font-size:14px; line-height:1.6; white-space:pre-line; margin-bottom:20px;">{{ $inquiry->message }}</div>

        <a href="{{ url('/admin/inquiries') }}" style="display:inline-block; padding:10px 18px; background:#ff0000; color:#ffffff; text-decoration:none; border-radius:8px; font-weight:700; font-size:13px;">
            Review Inquiry &amp; Assign Enrollment
        </a>
    </div>
</body>
</html>
