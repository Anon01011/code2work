import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { pageTitle } from '@/lib/branding';
import { formatMoney } from '@/lib/currency';
import {
    AlertTriangle, BarChart3, CalendarClock, CheckCircle2, Clock,
    Download, Eye, Landmark, Lock, Mail, Search, ShieldCheck, Unlock, X
} from 'lucide-react';

function DueStatusBadge({ row }) {
    const map = {
        overdue_past_grace: {
            label: `Overdue (${row.days_overdue}d • Past Grace)`,
            bg: 'rgba(220, 38, 38, 0.14)',
            color: '#dc2626',
        },
        overdue_in_grace: {
            label: `Overdue (${row.days_overdue}d • In Grace)`,
            bg: 'rgba(234, 88, 12, 0.15)',
            color: '#ea580c',
        },
        due_today: {
            label: 'Due Today',
            bg: 'rgba(245, 158, 11, 0.16)',
            color: '#d97706',
        },
        upcoming_7d: {
            label: `Due in ${row.days_until_due}d`,
            bg: 'rgba(37, 99, 235, 0.14)',
            color: '#2563eb',
        },
        upcoming_30d: {
            label: `Upcoming (${row.days_until_due}d)`,
            bg: 'rgba(13, 148, 136, 0.14)',
            color: '#0d9488',
        },
        pending_verification: {
            label: 'Offline Pending Verify',
            bg: 'rgba(245, 158, 11, 0.15)',
            color: '#d97706',
        },
        scheduled: {
            label: row.days_until_due !== null ? `Scheduled (${row.days_until_due}d)` : 'Scheduled',
            bg: 'rgba(100, 116, 139, 0.14)',
            color: '#475569',
        },
        completed: {
            label: 'Paid in Full',
            bg: 'rgba(16, 185, 129, 0.14)',
            color: '#059669',
        },
    };
    const meta = map[row.due_status] || map.scheduled;
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.28rem',
            padding: '0.22rem 0.62rem', borderRadius: '999px',
            fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap',
            background: meta.bg, color: meta.color,
        }}>
            {meta.label}
        </span>
    );
}

