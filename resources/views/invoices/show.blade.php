<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $invoice->invoice_number }} — {{ $organization['name'] }}</title>
    @php
        $brandColor = $organization['primary_color'] ?: '#ff0000';
        $brandText = $organization['button_text_color'] ?: '#ffffff';
        $logoSrc = !empty($isDownload) && !empty($organization['logo_data_uri'])
            ? $organization['logo_data_uri']
            : ($organization['logo'] ?? '');
        $initials = collect(preg_split('/\s+/', trim((string) $organization['name'])))
            ->filter()
            ->take(2)
            ->map(fn ($w) => strtoupper(substr($w, 0, 1)))
            ->implode('') ?: 'AP';
    @endphp
    <style>
        :root {
            --brand-color: {{ $brandColor }};
            --brand-text: {{ $brandText }};
        }
        * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        @page {
            size: A4;
            margin: 12mm;
        }
        body {
            margin: 0;
            padding: 24px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background: #f1f5f9;
            color: #0f172a;
        }
        .toolbar {
            max-width: 860px;
            margin: 0 auto 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 9px 16px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 700;
            text-decoration: none;
            cursor: pointer;
            border: 1px solid #cbd5e1;
            background: #ffffff;
            color: #0f172a;
        }
        .btn-primary {
            background: var(--brand-color);
            border-color: var(--brand-color);
            color: var(--brand-text);
        }
        .sheet {
            position: relative;
            overflow: hidden;
            max-width: 860px;
            margin: 0 auto;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-top: 6px solid var(--brand-color);
            border-radius: 14px;
            padding: 36px;
            box-shadow: 0 14px 36px rgba(15, 23, 42, 0.08);
        }
        .watermark {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            pointer-events: none;
            z-index: 0;
            overflow: hidden;
        }
        .watermark-inner {
            transform: rotate(-30deg);
            text-align: center;
            font-size: 56px;
            font-weight: 900;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--brand-color);
            opacity: 0.055;
            white-space: nowrap;
            user-select: none;
            border: 4px solid var(--brand-color);
            padding: 12px 32px;
            border-radius: 16px;
        }
        .sheet-content {
            position: relative;
            z-index: 1;
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 24px;
            padding-bottom: 22px;
            border-bottom: 2px solid #f1f5f9;
            flex-wrap: wrap;
        }
        .brand-row {
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 10px;
        }
        .brand-logo {
            max-height: 52px;
            max-width: 190px;
            object-fit: contain;
            display: block;
        }
        .brand-monogram {
            width: 46px;
            height: 46px;
            border-radius: 12px;
            background: var(--brand-color);
            color: var(--brand-text);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-size: 16px;
            letter-spacing: 0.04em;
            flex-shrink: 0;
        }
        .brand-name {
            font-size: 22px;
            font-weight: 800;
            color: #0f172a;
            margin: 0;
        }
        .brand-tagline {
            font-size: 12px;
            color: #64748b;
            margin-top: 2px;
        }
        .muted { color: #64748b; font-size: 13px; line-height: 1.55; }
        .doc-type {
            font-size: 11px;
            font-weight: 800;
            color: var(--brand-color);
            text-transform: uppercase;
            letter-spacing: 0.08em;
        }
        .badge {
            display: inline-block;
            padding: 5px 13px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .badge-paid { background: #dcfce7; color: #166534; }
        .badge-pending { background: #fef3c7; color: #92400e; }
        .badge-overdue, .badge-cancelled, .badge-refunded, .badge-partially_refunded { background: #fee2e2; color: #991b1b; }
        .grid-2 {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px;
            margin: 22px 0;
            break-inside: avoid;
        }
        .card {
            padding: 16px;
            background: rgba(248, 250, 252, 0.88);
            border: 1px solid #e2e8f0;
            border-left: 3px solid var(--brand-color);
            border-radius: 10px;
        }
        .card-label {
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: var(--brand-color);
            margin-bottom: 8px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 18px 0;
            font-size: 14px;
            break-inside: avoid;
        }
        th {
            background: #f8fafc;
            text-align: left;
            padding: 11px 12px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #475569;
            border-top: 1px solid #e2e8f0;
            border-bottom: 2px solid var(--brand-color);
        }
        td {
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
            vertical-align: top;
        }
        .text-right { text-align: right; }
        .totals {
            max-width: 360px;
            margin-left: auto;
            margin-top: 12px;
            padding: 14px 16px;
            border-radius: 10px;
            background: rgba(248, 250, 252, 0.9);
            border: 1px solid #e2e8f0;
            break-inside: avoid;
        }
        .totals-row {
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
            font-size: 13.5px;
            border-bottom: 1px solid #e2e8f0;
        }
        .totals-row.grand {
            font-size: 16.5px;
            font-weight: 800;
            color: var(--brand-color);
            border-top: 2px solid var(--brand-color);
            border-bottom: 1px solid #e2e8f0;
            padding-top: 10px;
            margin-top: 6px;
        }
        .totals-row:last-child {
            border-bottom: none;
            padding-bottom: 0;
        }
        .footer {
            margin-top: 30px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            font-size: 12px;
            color: #64748b;
            break-inside: avoid;
        }
        @media (max-width: 640px) {
            body { padding: 12px; }
            .sheet { padding: 20px; }
            .grid-2 { grid-template-columns: 1fr; }
            .watermark-inner { font-size: 32px; padding: 8px 18px; }
        }
        @media print {
            html, body {
                background: #ffffff !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
            }
            .toolbar { display: none !important; }
            .sheet {
                box-shadow: none !important;
                border: 1px solid #e2e8f0 !important;
                border-top: 6px solid var(--brand-color) !important;
                border-radius: 0 !important;
                padding: 24px !important;
                max-width: 100% !important;
                margin: 0 !important;
            }
            .watermark-inner {
                opacity: 0.06 !important;
            }
        }
    </style>
</head>
<body>
    @if(empty($isDownload))
    <div class="toolbar">
        <a href="javascript:history.back()" class="btn">&larr; Back</a>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
            @if(!empty($downloadUrl))
                <a href="{{ $downloadUrl }}" class="btn">Download Invoice</a>
            @endif
            <button type="button" onclick="window.print()" class="btn btn-primary">Print / Save PDF</button>
        </div>
    </div>
    @endif

    <div class="sheet">
        <div class="watermark" aria-hidden="true">
            <div class="watermark-inner">
                {{ $organization['name'] }}
                <div style="font-size:18px;letter-spacing:0.25em;margin-top:4px;">
                    {{ strtoupper(str_replace('_', ' ', $invoice->status)) }}
                </div>
            </div>
        </div>

        <div class="sheet-content">
            <div class="header">
                <div>
                    <div class="brand-row">
                        @if(!empty($logoSrc))
                            <img src="{{ $logoSrc }}" alt="{{ $organization['name'] }}" class="brand-logo">
                        @else
                            <span class="brand-monogram">{{ $initials }}</span>
                        @endif
                        <div>
                            <h1 class="brand-name">{{ $organization['name'] }}</h1>
                            @if(!empty($organization['tagline']))
                                <div class="brand-tagline">{{ $organization['tagline'] }}</div>
                            @endif
                        </div>
                    </div>
                    <div class="muted">
                        @if(!empty($organization['address'])) {{ $organization['address'] }}<br> @endif
                        @if(!empty($organization['email'])) {{ $organization['email'] }} @endif
                        @if(!empty($organization['phone'])) &bull; {{ $organization['phone'] }} @endif
                        @if(!empty($organization['tax_id'])) <br><strong>Tax ID:</strong> {{ $organization['tax_id'] }} @endif
                    </div>
                </div>
                <div style="text-align:right;">
                    <div class="doc-type">
                        {{ $invoice->invoice_type === 'credit_note' ? 'Credit Note / Refund' : ($invoice->status === 'paid' ? 'Payment Receipt & Invoice' : 'Installment Invoice') }}
                    </div>
                    <div style="font-size:24px;font-weight:900;margin:4px 0 8px;letter-spacing:-0.02em;">{{ $invoice->invoice_number }}</div>
                    <span class="badge badge-{{ in_array($invoice->status, ['paid', 'pending', 'overdue', 'cancelled', 'refunded', 'partially_refunded'], true) ? $invoice->status : 'pending' }}">
                        {{ str_replace('_', ' ', $invoice->status) }}
                    </span>
                </div>
            </div>

            <div class="grid-2">
                <div class="card">
                    <div class="card-label">Billed To (Student)</div>
                    <div style="font-weight:800;font-size:15px;margin-bottom:4px;">{{ $student?->name ?? 'Student' }}</div>
                    <div class="muted">
                        {{ $student?->email ?? '—' }}<br>
                        Student Ref: {{ $student?->route_key ?? ('STU-' . $invoice->user_id) }}
                        @if($enrollment)
                            <br>Enrollment Ref: ENR-{{ str_pad((string) $enrollment->id, 5, '0', STR_PAD_LEFT) }}
                        @endif
                    </div>
                </div>
                <div class="card">
                    <div class="card-label">Invoice &amp; Payment Metadata</div>
                    <div class="muted">
                        <strong>Issued Date:</strong> {{ $invoice->issued_at?->format('d M Y') ?? $invoice->created_at?->format('d M Y') }}<br>
                        @if($invoice->due_date)
                            <strong>Due Date:</strong> {{ $invoice->due_date->format('d M Y') }}<br>
                        @endif
                        @if($invoice->paid_at)
                            <strong>Paid Date:</strong> {{ $invoice->paid_at->format('d M Y, H:i') }}<br>
                        @endif
                        @if($payment)
                            <strong>Payment Reference:</strong> {{ $payment->receipt_number }}<br>
                            <strong>Method:</strong> {{ $payment->payment_method_label ?: strtoupper($payment->gateway) }}
                            @if($payment->gateway_payment_id)
                                <br><strong>Transaction ID:</strong> {{ $payment->gateway_payment_id }}
                            @endif
                        @endif
                    </div>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Course &amp; Installment Description</th>
                        <th>Plan</th>
                        <th class="text-right">Currency</th>
                        <th class="text-right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            <strong>{{ $course?->title ?? 'Course Tuition' }}</strong>
                            <div class="muted">
                                @if($invoice->invoice_type === 'credit_note')
                                    Refund / Credit Note {{ $invoice->notes ? '— ' . $invoice->notes : '' }}
                                @elseif($invoice->installment_number)
                                    Installment {{ $invoice->installment_number }} of {{ $invoice->total_installments ?: $invoice->installment_number }}
                                @else
                                    Full Course Tuition Settlement
                                @endif
                            </div>
                        </td>
                        <td>
                            @if($invoice->installment_number)
                                {{ $invoice->total_installments }} Installments
                            @else
                                Full Payment
                            @endif
                        </td>
                        <td class="text-right">{{ $invoice->currency }}</td>
                        <td class="text-right" style="font-weight:800;">{{ number_format((float) $invoice->current_amount, 2) }}</td>
                    </tr>
                </tbody>
            </table>

            <div class="totals">
                <div class="totals-row">
                    <span class="muted">Agreed Course Fee</span>
                    <span>{{ $invoice->currency }} {{ number_format((float) $invoice->original_course_fee, 2) }}</span>
                </div>
                <div class="totals-row">
                    <span class="muted">Previously Paid</span>
                    <span>{{ $invoice->currency }} {{ number_format((float) $invoice->previously_paid, 2) }}</span>
                </div>
                <div class="totals-row grand">
                    <span>{{ $invoice->invoice_type === 'credit_note' ? 'Credit Amount' : 'Current Invoice Amount' }}</span>
                    <span>{{ $invoice->currency }} {{ number_format((float) $invoice->total_payable, 2) }}</span>
                </div>
                <div class="totals-row">
                    <span class="muted">Remaining Course Balance</span>
                    <strong>{{ $invoice->currency }} {{ number_format((float) $invoice->remaining_balance, 2) }}</strong>
                </div>
            </div>

            @if(!empty($invoice->schedule_snapshot))
                <div style="margin-top:26px;">
                    <div class="card-label">Installment Schedule Snapshot</div>
                    <table style="margin-top:8px;">
                        <thead>
                            <tr>
                                <th>Installment</th>
                                <th>Due Date</th>
                                <th>Status</th>
                                <th class="text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($invoice->schedule_snapshot as $tranche)
                                <tr>
                                    <td>Installment {{ $tranche['number'] ?? '' }}</td>
                                    <td>{{ $tranche['due_date'] ?? '—' }}</td>
                                    <td style="text-transform:uppercase;font-size:12px;font-weight:700;">{{ str_replace('_', ' ', $tranche['status'] ?? 'pending') }}</td>
                                    <td class="text-right">{{ $invoice->currency }} {{ number_format((float) ($tranche['amount'] ?? 0), 2) }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @endif

            <div class="footer">
                <div style="font-weight:700;color:#0f172a;margin-bottom:4px;">{{ $organization['name'] }}</div>
                <div>{{ $organization['footer_note'] }}</div>
                <div style="margin-top:6px;font-size:11px;color:#94a3b8;">
                    Digitally generated official document &bull; Reference {{ $invoice->invoice_number }}
                </div>
            </div>
        </div>
    </div>

    @if(empty($isDownload) && request()->boolean('print'))
    <script>
        window.addEventListener('load', function () {
            setTimeout(function () { window.print(); }, 250);
        });
    </script>
    @endif
</body>
</html>
