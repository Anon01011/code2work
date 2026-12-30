import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import { formatMoney } from '@/lib/currency';
import {
    CheckCircle2, Clock, CreditCard, Download, Eye, Landmark, Mail,
    Plus, Search, Settings as SettingsIcon, ShieldCheck, X, XCircle
} from 'lucide-react';

function StatusBadge({ status }) {
    const map = {
        paid: { label: 'Paid & Verified', bg: 'rgba(16,185,129,0.14)', color: '#059669' },
        pending_verification: { label: 'Pending Verification', bg: 'rgba(245,158,11,0.15)', color: '#d97706' },
        rejected: { label: 'Rejected', bg: 'rgba(239,68,68,0.14)', color: '#dc2626' },
        failed: { label: 'Failed', bg: 'rgba(239,68,68,0.14)', color: '#dc2626' },
        created: { label: 'Initiated', bg: 'rgba(100,116,139,0.14)', color: '#64748b' },
    };
    const s = map[status] || { label: status, bg: 'rgba(100,116,139,0.14)', color: '#64748b' };
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.28rem',
            padding: '0.22rem 0.6rem', borderRadius: '999px',
            fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap',
            background: s.bg, color: s.color,
        }}>
            {s.label}
        </span>
    );
}

export default function Payments({
    payments = [],
    students = [],
    courses = [],
    currency = 'INR',
    gatewayStatus = {},
    stats = {},
    filters = {},
}) {
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const [gatewayFilter, setGatewayFilter] = useState(filters?.gateway || 'all');
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [refundTarget, setRefundTarget] = useState(null);
    const [refundAmount, setRefundAmount] = useState('');
    const [refundReason, setRefundReason] = useState('');
    const [manualOpen, setManualOpen] = useState(false);
    const { askConfirm, confirmModal } = useConfirmDialog();

    const manualForm = useForm({
        user_id: students[0]?.id ? String(students[0].id) : '',
        course_id: courses[0]?.id ? String(courses[0].id) : '',
        payment_plan: 'full',
        installment_number: 1,
        total_installments: 2,
        amount: '',
        payment_method_label: 'Offline Bank Transfer / NEFT',
        offline_reference: '',
        admin_notes: '',
    });

    const applyFilters = (nextStatus = statusFilter, nextGateway = gatewayFilter) => {
        router.get('/admin/lms/payments', {
            search: search.trim(),
            status: nextStatus,
            gateway: nextGateway,
        }, { preserveState: true, replace: true });
    };

    const handleApprove = (payment) => {
        askConfirm({
            title: 'Approve Payment & Enroll Student',
            message: `Approve payment ${payment.receipt_number} (${formatMoney(payment.amount, payment.currency)}) and enroll ${payment.user?.name || 'this student'} into ${payment.course?.title || 'this course'}?`,
            confirmLabel: 'Approve & Enroll',
            tone: 'success',
            onConfirm: () => router.patch(`/admin/lms/payments/${payment.route_key}/approve`, {}, { preserveScroll: true }),
        });
    };

    const handleRejectSubmit = (e) => {
        e.preventDefault();
        if (!rejectTarget || !rejectReason.trim()) return;
        router.patch(`/admin/lms/payments/${rejectTarget.route_key}/reject`, {
            admin_notes: rejectReason.trim(),
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setRejectTarget(null);
                setRejectReason('');
            },
        });
    };

    const handleManualSubmit = (e) => {
        e.preventDefault();
        manualForm.post('/admin/lms/payments/manual', {
            preserveScroll: true,
            onSuccess: () => {
                setManualOpen(false);
                manualForm.reset('amount', 'offline_reference', 'admin_notes');
            },
        });
    };

    const { settings } = usePage().props;
    const pendingOffline = payments.filter(p => p.status === 'pending_verification');

    return (
        <AdminLayout>
            <Head title={pageTitle('Payments & Verification — Admin', settings)} />

            <AdminBackButton
                href="/admin"
                label="Back to Dashboard"
                isDirty={Boolean((manualOpen && manualForm.isDirty) || (rejectTarget && rejectReason.trim() !== ''))}
            />

            <div className="admin-title-row">
                <div>
                    <h2 style={{ margin: 0 }}>Payments &amp; Enrollment Ledger</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
                        Verify Razorpay transactions, approve or reject Offline Bank/UPI submissions, and record manual fee payments.
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <Link href="/admin/lms/installments" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Clock size={14} /> Due &amp; Upcoming Installments
                    </Link>
                    <Link href="/admin/reports" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Eye size={14} /> Revenue Reports
                    </Link>
                    <Link href="/admin/settings" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <SettingsIcon size={14} /> Gateway Settings
                    </Link>
                    <button
                        type="button"
                        onClick={() => setManualOpen(true)}
                        className="btn btn-primary btn-small"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                        <Plus size={14} /> Record Offline Payment
                    </button>
                </div>
            </div>

            {/* Gateway Status Strip */}
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.38rem 0.8rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700,
                    background: gatewayStatus.razorpay_enabled ? 'rgba(16,185,129,0.12)' : 'rgba(100,116,139,0.12)',
                    color: gatewayStatus.razorpay_enabled ? '#059669' : 'var(--text-secondary)',
                    border: '1px solid var(--border-color)',
                }}>
                    <CreditCard size={13} />
                    Razorpay Online: {gatewayStatus.razorpay_enabled
                        ? `ACTIVE (${String(gatewayStatus.razorpay_mode || 'test').toUpperCase()})`
                        : (gatewayStatus.razorpay_toggle_enabled && !gatewayStatus.razorpay_configured
                            ? 'API Keys Missing (Configure in Settings)'
                            : 'Disabled')}
                </span>
                <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.38rem 0.8rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700,
                    background: gatewayStatus.offline_payment_enabled ? 'rgba(16,185,129,0.12)' : 'rgba(100,116,139,0.12)',
                    color: gatewayStatus.offline_payment_enabled ? '#059669' : 'var(--text-secondary)',
                    border: '1px solid var(--border-color)',
                }}>
                    <Landmark size={13} />
                    Offline Verification: {gatewayStatus.offline_payment_enabled ? 'ENABLED' : 'Disabled'}
                </span>
            </div>

            {/* KPI Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 195px), 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Verified Revenue</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', marginTop: '0.25rem' }}>{formatMoney(stats.totalRevenue, currency)}</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Pending Verification</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#d97706', marginTop: '0.25rem' }}>{stats.pendingVerificationCount ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Razorpay Verified</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.25rem' }}>{stats.razorpayCount ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Paid Orders</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{stats.paidCount ?? 0}</div>
                </div>
            </div>

            {/* Priority Verification Queue */}
            {pendingOffline.length > 0 && statusFilter !== 'paid' && (
                <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid rgba(245,158,11,0.4)' }}>
                    <div style={{ fontWeight: 800, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.8rem', color: '#d97706' }}>
                        <Clock size={17} /> Offline Payments Awaiting Verification ({pendingOffline.length})
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))', gap: '0.85rem' }}>
                        {pendingOffline.map(p => (
                            <div key={p.id} style={{ padding: '0.95rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                    <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>{p.user?.name}</strong>
                                    <strong style={{ color: 'var(--accent-gold)', fontSize: '0.95rem' }}>{formatMoney(p.amount, p.currency)}</strong>
                                </div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                    Course: <strong style={{ color: 'var(--text-primary)' }}>{p.course?.title}</strong>
                                </div>
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                                    Ref / UTR: <code style={{ color: 'var(--text-primary)' }}>{p.offline_reference || 'N/A'}</code> • {p.receipt_number}
                                </div>
                                {p.offline_notes && (
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{p.offline_notes}"</div>
                                )}
                                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                                    {p.has_proof && (
                                        <a href={`/admin/lms/payments/${p.route_key}/proof`} className="btn btn-secondary btn-small">
                                            <Download size={12} /> Proof
                                        </a>
                                    )}
                                    <button type="button" onClick={() => handleApprove(p)} className="btn btn-primary btn-small">
                                        <CheckCircle2 size={12} /> Verify &amp; Enroll
                                    </button>
                                    <button type="button" onClick={() => { setRejectTarget(p); setRejectReason(''); }} className="btn btn-danger btn-small">
                                        <XCircle size={12} /> Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Search & Filters */}
            <form
                onSubmit={(e) => { e.preventDefault(); applyFilters(); }}
                style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}
            >
                <div style={{ position: 'relative', flex: '1 1 240px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        className="form-control"
                        style={{ paddingLeft: '2.2rem' }}
                        placeholder="Search student, course, receipt #, UTR, or Razorpay ID..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: '170px' }}
                    value={statusFilter}
                    onChange={e => { setStatusFilter(e.target.value); applyFilters(e.target.value, gatewayFilter); }}
                >
                    <option value="all">All Statuses</option>
                    <option value="pending_verification">Pending Verification</option>
                    <option value="paid">Paid &amp; Verified</option>
                    <option value="rejected">Rejected</option>
                    <option value="failed">Failed</option>
                </select>
                <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: '160px' }}
                    value={gatewayFilter}
                    onChange={e => { setGatewayFilter(e.target.value); applyFilters(statusFilter, e.target.value); }}
                >
                    <option value="all">All Gateways</option>
                    <option value="razorpay">Razorpay Online</option>
                    <option value="offline">Offline / Bank Transfer</option>
                    <option value="admin_manual">Admin Manual</option>
                </select>
                <button type="submit" className="btn btn-primary btn-small">Filter</button>
            </form>

            {/* Full Transactions Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Receipt &amp; Date</th>
                                <th>Student</th>
                                <th>Course</th>
                                <th>Gateway &amp; Reference</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                        No payment transactions match the selected filters.
                                    </td>
                                </tr>
                            ) : payments.map(p => (
                                <tr key={p.id}>
                                    <td>
                                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.84rem', fontFamily: 'monospace' }}>{p.receipt_number}</div>
                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                            {new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </td>
                                    <td>
                                        <Link href={`/admin/lms/students/${p.user_route_key || p.user?.route_key}`} style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}>
                                            {p.user?.name || 'Student'}
                                        </Link>
                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{p.user?.email}</div>
                                    </td>
                                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.course?.title || 'Course'}</td>
                                    <td>
                                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>
                                            {p.gateway === 'razorpay' ? 'Razorpay' : p.gateway === 'offline' ? 'Offline Transfer' : 'Admin Manual'}
                                        </div>
                                        <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                                            {p.gateway_payment_id || p.offline_reference || p.gateway_order_id || '—'}
                                        </div>
                                        {p.admin_notes && (
                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{p.admin_notes}</div>
                                        )}
                                    </td>
                                    <td style={{ fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                                        <div>{formatMoney(p.amount, p.currency)}</div>
                                        {p.payment_plan === 'installment' && p.installment_number && (
                                            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#2563eb' }}>
                                                Inst #{p.installment_number}{p.total_installments ? `/${p.total_installments}` : ''}
                                            </div>
                                        )}
                                    </td>
                                    <td><StatusBadge status={p.status} /></td>
                                    <td>
                                        <div className="table-actions">
                                            {p.has_proof && (
                                                <a href={`/admin/lms/payments/${p.route_key}/proof`} className="btn btn-secondary btn-small">
                                                    <Download size={12} /> Proof
                                                </a>
                                            )}
                                            {p.status === 'pending_verification' && (
                                                <>
                                                    <button type="button" onClick={() => handleApprove(p)} className="btn btn-primary btn-small">
                                                        <ShieldCheck size={12} /> Approve
                                                    </button>
                                                    <button type="button" onClick={() => { setRejectTarget(p); setRejectReason(''); }} className="btn btn-danger btn-small">
                                                        <XCircle size={12} /> Reject
                                                    </button>
                                                </>
                                            )}
                                            {p.status === 'paid' && (
                                                <>
                                                    {p.invoice?.route_key && (
                                                        <a href={`/admin/lms/invoices/${p.invoice.route_key}`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-small" title="View / Print Invoice">
                                                            <Eye size={12} /> View Inv
                                                        </a>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/admin/lms/payments/${p.route_key}/send-invoice`, {}, { preserveScroll: true })}
                                                        className="btn btn-secondary btn-small"
                                                        title="Email Paid Invoice to Student"
                                                    >
                                                        <Mail size={12} /> Email Inv
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => { setRefundTarget(p); setRefundAmount(String(p.amount)); setRefundReason(''); }}
                                                        className="btn btn-danger btn-small"
                                                        title="Issue Refund & Credit Note"
                                                    >
                                                        Refund
                                                    </button>
                                                </>
                                            )}
                                            <Link href={`/admin/lms/students/${p.user_route_key || p.user?.route_key}`} className="btn btn-secondary btn-small">
                                                <Eye size={12} /> Student
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Refund Modal */}
            {refundTarget && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.post(`/admin/lms/payments/${refundTarget.route_key}/refund`, {
                                refund_amount: refundAmount,
                                reason: refundReason,
                            }, {
                                preserveScroll: true,
                                onSuccess: () => setRefundTarget(null),
                            });
                        }}
                        className="card"
                        style={{ maxWidth: '460px', width: '100%', padding: '1.35rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <h3 style={{ margin: 0, fontWeight: 800 }}>Issue Refund &amp; Credit Note</h3>
                            <button type="button" onClick={() => setRefundTarget(null)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 0 }}>
                            Receipt: <strong>{refundTarget.receipt_number}</strong> • Max Refundable: <strong>{formatMoney(refundTarget.amount, refundTarget.currency)}</strong>
                        </p>
                        <div className="form-group">
                            <label className="form-label">Refund Amount ({refundTarget.currency}) *</label>
                            <input type="number" step="0.01" min="0.01" max={refundTarget.amount} required className="form-control" value={refundAmount} onChange={e => setRefundAmount(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Refund Reason *</label>
                            <textarea required rows={3} className="form-control" value={refundReason} onChange={e => setRefundReason(e.target.value)} placeholder="e.g., Duplicate payment or student withdrawal." />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button type="button" onClick={() => setRefundTarget(null)} className="btn btn-secondary btn-small">Cancel</button>
                            <button type="submit" className="btn btn-danger btn-small">Confirm Refund</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Reject Reason Modal */}
            {rejectTarget && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <form onSubmit={handleRejectSubmit} className="card" style={{ maxWidth: '460px', width: '100%', padding: '1.35rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <h3 style={{ margin: 0, fontWeight: 800 }}>Reject Offline Payment</h3>
                            <button type="button" onClick={() => setRejectTarget(null)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 0 }}>
                            Receipt: <strong>{rejectTarget.receipt_number}</strong> • {rejectTarget.user?.name} ({formatMoney(rejectTarget.amount, rejectTarget.currency)})
                        </p>
                        <div className="form-group">
                            <label className="form-label">Rejection Reason (shown to student) *</label>
                            <textarea
                                required
                                rows={3}
                                className="form-control"
                                value={rejectReason}
                                onChange={e => setRejectReason(e.target.value)}
                                placeholder="e.g., UTR reference did not match bank statement or amount mismatch."
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button type="button" onClick={() => setRejectTarget(null)} className="btn btn-secondary btn-small">Cancel</button>
                            <button type="submit" className="btn btn-danger btn-small">Confirm Reject</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Record Manual Payment Modal */}
            {manualOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <form onSubmit={handleManualSubmit} className="card" style={{ maxWidth: '520px', width: '100%', padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, fontWeight: 800 }}>Record Manual Payment &amp; Enroll Student</h3>
                            <button type="button" onClick={() => setManualOpen(false)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Student *</label>
                            <select className="form-control" value={manualForm.data.user_id} onChange={e => manualForm.setData('user_id', e.target.value)} required>
                                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Course *</label>
                            <select className="form-control" value={manualForm.data.course_id} onChange={e => manualForm.setData('course_id', e.target.value)} required>
                                {courses.map(c => (
                                    <option key={c.id} value={c.id}>
                                        {c.title} ({c.is_free || Number(c.effective_price) <= 0 ? 'Free' : formatMoney(c.effective_price, currency)})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
                            <div className="form-group">
                                <label className="form-label">Plan Type</label>
                                <select className="form-control" value={manualForm.data.payment_plan} onChange={e => manualForm.setData('payment_plan', e.target.value)}>
                                    <option value="full">Full Payment</option>
                                    <option value="installment">Installment</option>
                                </select>
                            </div>
                            {manualForm.data.payment_plan === 'installment' && (
                                <>
                                    <div className="form-group">
                                        <label className="form-label">Inst #</label>
                                        <input type="number" min="1" max="12" className="form-control" value={manualForm.data.installment_number} onChange={e => manualForm.setData('installment_number', parseInt(e.target.value || '1', 10))} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Total Inst</label>
                                        <input type="number" min="2" max="12" className="form-control" value={manualForm.data.total_installments} onChange={e => manualForm.setData('total_installments', parseInt(e.target.value || '2', 10))} />
                                    </div>
                                </>
                            )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div className="form-group">
                                <label className="form-label">Amount ({currency})</label>
                                <input type="number" step="0.01" min="0" className="form-control" value={manualForm.data.amount} onChange={e => manualForm.setData('amount', e.target.value)} placeholder="Auto course fee" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Method *</label>
                                <input type="text" required className="form-control" value={manualForm.data.payment_method_label} onChange={e => manualForm.setData('payment_method_label', e.target.value)} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Transaction Reference / Receipt # *</label>
                            <input type="text" required className="form-control" value={manualForm.data.offline_reference} onChange={e => manualForm.setData('offline_reference', e.target.value)} placeholder="e.g., UTR83920193 / CASH-042" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Admin Verification Notes</label>
                            <textarea rows={2} className="form-control" value={manualForm.data.admin_notes} onChange={e => manualForm.setData('admin_notes', e.target.value)} placeholder="Verified against bank settlement." />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button type="button" onClick={() => setManualOpen(false)} className="btn btn-secondary btn-small">Cancel</button>
                            <button type="submit" disabled={manualForm.processing} className="btn btn-primary btn-small">
                                {manualForm.processing ? 'Saving...' : 'Verify Payment & Enroll'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
