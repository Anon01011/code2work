import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import {
    Calendar, Copy, Edit3, Eye, Inbox, MapPin, Plus, Search,
    Sparkles, Star, Trash2, Users
} from 'lucide-react';

const TYPE_LABELS = {
    workshop: 'Live Workshop',
    demo_day: 'Demo Day',
    career_clinic: 'Career Clinic',
    webinar: 'Webinar',
    hackathon: 'Hackathon',
};

const MODE_LABELS = {
    hybrid: 'Hybrid',
    online: 'Online',
    in_person: 'In-Person',
};

export default function EventsList({ events = [], stats = {}, filters = {} }) {
    const { settings } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const [typeFilter, setTypeFilter] = useState(filters?.event_type || 'all');
    const [timeframe, setTimeframe] = useState(filters?.timeframe || 'all');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const applyFilters = (overrides = {}) => {
        router.get('/admin/events', {
            search: (overrides.search ?? search).trim(),
            status: overrides.status ?? statusFilter,
            event_type: overrides.event_type ?? typeFilter,
            timeframe: overrides.timeframe ?? timeframe,
        }, { preserveState: true, replace: true });
    };

    const handleDelete = (key, title) => {
        askConfirm({
            title: 'Delete Workshop / Event',
            message: `Are you sure you want to permanently delete "${title}"?`,
            confirmLabel: 'Delete Event',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/events/${key}`, { preserveScroll: true }),
        });
    };

    const handleToggleStatus = (eItem) => {
        router.patch(`/admin/events/${eItem.route_key}/toggle-status`, {}, { preserveScroll: true });
    };

    const handleDuplicate = (eItem) => {
        router.post(`/admin/events/${eItem.route_key}/duplicate`, {}, { preserveScroll: true });
    };

    const todayStr = new Date().toISOString().slice(0, 10);

    return (
        <AdminLayout>
            <Head title={pageTitle('Events & Workshops Manager — Admin', settings)} />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-title-row" style={{ marginBottom: '1.25rem' }}>
                <div>
                    <h2 style={{ margin: 0 }}>Workshops, Demo Days &amp; Events Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                        Schedule live technical sessions, track attendee RSVPs, manage galleries, and configure SEO metadata.
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <Link
                        href="/admin/inquiries?search=Workshop%20RSVP"
                        className="btn btn-secondary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                        <Inbox size={15} /> View RSVPs ({stats.rsvps ?? 0})
                    </Link>
                    <Link href="/admin/events/create" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Plus size={16} /> Add New Event
                    </Link>
                </div>
            </div>

            {/* KPI Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.9rem', marginBottom: '1.35rem' }}>
                <div className="card" style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Total Events</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{stats.total ?? events.length}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Published Live</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>{stats.published ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Upcoming Sessions</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.2rem' }}>{stats.upcoming ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Featured Spotlight</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#f59e0b', marginTop: '0.2rem' }}>{stats.featured ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Total Seat RSVPs</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{stats.rsvps ?? 0}</div>
                </div>
            </div>

            {/* Search & Filter Toolbar */}
            <form
                onSubmit={(e) => { e.preventDefault(); applyFilters(); }}
                className="card"
                style={{ padding: '1rem 1.2rem', marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}
            >
                <div style={{ position: 'relative', flex: '1 1 240px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        className="form-control"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by title, speaker, or venue..."
                        style={{ paddingLeft: '2.2rem', width: '100%' }}
                    />
                </div>

                <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: '145px' }}
                    value={typeFilter}
                    onChange={(e) => { setTypeFilter(e.target.value); applyFilters({ event_type: e.target.value }); }}
                >
                    <option value="all">All Types</option>
                    {Object.entries(TYPE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>{label}</option>
                    ))}
                </select>

                <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: '135px' }}
                    value={timeframe}
                    onChange={(e) => { setTimeframe(e.target.value); applyFilters({ timeframe: e.target.value }); }}
                >
                    <option value="all">All Dates</option>
                    <option value="upcoming">Upcoming Only</option>
                    <option value="past">Past Only</option>
                </select>

                <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {['all', 'published', 'draft'].map((st) => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => { setStatusFilter(st); applyFilters({ status: st }); }}
                            className={`btn btn-small ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ textTransform: 'capitalize' }}
                        >
                            {st}
                        </button>
                    ))}
                </div>

                <button type="submit" className="btn btn-primary btn-small">Filter</button>
            </form>

            {/* Events Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {events && events.length > 0 ? (
                    <div style={{ overflowX: 'auto', width: '100%' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Event &amp; Speaker</th>
                                    <th>Type / Mode</th>
                                    <th>Schedule &amp; Venue</th>
                                    <th>Pass &amp; RSVPs</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {events.map((e) => {
                                    const isUpcoming = (e.event_date || '') >= todayStr;
                                    const priceNum = Number(e.price ?? 0);
                                    return (
                                        <tr key={e.id}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: '240px' }}>
                                                    {e.image_path ? (
                                                        <img
                                                            src={e.image_path}
                                                            alt={e.title}
                                                            style={{ width: '68px', height: '48px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)', flexShrink: 0 }}
                                                        />
                                                    ) : (
                                                        <div style={{ width: '68px', height: '48px', borderRadius: '8px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold)', flexShrink: 0 }}>
                                                            <Sparkles size={18} />
                                                        </div>
                                                    )}
                                                    <div style={{ minWidth: 0 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                                                            <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.92rem' }}>
                                                                {e.title}
                                                            </span>
                                                            {e.is_featured && (
                                                                <span title="Featured on Events Page" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.66rem', fontWeight: 800, padding: '0.1rem 0.4rem', borderRadius: '99px', background: 'rgba(245,158,11,0.16)', color: '#d97706' }}>
                                                                    <Star size={10} /> Featured
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                                            {e.speaker_name ? `Host: ${e.speaker_name}` : 'Academy Faculty'}
                                                            {e.speaker_role ? ` • ${e.speaker_role}` : ''}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.16rem 0.5rem', borderRadius: '999px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)' }}>
                                                        {TYPE_LABELS[e.event_type] || 'Workshop'}
                                                    </span>
                                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                                        {MODE_LABELS[e.mode] || 'Hybrid'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                    <Calendar size={13} style={{ color: 'var(--accent-gold)' }} />
                                                    {new Date(e.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    <span style={{
                                                        fontSize: '0.64rem', fontWeight: 800, padding: '0.08rem 0.4rem', borderRadius: '999px',
                                                        background: isUpcoming ? 'rgba(16,185,129,0.12)' : 'rgba(100,116,139,0.15)',
                                                        color: isUpcoming ? '#059669' : 'var(--text-secondary)',
                                                    }}>
                                                        {isUpcoming ? 'Upcoming' : 'Past'}
                                                    </span>
                                                </div>
                                                {e.event_time && (
                                                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{e.event_time}</div>
                                                )}
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <MapPin size={11} /> {e.location}
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: priceNum <= 0 ? '#059669' : 'var(--text-primary)' }}>
                                                    {priceNum <= 0 ? 'Free Pass' : `${settings?.payment_currency || 'INR'} ${priceNum.toLocaleString()}`}
                                                </div>
                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.18rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Users size={12} /> {e.rsvps_count ?? 0} RSVPs{e.capacity ? ` / ${e.capacity} cap` : ''}
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(e)}
                                                    title="Click to toggle Published / Draft"
                                                    className={`badge ${e.status === 'published' ? 'badge-success' : 'badge-warning'}`}
                                                    style={{ cursor: 'pointer', border: 'none' }}
                                                >
                                                    {e.status}
                                                </button>
                                            </td>
                                            <td>
                                                <div className="table-actions">
                                                    {e.status === 'published' && (
                                                        <a
                                                            href={`/events/${e.slug}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-secondary btn-small"
                                                            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                                                            title="View Live Event"
                                                        >
                                                            <Eye size={13} /> View
                                                        </a>
                                                    )}
                                                    <Link href={`/admin/events/${e.route_key}/edit`} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Edit3 size={13} /> Edit
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDuplicate(e)}
                                                        className="btn btn-secondary btn-small"
                                                        title="Clone Event as Draft"
                                                        style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                                                    >
                                                        <Copy size={13} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(e.route_key, e.title)}
                                                        className="btn btn-danger btn-small"
                                                        style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                                                        title="Delete Event"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <p style={{ marginBottom: '1rem' }}>No workshops or events match the current filter.</p>
                        <Link href="/admin/events/create" className="btn btn-primary btn-small">Create First Event</Link>
                    </div>
                )}
            </div>
            {confirmModal}
        </AdminLayout>
    );
}
