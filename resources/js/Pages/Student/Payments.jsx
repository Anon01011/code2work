import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import { formatMoney } from '@/lib/currency';
import {
    BookOpen, CheckCircle2, Clock, CreditCard, Download,
    Printer, Receipt, X, XCircle
} from 'lucide-react';

function StatusPill({ status }) {
    const stylesMap = {
        paid: { label: 'Paid & Verified', bg: 'rgba(16,185,129,0.14)', color: '#059669' },
        pending_verification: { label: 'Pending Admin Verification', bg: 'rgba(245,158,11,0.15)', color: '#d97706' },
        rejected: { label: 'Rejected', bg: 'rgba(239,68,68,0.14)', color: '#dc2626' },
        failed: { label: 'Failed', bg: 'rgba(239,68,68,0.14)', color: '#dc2626' },
        created: { label: 'Incomplete', bg: 'rgba(100,116,139,0.14)', color: '#64748b' },
    };
    const info = stylesMap[status] || { label: status, bg: 'rgba(100,116,139,0.14)', color: '#64748b' };
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.28rem',
            padding: '0.22rem 0.65rem', borderRadius: '999px',
            fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap',
            background: info.bg, color: info.color,
        }}>
            {status === 'paid' && <CheckCircle2 size={12} />}
            {status === 'pending_verification' && <Clock size={12} />}
            {(status === 'rejected' || status === 'failed') && <XCircle size={12} />}
            {info.label}
        </span>
    );
}

