import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import {
    AlertTriangle, CheckCircle2, Clock, CreditCard, GraduationCap,
    Mail, MessageSquare, Phone, Search, ShoppingCart, Trash2, X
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

function StageBadge({ status }) {
    const map = {
        payment_abandoned: { label: 'Payment Abandoned', bg: 'rgba(239,68,68,0.14)', color: '#dc2626' },
        checkout_started: { label: 'Checkout Started', bg: 'rgba(245,158,11,0.15)', color: '#d97706' },
        in_cart: { label: 'Added to Cart', bg: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)' },
        converted: { label: 'Converted / Enrolled', bg: 'rgba(16,185,129,0.14)', color: '#059669' },
        removed: { label: 'Removed by Student', bg: 'rgba(100,116,139,0.14)', color: '#64748b' },
    };
    const meta = map[status] || { label: status, bg: 'rgba(100,116,139,0.14)', color: '#64748b' };
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.28rem',
            padding: '0.22rem 0.6rem', borderRadius: '999px',
            fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap',
            background: meta.bg, color: meta.color,
        }}>
            {meta.label}
        </span>
    );
}

function FollowUpBadge({ status }) {
    const map = {
        pending: { label: 'Needs Follow-Up', bg: 'rgba(245,158,11,0.15)', color: '#d97706' },
        contacted: { label: 'Contacted', bg: 'rgba(59,130,246,0.15)', color: '#2563eb' },
        recovered: { label: 'Recovered', bg: 'rgba(16,185,129,0.14)', color: '#059669' },
        closed: { label: 'Closed', bg: 'rgba(100,116,139,0.14)', color: '#64748b' },
    };
    const meta = map[status] || { label: status, bg: 'rgba(100,116,139,0.14)', color: '#64748b' };
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '0.2rem 0.55rem', borderRadius: '999px',
            fontSize: '0.7rem', fontWeight: 700, whiteSpace: 'nowrap',
            background: meta.bg, color: meta.color,
        }}>
            {meta.label}
        </span>
    );
}