export default function Installments({
    rows = [],
    stats = {},
    courses = [],
    currency = 'INR',
    reminderLogs = [],
    reminderStats = {},
    filters = {},
}) {
    const { settings } = usePage().props;
    const [activeView, setActiveView] = useState(filters?.reminder_status && filters.reminder_status !== 'all' ? 'reminders' : 'plans');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const [courseFilter, setCourseFilter] = useState(filters?.course_id || '');
    const [search, setSearch] = useState(filters?.search || '');
    const [inspectRow, setInspectRow] = useState(null);
    const [reminderTarget, setReminderTarget] = useState(null);
    const [reminderNote, setReminderNote] = useState('');
    const [sendingReminder, setSendingReminder] = useState(false);
    const [collectTarget, setCollectTarget] = useState(null);

    const collectForm = useForm({
        user_id: '',
        course_id: '',
        payment_plan: 'installment',
        installment_number: 1,
        total_installments: 2,
        amount: '',
        payment_method_label: 'Offline Bank Transfer / UPI',
        offline_reference: '',
        admin_notes: '',
    });

    const applyFilters = (overrides = {}) => {
        router.get('/admin/lms/installments', {
            status: overrides.status ?? statusFilter,
            course_id: overrides.course_id ?? courseFilter,
            search: (overrides.search ?? search).trim(),
        }, { preserveState: true, replace: true });
    };

    const openCollectModal = (row) => {
        setCollectTarget(row);
        collectForm.clearErrors();
        collectForm.setData({
            user_id: String(row.student_id),
            course_id: String(row.course_id),
            payment_plan: 'installment',
            installment_number: row.next_installment_number || (row.paid_installments_count + 1),
            total_installments: row.total_installments_count || 2,
            amount: String(row.next_amount_due || row.remaining_balance || ''),
            payment_method_label: 'Offline Bank Transfer / UPI',
            offline_reference: '',
            admin_notes: `Installment #${row.next_installment_number || (row.paid_installments_count + 1)} collected`,
        });
    };

    const handleCollectSubmit = (e) => {
        e.preventDefault();
        collectForm.post('/admin/lms/payments/manual', {
            preserveScroll: true,
            onSuccess: () => {
                setCollectTarget(null);
                collectForm.reset('offline_reference', 'admin_notes');
            },
        });
    };

    const handleSendReminder = (e) => {
        e.preventDefault();
        if (!reminderTarget) return;
        setSendingReminder(true);
        router.post('/admin/lms/installments/remind', {
            student_id: reminderTarget.student_route_key,
            course_id: reminderTarget.course_route_key,
            custom_note: reminderNote.trim() || null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setReminderTarget(null);
                setReminderNote('');
            },
            onFinish: () => setSendingReminder(false),
        });
    };

    const statusTabs = [
        { key: 'all', label: `All Plans (${(stats.activePlansCount || 0) + (stats.completedPlansCount || 0)})` },
        { key: 'overdue', label: `Overdue (${stats.overdueCount || 0})` },
        { key: 'due_today', label: `Due Today (${stats.dueTodayCount || 0})` },
        { key: 'upcoming_7d', label: `Next 7 Days (${stats.upcoming7dCount || 0})` },
        { key: 'upcoming_30d', label: `Next 30 Days (${stats.upcoming30dCount || 0})` },
        { key: 'pending_verification', label: 'Pending Verification' },
        { key: 'completed', label: `Settled (${stats.completedPlansCount || 0})` },
    ];

    return (
        <AdminLayout>
            <Head title={pageTitle('Installments Due & Receivables — Admin', settings)} />

            <AdminBackButton href="/admin/lms/payments" label="Back to Payments Ledger" />

            <div className="admin-title-row">
                <div>
                    <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <CalendarClock size={22} style={{ color: 'var(--accent-gold)' }} />
                        Installments Due, Upcoming &amp; Receivables
                    </h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
                        Track overdue tuition tranches, upcoming due dates, partial-payment balances, and send direct reminder emails.
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <a
                        href={`/admin/reports/export?dataset=installments${courseFilter ? `&course_id=${encodeURIComponent(courseFilter)}` : ''}`}
                        className="btn btn-secondary btn-small"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                        <Download size={14} /> Export Installments CSV
                    </a>
                    <Link
                        href="/admin/reports"
                        className="btn btn-primary btn-small"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                        <BarChart3 size={14} /> Full Reports Center
                    </Link>
                </div>
            </div>

            {/* Executive KPI Row */}
            <div className="c2w-dash-kpi-grid" style={{ marginBottom: '1.35rem' }}>
                <div className="card" style={{ padding: '1.1rem', borderLeft: (stats.overdueCount || 0) > 0 ? '4px solid #dc2626' : undefined }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Overdue Installments</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 800, color: (stats.overdueCount || 0) > 0 ? '#dc2626' : 'var(--text-primary)', marginTop: '0.2rem' }}>
                        {formatMoney(stats.overdueAmount || 0, currency)}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                        {stats.overdueCount || 0} student plans ({stats.overduePastGraceCount || 0} past grace)
                    </div>
                </div>

                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Due Next 7 Days</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#d97706', marginTop: '0.2rem' }}>
                        {formatMoney(stats.upcoming7dAmount || 0, currency)}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                        {stats.upcoming7dCount || 0} tranches ({stats.dueTodayCount || 0} due today)
                    </div>
                </div>

                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Upcoming Next 30 Days</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#2563eb', marginTop: '0.2rem' }}>
                        {formatMoney(stats.upcoming30dAmount || 0, currency)}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                        {stats.upcoming30dCount || 0} scheduled collections
                    </div>
                </div>

                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Receivable Balance</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.2rem' }}>
                        {formatMoney(stats.totalReceivableBalance || 0, currency)}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                        {formatMoney(stats.totalCollectedInstallment || 0, currency)} already collected
                    </div>
                </div>
            </div>

            {/* View Switcher: Receivables vs Reminder Logs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <button
                    type="button"
                    onClick={() => setActiveView('plans')}
                    className={`btn btn-small ${activeView === 'plans' ? 'btn-primary' : 'btn-secondary'}`}
                >
                    Installment Receivables ({rows.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveView('reminders')}
                    className={`btn btn-small ${activeView === 'reminders' ? 'btn-primary' : 'btn-secondary'}`}
                >
                    Reminder Delivery Logs ({reminderStats?.sent || 0} Sent • {reminderStats?.failed || 0} Failed)
                </button>
            </div>

            {activeView === 'reminders' && (
                <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '1.5rem' }}>
                    <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
                        <div>
                            <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>Automated &amp; Manual Reminder History</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                Queued: {reminderStats?.queued || 0} • Sent: {reminderStats?.sent || 0} • Failed: {reminderStats?.failed || 0} • Skipped: {reminderStats?.skipped || 0}
                            </div>
                        </div>
                        <Link href="/admin/settings" className="btn btn-secondary btn-small">Configure Reminder Schedule</Link>
                    </div>
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Student &amp; Recipient</th>
                                    <th>Course &amp; Installment</th>
                                    <th>Type &amp; Source</th>
                                    <th>Status</th>
                                    <th>Attempts / Timing</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reminderLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                            No reminder logs recorded yet.
                                        </td>
                                    </tr>
                                ) : reminderLogs.map((log) => (
                                    <tr key={log.id}>
                                        <td>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{log.student_name}</div>
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{log.recipient_email}</div>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{log.course_title}</div>
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                                Installment #{log.installment_number || 1} {log.invoice_number ? `• ${log.invoice_number}` : ''}
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'capitalize' }}>
                                                {String(log.reminder_type || '').replaceAll('_', ' ')}
                                            </div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                {log.trigger_source === 'manual' ? `Manual (${log.triggered_by || 'Admin'})` : 'Automatic Scheduler'}
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{
                                                padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                                                background: log.status === 'sent' ? 'rgba(16,185,129,0.14)' : log.status === 'failed' ? 'rgba(220,38,38,0.14)' : 'rgba(245,158,11,0.14)',
                                                color: log.status === 'sent' ? '#059669' : log.status === 'failed' ? '#dc2626' : '#d97706',
                                            }}>
                                                {log.status}
                                            </span>
                                            {log.failure_reason && (
                                                <div style={{ fontSize: '0.72rem', color: '#dc2626', marginTop: '0.25rem', maxWidth: '240px' }}>{log.failure_reason}</div>
                                            )}
                                        </td>
                                        <td style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                            <div>Attempts: {log.attempt_count}</div>
                                            <div>{log.sent_at ? new Date(log.sent_at).toLocaleString() : (log.scheduled_for || 'Queued')}</div>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                {log.invoice_route_key && (
                                                    <a href={`/admin/lms/invoices/${log.invoice_route_key}`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-small">
                                                        <Eye size={12} /> Invoice
                                                    </a>
                                                )}
                                                {log.status === 'failed' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/admin/lms/installments/reminders/${log.route_key}/retry`, {}, { preserveScroll: true })}
                                                        className="btn btn-primary btn-small"
                                                    >
                                                        <Mail size={12} /> Retry
                                                    </button>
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

            {activeView === 'plans' && (
            <>
            {/* Bucket Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.9rem' }}>
                {statusTabs.map((tab) => {
                    const active = statusFilter === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => {
                                setStatusFilter(tab.key);
                                applyFilters({ status: tab.key });
                            }}
                            style={{
                                padding: '0.38rem 0.78rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer',
                                border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-color)'}`,
                                background: active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                color: active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                            }}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Search & Course Filter */}
            <form
                onSubmit={(e) => { e.preventDefault(); applyFilters(); }}
                style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}
            >
                <div style={{ position: 'relative', flex: '1 1 260px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        className="form-control"
                        style={{ paddingLeft: '2.2rem' }}
                        placeholder="Search student name, email, phone, or course..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: '210px' }}
                    value={courseFilter}
                    onChange={e => {
                        setCourseFilter(e.target.value);
                        applyFilters({ course_id: e.target.value });
                    }}
                >
                    <option value="">All Courses</option>
                    {courses.map(c => (
                        <option key={c.id} value={String(c.id)}>{c.title}</option>
                    ))}
                </select>
                <button type="submit" className="btn btn-primary btn-small">Filter</button>
                {(statusFilter !== 'all' || courseFilter !== '' || search !== '') && (
                    <button
                        type="button"
                        onClick={() => {
                            setStatusFilter('all');
                            setCourseFilter('');
                            setSearch('');
                            applyFilters({ status: 'all', course_id: '', search: '' });
                        }}
                        className="btn btn-secondary btn-small"
                    >
                        Reset
                    </button>
                )}
            </form>

            {/* Receivables Ledger Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Course &amp; Access</th>
                                <th>Paid Progress</th>
                                <th>Next Due Tranche</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                        No installment plans match your active filter.
                                    </td>
                                </tr>
                            ) : rows.map((row) => {
                                const paidPct = row.total_fee > 0 ? Math.min(100, Math.round((row.paid_total / row.total_fee) * 100)) : 100;
                                return (
                                    <tr key={row.pair_key}>
                                        <td>
                                            <Link href={`/admin/lms/students/${row.student_route_key}`} style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}>
                                                {row.student_name}
                                            </Link>
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{row.student_email}</div>
                                            {row.student_phone && (
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{row.student_phone}</div>
                                            )}
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.course_title}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem', fontSize: '0.72rem' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>{row.course_duration}</span>
                                                <span style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontWeight: 700,
                                                    color: row.classroom_unlocked ? '#059669' : '#d97706',
                                                }}>
                                                    {row.classroom_unlocked ? <Unlock size={11} /> : <Lock size={11} />}
                                                    {row.classroom_unlocked ? 'Classroom Active' : 'Locked until Full Pay'}
                                                </span>
                                            </div>
                                        </td>
                                        <td style={{ minWidth: '175px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700 }}>
                                                <span>{formatMoney(row.paid_total, currency)} / {formatMoney(row.total_fee, currency)}</span>
                                                <span style={{ color: 'var(--accent-gold)' }}>{row.paid_installments_count}/{row.total_installments_count}</span>
                                            </div>
                                            <div style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden', marginTop: '0.32rem' }}>
                                                <div style={{ width: `${paidPct}%`, height: '100%', background: row.is_fully_paid ? '#10b981' : 'var(--accent-gold)' }} />
                                            </div>
                                            {!row.is_fully_paid && (
                                                <div style={{ fontSize: '0.71rem', color: '#ea580c', fontWeight: 700, marginTop: '0.22rem' }}>
                                                    Remaining: {formatMoney(row.remaining_balance, currency)}
                                                </div>
                                            )}
                                        </td>
                                        <td>
                                            {row.is_fully_paid ? (
                                                <span style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 700 }}>All Paid</span>
                                            ) : row.due_status === 'pending_verification' ? (
                                                <div>
                                                    <div style={{ fontWeight: 800, fontSize: '0.86rem', color: '#d97706' }}>
                                                        #{row.next_installment_number || 1} • {formatMoney(row.pending_total || row.next_amount_due, currency)}
                                                    </div>
                                                    <div style={{ fontSize: '0.73rem', color: '#b45309', fontWeight: 600 }}>
                                                        Offline Proof Pending Review
                                                    </div>
                                                </div>
                                            ) : (
                                                <div>
                                                    <div style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                                                        #{row.next_installment_number} • {formatMoney(row.next_amount_due, currency)}
                                                    </div>
                                                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                                                        Due: {row.next_due_date || '—'}
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td><DueStatusBadge row={row} /></td>
                                        <td>
                                            <div className="table-actions">
                                                <button type="button" onClick={() => setInspectRow(row)} className="btn btn-secondary btn-small">
                                                    <Eye size={12} /> Schedule
                                                </button>
                                                {!row.is_fully_paid && row.due_status === 'pending_verification' && (
                                                    <Link href="/admin/lms/payments?status=pending_verification" className="btn btn-primary btn-small" title="Review & Approve Pending Offline Payment">
                                                        <ShieldCheck size={12} /> Verify Payment
                                                    </Link>
                                                )}
                                                {!row.is_fully_paid && row.due_status !== 'pending_verification' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => { setReminderTarget(row); setReminderNote(''); }}
                                                            className="btn btn-secondary btn-small"
                                                            title="Email installment reminder to student"
                                                        >
                                                            <Mail size={12} /> Remind
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openCollectModal(row)}
                                                            className="btn btn-primary btn-small"
                                                            title="Record installment payment"
                                                        >
                                                            <Landmark size={12} /> Collect
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
            </>
            )}

            {/* Schedule Inspector Modal */}
            {inspectRow && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div className="card" style={{ maxWidth: '640px', width: '100%', maxHeight: '88vh', overflowY: 'auto', padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                            <div>
                                <h3 style={{ margin: 0, fontWeight: 800 }}>Installment Schedule &amp; Receipts</h3>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    {inspectRow.student_name} • {inspectRow.course_title}
                                </div>
                            </div>
                            <button type="button" onClick={() => setInspectRow(null)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', marginBottom: '1rem' }}>
                            <div style={{ padding: '0.7rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Total Fee</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>{formatMoney(inspectRow.total_fee, currency)}</div>
                            </div>
                            <div style={{ padding: '0.7rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Paid Total</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#059669' }}>{formatMoney(inspectRow.paid_total, currency)}</div>
                            </div>
                            <div style={{ padding: '0.7rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Balance Due</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ea580c' }}>{formatMoney(inspectRow.remaining_balance, currency)}</div>
                            </div>
                        </div>

                        <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
                            Scheduled Tranches ({inspectRow.total_installments_count})
                        </div>
                        <div style={{ display: 'grid', gap: '0.45rem', marginBottom: '1.1rem' }}>
                            {(inspectRow.tranches || []).map((tr) => (
                                <div key={tr.number} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.85rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontSize: '0.82rem' }}>
                                    <div>
                                        <strong>#{tr.number} {tr.label}</strong>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Due Date: {tr.due_date}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: 800 }}>{formatMoney(tr.amount, currency)}</div>
                                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: tr.status === 'paid' ? '#059669' : (tr.status === 'pending_verification' ? '#b45309' : '#d97706'), textTransform: 'uppercase' }}>
                                            {tr.status === 'paid'
                                                ? 'Paid'
                                                : (tr.status === 'pending_verification'
                                                    ? 'Pending Verification'
                                                    : (tr.amount_due > 0 ? `Due ${formatMoney(tr.amount_due, currency)}` : tr.status))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {Array.isArray(inspectRow.payments) && inspectRow.payments.length > 0 && (
                            <>
                                <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
                                    Linked Payment Attempts
                                </div>
                                <div style={{ display: 'grid', gap: '0.35rem' }}>
                                    {inspectRow.payments.map((p) => (
                                        <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', padding: '0.45rem 0.7rem', borderRadius: '7px', border: '1px solid var(--border-color)' }}>
                                            <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{p.receipt_number} ({p.gateway})</span>
                                            <span>{formatMoney(p.amount, p.currency)} • <strong>{p.status}</strong></span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Send Installment Reminder Email Modal */}
            {reminderTarget && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <form onSubmit={handleSendReminder} className="card" style={{ maxWidth: '470px', width: '100%', padding: '1.45rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <h3 style={{ margin: 0, fontWeight: 800 }}>Send Installment Reminder</h3>
                            <button type="button" onClick={() => setReminderTarget(null)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 0 }}>
                            Emailing <strong>{reminderTarget.student_name}</strong> ({reminderTarget.student_email}) for <strong>{reminderTarget.course_title}</strong> — Installment #{reminderTarget.next_installment_number}: <strong>{formatMoney(reminderTarget.next_amount_due, currency)}</strong> (Due {reminderTarget.next_due_date}).
                        </p>
                        <div className="form-group">
                            <label className="form-label">Optional Personal Advisor Note</label>
                            <textarea
                                rows={3}
                                className="form-control"
                                value={reminderNote}
                                onChange={e => setReminderNote(e.target.value)}
                                placeholder="e.g., Please complete this tranche before Friday to keep uninterrupted classroom access."
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button type="button" onClick={() => setReminderTarget(null)} className="btn btn-secondary btn-small">Cancel</button>
                            <button type="submit" disabled={sendingReminder} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                <Mail size={13} /> {sendingReminder ? 'Sending...' : 'Send Reminder Email'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Quick Collect Manual Installment Modal */}
            {collectTarget && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <form onSubmit={handleCollectSubmit} className="card" style={{ maxWidth: '500px', width: '100%', padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                            <h3 style={{ margin: 0, fontWeight: 800 }}>Record Installment Collection</h3>
                            <button type="button" onClick={() => setCollectTarget(null)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>
                        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: 0 }}>
                            {collectTarget.student_name} • {collectTarget.course_title} (Remaining Balance: {formatMoney(collectTarget.remaining_balance, currency)})
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
                            <div className="form-group">
                                <label className="form-label">Amount ({currency}) *</label>
                                <input type="number" step="0.01" min="1" required className="form-control" value={collectForm.data.amount} onChange={e => collectForm.setData('amount', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Inst #</label>
                                <input type="number" min="1" max="12" className="form-control" value={collectForm.data.installment_number} onChange={e => collectForm.setData('installment_number', parseInt(e.target.value || '1', 10))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Total Inst</label>
                                <input type="number" min="2" max="12" className="form-control" value={collectForm.data.total_installments} onChange={e => collectForm.setData('total_installments', parseInt(e.target.value || '2', 10))} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Payment Method *</label>
                            <input type="text" required className="form-control" value={collectForm.data.payment_method_label} onChange={e => collectForm.setData('payment_method_label', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Transaction Reference / UTR / Receipt # *</label>
                            <input type="text" required className="form-control" value={collectForm.data.offline_reference} onChange={e => collectForm.setData('offline_reference', e.target.value)} placeholder="e.g., UTR83920193 / CASH-INST2" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Admin Notes</label>
                            <textarea rows={2} className="form-control" value={collectForm.data.admin_notes} onChange={e => collectForm.setData('admin_notes', e.target.value)} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button type="button" onClick={() => setCollectTarget(null)} className="btn btn-secondary btn-small">Cancel</button>
                            <button type="submit" disabled={collectForm.processing} className="btn btn-primary btn-small">
                                <ShieldCheck size={13} /> {collectForm.processing ? 'Recording...' : 'Record Paid & Email Invoice'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