export default function Payments({ payments = [], invoices = [], installmentLedgers = [], currency = 'INR', stats = {} }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const primaryColor = settings?.primary_color || '#ff0000';
    const headerLogo = settings?.header_logo || '';
    const [statusFilter, setStatusFilter] = useState('all');
    const [receiptModal, setReceiptModal] = useState(null);

    const escapeHtml = (val) => String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const printIsolatedReceipt = (payment) => {
        if (!payment) return;
        if (payment.invoice?.route_key) {
            window.open(`/student/invoices/${payment.invoice.route_key}?print=1`, '_blank', 'noopener,noreferrer');
            return;
        }
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (!doc) return;
        const ref = payment.gateway_payment_id || payment.offline_reference || payment.gateway_order_id || '—';
        const logoHtml = headerLogo
            ? `<img src="${escapeHtml(headerLogo)}" alt="${escapeHtml(siteName)}" style="max-height:44px;max-width:170px;object-fit:contain;" />`
            : `<span style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:${escapeHtml(primaryColor)};color:#fff;font-weight:900;">${escapeHtml(siteName.slice(0, 2).toUpperCase())}</span>`;

        doc.open();
        doc.write(`<!DOCTYPE html><html><head><title>${escapeHtml(payment.receipt_number)}</title>
            <style>
                * { box-sizing:border-box; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }
                @page { size: A4; margin: 14mm; }
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin:0; padding:20px; color:#0f172a; }
                .sheet { position:relative; overflow:hidden; max-width:680px; margin:0 auto; border:1px solid #e2e8f0; border-top:6px solid ${escapeHtml(primaryColor)}; border-radius:12px; padding:28px; }
                .wm { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none; transform:rotate(-28deg); font-size:44px; font-weight:900; letter-spacing:0.14em; text-transform:uppercase; color:${escapeHtml(primaryColor)}; opacity:0.06; }
                .row { display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #f1f5f9; font-size:14px; }
            </style></head><body>
            <div class="sheet">
                <div class="wm">${escapeHtml(siteName)}</div>
                <div style="position:relative;z-index:1;">
                    <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:2px solid #f1f5f9;margin-bottom:16px;">
                        <div style="display:flex;align-items:center;gap:12px;">${logoHtml}<div><div style="font-size:18px;font-weight:900;">${escapeHtml(siteName)}</div><div style="font-size:12px;color:#64748b;font-family:monospace;">${escapeHtml(payment.receipt_number)}</div></div></div>
                        <span style="padding:4px 12px;border-radius:999px;font-size:11px;font-weight:800;text-transform:uppercase;background:#f1f5f9;">${escapeHtml(payment.status)}</span>
                    </div>
                    <div class="row"><span>Course</span><strong>${escapeHtml(payment.course?.title || 'Course')}</strong></div>
                    <div class="row"><span>Gateway</span><strong>${escapeHtml(payment.payment_method_label || payment.gateway)}</strong></div>
                    <div class="row"><span>Reference</span><code>${escapeHtml(ref)}</code></div>
                    <div class="row"><span>Date</span><strong>${escapeHtml(new Date(payment.created_at).toLocaleString())}</strong></div>
                    <div class="row" style="border-bottom:none;border-top:2px solid ${escapeHtml(primaryColor)};margin-top:8px;padding-top:12px;font-size:17px;color:${escapeHtml(primaryColor)};"><strong>Amount</strong><strong>${escapeHtml(formatMoney(payment.amount, payment.currency))}</strong></div>
                </div>
            </div></body></html>`);
        doc.close();
        iframe.contentWindow?.focus();
        setTimeout(() => {
            iframe.contentWindow?.print();
            setTimeout(() => iframe.remove(), 1000);
        }, 150);
    };

    const visiblePayments = payments.filter(p => statusFilter === 'all' || p.status === statusFilter);

    return (
        <StudentLayout title="Payment History & Receipts">
            <Head title={pageTitle('Payment History — Student Portal', settings)} />

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Verified Paid</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>{formatMoney(stats.totalPaidAmount, currency)}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Completed Payments</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{stats.paidCount ?? 0}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Pending Verification</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#d97706', marginTop: '0.2rem' }}>{stats.pendingCount ?? 0}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Remaining Balance</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: Number(stats.totalRemainingBalance || 0) > 0 ? '#ea580c' : '#10b981', marginTop: '0.2rem' }}>{formatMoney(stats.totalRemainingBalance || 0, currency)}</div>
                </div>
            </div>

            {/* Active Course Installment Schedules */}
            {installmentLedgers.length > 0 && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1.5rem' }}>
                    <div style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                        Active Course Installment Schedules
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1rem' }}>
                        {installmentLedgers.map((ledger) => (
                            <div key={ledger.course_id} style={{ padding: '1rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'grid', gap: '0.65rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--text-primary)' }}>{ledger.course_title}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                            Paid {formatMoney(ledger.paid_total, currency)} of {formatMoney(ledger.total_fee, currency)} ({ledger.paid_installments_count}/{ledger.total_installments_count} installments)
                                        </div>
                                    </div>
                                    <span style={{
                                        padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700,
                                        background: ledger.is_fully_paid
                                            ? 'rgba(16,185,129,0.14)'
                                            : (ledger.next_installment?.status === 'pending_verification' ? 'rgba(245,158,11,0.15)' : 'rgba(234,88,12,0.14)'),
                                        color: ledger.is_fully_paid
                                            ? '#059669'
                                            : (ledger.next_installment?.status === 'pending_verification' ? '#b45309' : '#ea580c'),
                                    }}>
                                        {ledger.is_fully_paid
                                            ? 'Paid in Full'
                                            : (ledger.next_installment?.status === 'pending_verification'
                                                ? 'Pending Verification'
                                                : `${formatMoney(ledger.remaining_balance, currency)} Due`)}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                                    {(ledger.tranches || []).map((tr) => {
                                        const isPaid = tr.status === 'paid';
                                        const isPending = tr.status === 'pending_verification';
                                        return (
                                            <span key={tr.number} style={{
                                                fontSize: '0.71rem', padding: '0.22rem 0.5rem', borderRadius: '6px',
                                                background: isPaid ? 'rgba(16,185,129,0.1)' : (isPending ? 'rgba(245,158,11,0.12)' : 'var(--bg-card)'),
                                                border: `1px solid ${isPaid ? 'rgba(16,185,129,0.35)' : (isPending ? 'rgba(245,158,11,0.4)' : 'var(--border-color)')}`,
                                                color: isPaid ? '#059669' : (isPending ? '#b45309' : 'var(--text-primary)'), fontWeight: 700,
                                            }}>
                                                #{tr.number}: {formatMoney(tr.amount, currency)} • {isPaid ? 'Paid' : (isPending ? 'Pending Verification' : `Due ${tr.due_date}`)}
                                            </span>
                                        );
                                    })}
                                </div>
                                {!ledger.is_fully_paid && (
                                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                        {ledger.next_installment?.status === 'pending_verification' ? (
                                            <span style={{
                                                padding: '0.36rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700,
                                                background: 'rgba(245,158,11,0.14)', color: '#b45309',
                                            }}>
                                                Installment #{ledger.next_installment.number} Awaiting Admin Approval
                                            </span>
                                        ) : (
                                            <Link href={`/student/courses/${ledger.course_route_key}/checkout`} className="btn btn-primary btn-small">
                                                {ledger.next_installment
                                                    ? `Pay Installment #${ledger.next_installment.number} (${formatMoney(ledger.next_installment.amount_due, currency)})`
                                                    : `Pay Balance (${formatMoney(ledger.remaining_balance, currency)})`}
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Filter & Browse Link */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {[
                        ['all', 'All Transactions'],
                        ['paid', 'Paid'],
                        ['pending_verification', 'Pending Verification'],
                        ['rejected', 'Rejected / Failed'],
                    ].map(([val, label]) => (
                        <button
                            key={val}
                            type="button"
                            onClick={() => setStatusFilter(val)}
                            style={{
                                padding: '0.42rem 0.9rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                                border: '1px solid var(--border-color)',
                                background: statusFilter === val ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                color: statusFilter === val ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                            }}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <Link href="/student/courses" className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <BookOpen size={14} /> Browse Courses
                </Link>
            </div>

            {/* Payment Ledger */}
            {visiblePayments.length === 0 ? (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <CreditCard size={34} style={{ opacity: 0.45, marginBottom: '0.6rem' }} />
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>No Payment Records Found</div>
                    <p style={{ margin: '0 auto 1rem', maxWidth: '420px', fontSize: '0.88rem' }}>
                        Your Razorpay online payments and offline manual transfer records will appear here with printable receipts.
                    </p>
                </div>
            ) : (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto', width: '100%' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Receipt &amp; Date</th>
                                    <th>Course</th>
                                    <th>Method / Reference</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visiblePayments.map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '0.84rem' }}>{p.receipt_number}</div>
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                                {new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                                            {p.course?.title || 'Course'}
                                        </td>
                                        <td>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
                                                {p.payment_method_label || p.gateway}
                                            </div>
                                            {p.payment_plan === 'installment' && p.installment_number && (
                                                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#2563eb' }}>
                                                    Installment {p.installment_number}{p.total_installments ? ` of ${p.total_installments}` : ''}
                                                </div>
                                            )}
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                                                {p.gateway_payment_id || p.offline_reference || p.gateway_order_id || '—'}
                                            </div>
                                            {p.admin_notes && (
                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.18rem' }}>
                                                    Note: {p.admin_notes}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                                            {formatMoney(p.amount, p.currency)}
                                        </td>
                                        <td><StatusPill status={p.status} /></td>
                                        <td>
                                            <div className="table-actions">
                                                {p.invoice?.route_key ? (
                                                    <a href={`/student/invoices/${p.invoice.route_key}?print=1`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-small">
                                                        <Printer size={12} /> Print Invoice
                                                    </a>
                                                ) : (
                                                    <button type="button" onClick={() => setReceiptModal(p)} className="btn btn-secondary btn-small">
                                                        <Receipt size={12} /> Receipt
                                                    </button>
                                                )}
                                                {p.has_proof && (
                                                    <a href={`/student/payments/${p.route_key}/proof`} className="btn btn-secondary btn-small">
                                                        <Download size={12} /> Proof
                                                    </a>
                                                )}
                                                {p.status === 'paid' && p.course_id && (
                                                    <Link href={`/student/courses/${p.course_route_key || p.course?.route_key}`} className="btn btn-primary btn-small">
                                                        Open Course
                                                    </Link>
                                                )}
                                                {(p.status === 'rejected' || p.status === 'failed') && p.course_id && (
                                                    <Link href={`/student/courses/${p.course_route_key || p.course?.route_key}/checkout`} className="btn btn-primary btn-small">
                                                        Retry Payment
                                                    </Link>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Official Invoices & Receipts */}
            {invoices.length > 0 && (
                <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        Invoices &amp; Payment Receipts
                    </h3>
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Course</th>
                                    <th>Amount</th>
                                    <th>Remaining Balance</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((inv) => (
                                    <tr key={inv.route_key}>
                                        <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{inv.invoice_number}</td>
                                        <td>{inv.course_title}</td>
                                        <td style={{ fontWeight: 700 }}>{formatMoney(inv.amount, inv.currency)}</td>
                                        <td>{formatMoney(inv.remaining_balance, inv.currency)}</td>
                                        <td><StatusPill status={inv.status} /></td>
                                        <td>
                                            <div className="table-actions">
                                                <a href={`/student/invoices/${inv.route_key}`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-small">
                                                    <Printer size={12} /> View / Print
                                                </a>
                                                <a href={`/student/invoices/${inv.route_key}/download`} className="btn btn-primary btn-small">
                                                    <Download size={12} /> Download
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Printable Receipt Modal */}
            {receiptModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div className="card" style={{ maxWidth: '520px', width: '100%', padding: '1.6rem' }}>
                        <div className="c2w-no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <strong style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>Payment Receipt</strong>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                                <button type="button" onClick={() => printIsolatedReceipt(receiptModal)} className="btn btn-primary btn-small">
                                    <Printer size={13} /> Print Receipt
                                </button>
                                <button type="button" onClick={() => setReceiptModal(null)} className="btn btn-secondary btn-small">
                                    <X size={14} />
                                </button>
                            </div>
                        </div>

                        <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', background: 'var(--bg-secondary)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                                <div>
                                    <div style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{siteName}</div>
                                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{receiptModal.receipt_number}</div>
                                </div>
                                <StatusPill status={receiptModal.status} />
                            </div>
                            <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.84rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Course</span><strong>{receiptModal.course?.title}</strong></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Gateway</span><strong>{receiptModal.payment_method_label || receiptModal.gateway}</strong></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Reference</span><code style={{ fontFamily: 'monospace' }}>{receiptModal.gateway_payment_id || receiptModal.offline_reference || receiptModal.gateway_order_id || '—'}</code></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Date</span><strong>{new Date(receiptModal.created_at).toLocaleString()}</strong></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.6rem', borderTop: '1px solid var(--border-color)', fontSize: '1.05rem' }}>
                                    <strong>Amount</strong>
                                    <strong style={{ color: 'var(--accent-gold)' }}>{formatMoney(receiptModal.amount, receiptModal.currency)}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </StudentLayout>
    );
}