export default function CartCheckouts({
    items = [],
    stats = {},
    filters = {},
}) {
    const { settings } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [stageFilter, setStageFilter] = useState(filters?.stage || 'incomplete');
    const [followUpFilter, setFollowUpFilter] = useState(filters?.follow_up || 'all');
    const [editingItem, setEditingItem] = useState(null);
    const [followUpStatus, setFollowUpStatus] = useState('contacted');
    const [adminNotes, setAdminNotes] = useState('');
    const [reminderItem, setReminderItem] = useState(null);
    const [reminderNote, setReminderNote] = useState('');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const applyFilters = (nextStage = stageFilter, nextFollowUp = followUpFilter) => {
        router.get('/admin/lms/cart-checkouts', {
            search: search.trim(),
            stage: nextStage,
            follow_up: nextFollowUp,
        }, { preserveState: true, replace: true });
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setFollowUpStatus(item.follow_up_status || 'pending');
        setAdminNotes(item.admin_notes || '');
    };

    const handleSaveFollowUp = (e) => {
        e.preventDefault();
        if (!editingItem) return;
        router.patch(`/admin/lms/cart-checkouts/${editingItem.route_key}`, {
            follow_up_status: followUpStatus,
            admin_notes: adminNotes,
        }, {
            preserveScroll: true,
            onSuccess: () => setEditingItem(null),
        });
    };

    const handleConvertEnroll = (item) => {
        askConfirm({
            title: 'Enroll & Mark Converted',
            message: `Enroll ${item.user?.name || 'this student'} into "${item.course?.title || 'this course'}" and mark this cart checkout as Converted?`,
            confirmLabel: 'Enroll Student',
            tone: 'success',
            onConfirm: () => router.post(`/admin/lms/cart-checkouts/${item.route_key}/enroll`, {}, { preserveScroll: true }),
        });
    };

    const handleDelete = (item) => {
        askConfirm({
            title: 'Delete Cart Record',
            message: `Delete cart tracking record for ${item.user?.name || 'this student'} — "${item.course?.title || 'this course'}"?`,
            confirmLabel: 'Delete Record',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/cart-checkouts/${item.route_key}`, { preserveScroll: true }),
        });
    };

    const handleSendReminderSubmit = (e) => {
        e.preventDefault();
        if (!reminderItem) return;
        router.post(`/admin/lms/cart-checkouts/${reminderItem.route_key}/send-reminder`, {
            custom_note: reminderNote.trim() || null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setReminderItem(null);
                setReminderNote('');
            },
        });
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Cart & Abandoned Checkouts — Admin', settings)} />

            <AdminBackButton
                href="/admin"
                label="Back to Dashboard"
                isDirty={Boolean(editingItem || (reminderItem && reminderNote.trim() !== ''))}
            />

            <div className="admin-title-row">
                <div>
                    <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <ShoppingCart size={22} style={{ color: 'var(--accent-gold)' }} />
                        Cart &amp; Abandoned Checkouts
                    </h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
                        Track students who added a course to their cart or started checkout without completing payment, and manage follow-ups.
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <Link href="/admin/lms/payments" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <CreditCard size={14} /> Payments Ledger
                    </Link>
                    <Link href="/admin/lms/students" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <GraduationCap size={14} /> Students &amp; LMS
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.9rem', marginBottom: '1.35rem' }}>
                <div className="card" style={{ padding: '1rem 1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Saved in Cart</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.2rem' }}>{stats.inCartCount ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Checkout Started</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#d97706', marginTop: '0.2rem' }}>{stats.checkoutStartedCount ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Abandoned Payments</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#dc2626', marginTop: '0.2rem' }}>{stats.abandonedCount ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Converted / Recovered</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#059669', marginTop: '0.2rem' }}>{stats.convertedCount ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Unrecovered Value</div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{formatMoney(stats.potentialRevenue ?? 0, 'INR')}</div>
                </div>
            </div>

            {/* Filters */}
            <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
                <form
                    onSubmit={e => { e.preventDefault(); applyFilters(stageFilter, followUpFilter); }}
                    style={{ display: 'flex', gap: '0.5rem', flex: '1 1 250px', maxWidth: '420px' }}
                >
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            className="form-control"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search student, email, phone, course..."
                            style={{ paddingLeft: '2.2rem', width: '100%' }}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-small">Filter</button>
                </form>

                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {[
                        { value: 'incomplete', label: 'Incomplete Only' },
                        { value: 'payment_abandoned', label: 'Abandoned' },
                        { value: 'checkout_started', label: 'Checkout Started' },
                        { value: 'in_cart', label: 'In Cart' },
                        { value: 'converted', label: 'Converted' },
                        { value: 'all', label: 'All Records' },
                    ].map(opt => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => { setStageFilter(opt.value); applyFilters(opt.value, followUpFilter); }}
                            className={`btn btn-small ${stageFilter === opt.value ? 'btn-primary' : 'btn-secondary'}`}
                        >
                            {opt.label}
                        </button>
                    ))}

                    <select
                        className="form-control"
                        style={{ width: 'auto', minWidth: '155px' }}
                        value={followUpFilter}
                        onChange={e => { setFollowUpFilter(e.target.value); applyFilters(stageFilter, e.target.value); }}
                    >
                        <option value="all">All Follow-Up States</option>
                        <option value="pending">Needs Follow-Up</option>
                        <option value="contacted">Contacted</option>
                        <option value="recovered">Recovered</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>
            </div>

            {/* Records Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {items.length === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <ShoppingCart size={36} style={{ opacity: 0.4, marginBottom: '0.6rem' }} />
                        <p style={{ margin: 0 }}>No cart or abandoned checkout records match the active filter.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Course &amp; Amount</th>
                                    <th>Checkout Stage</th>
                                    <th>Abandonment / Source Details</th>
                                    <th>Follow-Up</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map(item => (
                                    <tr key={item.id}>
                                        <td>
                                            <div style={{ fontWeight: 700 }}>
                                                {item.user ? (
                                                    <Link href={`/admin/lms/students/${item.user.route_key}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                                                        {item.user.name}
                                                    </Link>
                                                ) : 'Deleted Student'}
                                            </div>
                                            {item.user?.email && (
                                                <div style={{ fontSize: '0.77rem', color: 'var(--text-secondary)' }}>
                                                    <a href={`mailto:${item.user.email}`} style={{ color: 'var(--accent-gold)', textDecoration: 'none' }}>{item.user.email}</a>
                                                </div>
                                            )}
                                            {item.user?.phone && (
                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                                    <Phone size={11} style={{ verticalAlign: 'middle' }} /> {item.user.phone}
                                                </div>
                                            )}
                                        </td>

                                        <td>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.course?.title || 'Deleted Course'}</div>
                                            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                                                {formatMoney(item.amount, item.currency)}
                                            </div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                Added: {item.added_at ? new Date(item.added_at).toLocaleString() : new Date(item.created_at).toLocaleString()}
                                            </div>
                                        </td>

                                        <td>
                                            <div style={{ marginBottom: '0.3rem' }}>
                                                <StageBadge status={item.status} />
                                            </div>
                                            {item.payment?.receipt_number && (
                                                <div style={{ fontSize: '0.73rem', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                                                    Pay Ref: {item.payment.receipt_number} ({item.payment.status})
                                                </div>
                                            )}
                                            <div style={{ fontSize: '0.71rem', color: 'var(--text-secondary)' }}>
                                                Updated: {new Date(item.updated_at).toLocaleString()}
                                            </div>
                                        </td>

                                        <td style={{ maxWidth: '280px' }}>
                                            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                                Source: {(item.source || 'catalog').replace('_', ' ')}
                                            </div>
                                            {item.abandoned_reason ? (
                                                <div style={{ fontSize: '0.78rem', color: '#dc2626', marginTop: '0.2rem', lineHeight: 1.45 }}>
                                                    <AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                                                    {item.abandoned_reason}
                                                </div>
                                            ) : (
                                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                                    {item.status === 'converted' ? 'Enrollment completed' : 'Awaiting checkout completion'}
                                                </div>
                                            )}
                                        </td>

                                        <td>
                                            <div style={{ marginBottom: '0.28rem' }}>
                                                <FollowUpBadge status={item.follow_up_status} />
                                            </div>
                                            {item.admin_notes && (
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', maxWidth: '210px', lineHeight: 1.4 }}>
                                                    {item.admin_notes}
                                                </div>
                                            )}
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button type="button" onClick={() => openEditModal(item)} className="btn btn-secondary btn-small" title="Update Follow-Up Notes">
                                                    <MessageSquare size={12} /> Follow Up
                                                </button>
                                                {item.status !== 'converted' && item.user?.email && (
                                                    <button
                                                        type="button"
                                                        onClick={() => { setReminderItem(item); setReminderNote(''); }}
                                                        className="btn btn-secondary btn-small"
                                                        title="Send Abandoned Checkout Reminder Email"
                                                    >
                                                        <Mail size={12} /> Send Reminder
                                                    </button>
                                                )}
                                                {item.status !== 'converted' && item.user && (
                                                    <button type="button" onClick={() => handleConvertEnroll(item)} className="btn btn-primary btn-small" title="Enroll Student Now">
                                                        <CheckCircle2 size={12} /> Enroll
                                                    </button>
                                                )}
                                                <button type="button" onClick={() => handleDelete(item)} className="btn btn-danger btn-small" title="Delete Record">
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Follow-Up Notes Modal */}
            {editingItem && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
                                Admissions Follow-Up — {editingItem.user?.name}
                            </h3>
                            <button type="button" onClick={() => setEditingItem(null)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                            Course: <strong style={{ color: 'var(--text-primary)' }}>{editingItem.course?.title}</strong> ({formatMoney(editingItem.amount, editingItem.currency)})
                        </div>
                        <form onSubmit={handleSaveFollowUp} style={{ display: 'grid', gap: '0.9rem' }}>
                            <div>
                                <label className="form-label">Follow-Up Status</label>
                                <select className="form-control" value={followUpStatus} onChange={e => setFollowUpStatus(e.target.value)}>
                                    <option value="pending">Needs Follow-Up</option>
                                    <option value="contacted">Contacted Student</option>
                                    <option value="recovered">Recovered / Enrolling</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>
                            <div>
                                <label className="form-label">Admissions / Recovery Notes</label>
                                <textarea
                                    rows={3}
                                    className="form-control"
                                    value={adminNotes}
                                    onChange={e => setAdminNotes(e.target.value)}
                                    placeholder="Called student, shared scholarship option or UPI transfer instructions..."
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                <button type="button" onClick={() => setEditingItem(null)} className="btn btn-secondary btn-small">Cancel</button>
                                <button type="submit" className="btn btn-primary btn-small">Save Follow-Up</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Send Abandoned Checkout Email Reminder Modal */}
            {reminderItem && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <form onSubmit={handleSendReminderSubmit} className="card" style={{ maxWidth: '480px', width: '100%', padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                <Mail size={17} style={{ color: 'var(--accent-gold)' }} /> Send Checkout Reminder Email
                            </h3>
                            <button type="button" onClick={() => setReminderItem(null)} className="btn btn-secondary btn-small"><X size={14} /></button>
                        </div>
                        <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.55 }}>
                            Recipient: <strong style={{ color: 'var(--text-primary)' }}>{reminderItem.user?.name}</strong> ({reminderItem.user?.email})<br />
                            Course: <strong style={{ color: 'var(--text-primary)' }}>{reminderItem.course?.title}</strong> ({formatMoney(reminderItem.amount, reminderItem.currency)})
                        </div>
                        <div className="form-group">
                            <label className="form-label">Optional Personal Message / Scholarship Offer</label>
                            <textarea
                                rows={3}
                                className="form-control"
                                value={reminderNote}
                                onChange={e => setReminderNote(e.target.value)}
                                placeholder="e.g., Need help completing UPI checkout? Reply to this email or use our direct link below..."
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button type="button" onClick={() => setReminderItem(null)} className="btn btn-secondary btn-small">Cancel</button>
                            <button type="submit" className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                <Mail size={13} /> Send Reminder Email
                            </button>
                        </div>
                    </form>
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
