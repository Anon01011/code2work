import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import {
    BookOpen, CheckCircle2, Clock, CreditCard, Download,
    Printer, Receipt, X, XCircle
} from 'lucide-react';

function formatMoney(amount, currency = 'INR') {
    const val = Number(amount || 0);
    try {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency || 'INR',
            maximumFractionDigits: val % 1 === 0 ? 0 : 2,
        }).format(val);
    } catch {
        return `${currency || 'INR'} ${val.toFixed(2)}`;
    }
}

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

export default function Payments({ payments = [], currency = 'INR', stats = {} }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const [statusFilter, setStatusFilter] = useState('all');
    const [receiptModal, setReceiptModal] = useState(null);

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
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Failed / Rejected</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#ef4444', marginTop: '0.2rem' }}>{stats.rejectedOrFailedCount ?? 0}</div>
                </div>
            </div>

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
                                                <button type="button" onClick={() => setReceiptModal(p)} className="btn btn-secondary btn-small">
                                                    <Receipt size={12} /> Receipt
                                                </button>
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

            {/* Printable Receipt Modal */}
            {receiptModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div className="card" style={{ maxWidth: '520px', width: '100%', padding: '1.6rem' }}>
                        <div className="c2w-no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <strong style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>Payment Receipt</strong>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                                <button type="button" onClick={() => window.print()} className="btn btn-primary btn-small">
                                    <Printer size={13} /> Print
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
