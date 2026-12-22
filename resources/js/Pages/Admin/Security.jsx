import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import DOMPurify from 'dompurify';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import {
    ShieldCheck, ShieldAlert, Lock, Bot, Activity,
    Search, MapPin, ExternalLink, Ban, CheckCircle2, XCircle, User, Plus, History
} from 'lucide-react';

const ACCENT = 'var(--accent-gold, #ff0000)';
const ACCENT_TEXT = 'var(--btn-primary-text, #ffffff)';

export default function Security({ attempts, adminAuditLogs, auditActions = [], stats, blockedIps, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [auditSearch, setAuditSearch] = useState(filters?.audit_search || '');
    const [auditAction, setAuditAction] = useState(filters?.audit_action || '');
    const [selectedTab, setSelectedTab] = useState(filters?.tab || 'audit'); // audit | activity | blocked

    // Inline manual IP block form
    const [newBlockIp, setNewBlockIp] = useState('');
    const [newBlockReason, setNewBlockReason] = useState('');
    const [blockError, setBlockError] = useState('');
    const { askConfirm, askPrompt, confirmModal } = useConfirmDialog();

    const applyFilters = (overrides = {}) => {
        router.get('/admin/security', {
            search,
            status: statusFilter,
            audit_search: auditSearch,
            audit_action: auditAction,
            tab: selectedTab,
            ...overrides,
        }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters({ tab: 'audit' });
    };

    const handleFilterChange = (newStatus) => {
        setStatusFilter(newStatus);
        applyFilters({ status: newStatus, tab: 'audit' });
    };

    const handleAuditSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters({ tab: 'activity' });
    };

    const handleAuditActionChange = (nextAction) => {
        setAuditAction(nextAction);
        applyFilters({ audit_action: nextAction, tab: 'activity' });
    };

    const handleBlockIp = (ipAddress, presetReason = null) => {
        if (presetReason !== null && presetReason !== undefined) {
            router.post('/admin/security/block-ip', { ip_address: ipAddress, reason: presetReason }, {
                preserveScroll: true,
            });
            return;
        }
        askPrompt({
            title: 'Block IP Address',
            message: `Enter a security reason for blocking ${ipAddress}.`,
            inputLabel: 'Block Reason *',
            defaultValue: 'Repeated failed login attempts / Suspicious bot traffic',
            confirmLabel: 'Block IP',
            tone: 'security',
            onConfirm: (reason) => {
                router.post('/admin/security/block-ip', { ip_address: ipAddress, reason }, {
                    preserveScroll: true,
                });
            },
        });
    };

    const handleManualBlockSubmit = (e) => {
        e.preventDefault();
        setBlockError('');
        if (!newBlockIp.trim()) {
            setBlockError('Please enter a valid IPv4 or IPv6 address.');
            return;
        }
        router.post('/admin/security/block-ip', {
            ip_address: newBlockIp.trim(),
            reason: newBlockReason.trim() || 'Manually blocked by administrator',
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setNewBlockIp('');
                setNewBlockReason('');
            },
            onError: (errors) => {
                setBlockError(errors.ip_address || errors.reason || 'Unable to block IP address.');
            },
        });
    };

    const handleUnblockIp = (ipAddress) => {
        askConfirm({
            title: 'Unblock IP Address',
            message: `Are you sure you want to unblock IP ${ipAddress}?`,
            confirmLabel: 'Unblock IP',
            tone: 'success',
            onConfirm: () => {
                router.post('/admin/security/unblock-ip', { ip_address: ipAddress }, {
                    preserveScroll: true,
                });
            },
        });
    };

    const getStatusBadge = (status, isBot) => {
        if (isBot || status === 'bot') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.18rem 0.58rem', borderRadius: '999px', background: '#fef2f2', color: '#dc2626', fontSize: '0.72rem', fontWeight: 700, border: '1px solid #fecaca' }}>
                    <Bot size={12} /> Bot Flagged
                </span>
            );
        }
        if (status === 'locked') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.18rem 0.58rem', borderRadius: '999px', background: '#fffbeb', color: '#d97706', fontSize: '0.72rem', fontWeight: 700, border: '1px solid #fde68a' }}>
                    <Lock size={12} /> Locked
                </span>
            );
        }
        if (status === 'failed') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.18rem 0.58rem', borderRadius: '999px', background: '#fff7ed', color: '#ea580c', fontSize: '0.72rem', fontWeight: 700, border: '1px solid #fed7aa' }}>
                    <XCircle size={12} /> Failed
                </span>
            );
        }
        return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.18rem 0.58rem', borderRadius: '999px', background: '#ecfdf5', color: '#059669', fontSize: '0.72rem', fontWeight: 700, border: '1px solid #a7f3d0' }}>
                <CheckCircle2 size={12} /> Success
            </span>
        );
    };

    const getActionBadgeStyle = (action = '') => {
        if (action.includes('failed') || action.includes('rejected') || action.includes('blocked') || action.includes('deleted')) {
            return { background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' };
        }
        if (action.includes('settings') || action.includes('updated')) {
            return { background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' };
        }
        return { background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' };
    };

    const isIpBlocked = (ip) => blockedIps?.some(b => b.ip_address === ip);

    return (
        <AdminLayout>
            <Head title="Security Audit & Access Control" />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShieldCheck size={22} color={ACCENT} /> Security Monitor, Audit Trail &amp; Firewall
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', margin: '0.25rem 0 0 0' }}>
                        Real-time authentication log audit, immutable admin activity trail, bot detection, and IP firewall rules.
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem 1rem' }}>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Login Attempts</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.15rem' }}>{stats.total_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem 1rem' }}>
                    <div style={{ color: '#ea580c', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Failed Logins</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ea580c', marginTop: '0.15rem' }}>{stats.failed_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem 1rem' }}>
                    <div style={{ color: '#d97706', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Account Lockouts</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#d97706', marginTop: '0.15rem' }}>{stats.locked_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem 1rem' }}>
                    <div style={{ color: '#dc2626', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Bots Flagged</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#dc2626', marginTop: '0.15rem' }}>{stats.bot_suspected}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem 1rem' }}>
                    <div style={{ color: '#2563eb', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Audit Logs</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2563eb', marginTop: '0.15rem' }}>{stats.admin_logs ?? 0}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.9rem 1rem' }}>
                    <div style={{ color: ACCENT, fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Blocked IPs</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: ACCENT, marginTop: '0.15rem' }}>{stats.blocked_ips}</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.45rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                <button
                    type="button"
                    onClick={() => setSelectedTab('audit')}
                    style={{
                        padding: '0.65rem 1rem', background: 'none', border: 'none',
                        borderBottom: selectedTab === 'audit' ? `2px solid ${ACCENT}` : '2px solid transparent',
                        color: selectedTab === 'audit' ? ACCENT : 'var(--text-secondary)',
                        fontWeight: 700, cursor: 'pointer', fontSize: '0.82rem',
                        display: 'flex', alignItems: 'center', gap: '0.4rem'
                    }}
                >
                    <Search size={14} /> Login Attempts ({attempts?.total || 0})
                </button>
                <button
                    type="button"
                    onClick={() => setSelectedTab('activity')}
                    style={{
                        padding: '0.65rem 1rem', background: 'none', border: 'none',
                        borderBottom: selectedTab === 'activity' ? `2px solid ${ACCENT}` : '2px solid transparent',
                        color: selectedTab === 'activity' ? ACCENT : 'var(--text-secondary)',
                        fontWeight: 700, cursor: 'pointer', fontSize: '0.82rem',
                        display: 'flex', alignItems: 'center', gap: '0.4rem'
                    }}
                >
                    <History size={14} /> Admin Activity Logs ({adminAuditLogs?.total || 0})
                </button>
                <button
                    type="button"
                    onClick={() => setSelectedTab('blocked')}
                    style={{
                        padding: '0.65rem 1rem', background: 'none', border: 'none',
                        borderBottom: selectedTab === 'blocked' ? `2px solid ${ACCENT}` : '2px solid transparent',
                        color: selectedTab === 'blocked' ? ACCENT : 'var(--text-secondary)',
                        fontWeight: 700, cursor: 'pointer', fontSize: '0.82rem',
                        display: 'flex', alignItems: 'center', gap: '0.4rem'
                    }}
                >
                    <ShieldAlert size={14} /> Blocked IPs ({blockedIps?.length || 0})
                </button>
            </div>

            {selectedTab === 'audit' && (
                <>
                    {/* Search & Filter */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.4rem', flex: 1, minWidth: '260px' }}>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by User, Email, IP address, City..."
                                style={{
                                    flex: 1, padding: '0.48rem 0.85rem', background: 'var(--bg-card)',
                                    border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none'
                                }}
                            />
                            <button type="submit" style={{ padding: '0.48rem 1rem', background: ACCENT, color: ACCENT_TEXT, border: 'none', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}>
                                Search
                            </button>
                        </form>

                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {['', 'success', 'failed', 'locked', 'bot'].map((st) => (
                                <button
                                    key={st}
                                    type="button"
                                    onClick={() => handleFilterChange(st)}
                                    style={{
                                        padding: '0.38rem 0.75rem', borderRadius: '8px', fontSize: '0.74rem', fontWeight: 700,
                                        cursor: 'pointer', border: statusFilter === st ? `1px solid ${ACCENT}` : '1px solid var(--border-color)',
                                        background: statusFilter === st ? ACCENT : 'var(--bg-card)',
                                        color: statusFilter === st ? ACCENT_TEXT : 'var(--text-primary)'
                                    }}
                                >
                                    {st === '' ? 'All Status' : st.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Login Attempts Table */}
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
                                <thead>
                                    <tr style={{ background: 'var(--bg-secondary, #f8fafc)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Status</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>User &amp; Email</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Auth Detail</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>IP &amp; Network</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Location</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Timestamp</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attempts?.data?.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                                No login attempts recorded matching your filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        attempts?.data?.map((attempt) => {
                                            const isBlocked = isIpBlocked(attempt.ip_address);
                                            const mapUrl = attempt.latitude && attempt.longitude
                                                ? `https://maps.google.com/?q=${attempt.latitude},${attempt.longitude}`
                                                : null;

                                            return (
                                                <tr key={attempt.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                    <td style={{ padding: '0.68rem 0.85rem' }}>
                                                        {getStatusBadge(attempt.status, attempt.is_bot_suspected)}
                                                    </td>
                                                    <td style={{ padding: '0.68rem 0.85rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                            <User size={13} color={ACCENT} /> {attempt.user_name || 'Unknown / Guest'}
                                                        </div>
                                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                            {attempt.email}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '0.68rem 0.85rem' }}>
                                                        <span style={{ fontSize: '0.76rem', color: attempt.status === 'success' ? '#059669' : '#ea580c', fontWeight: 600 }}>
                                                            {attempt.failure_reason || (attempt.status === 'success' ? 'Authenticated' : 'Failed')}
                                                        </span>
                                                        <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={attempt.user_agent}>
                                                            {attempt.user_agent || 'Unknown'}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '0.68rem 0.85rem' }}>
                                                        <code style={{ background: 'rgba(15,23,42,0.05)', padding: '0.15rem 0.45rem', borderRadius: '4px', color: ACCENT, fontWeight: 700, fontSize: '0.75rem' }}>
                                                            {attempt.ip_address}
                                                        </code>
                                                        {attempt.isp && attempt.isp !== 'Unknown' && (
                                                            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                                                                {attempt.isp}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '0.68rem 0.85rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-primary)' }}>
                                                            <MapPin size={13} color={ACCENT} />
                                                            <span>{attempt.city || 'Unknown'}, {attempt.country || 'Unknown'}</span>
                                                        </div>
                                                        {mapUrl && (
                                                            <a
                                                                href={mapUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                style={{ fontSize: '0.68rem', color: ACCENT, display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600, textDecoration: 'none' }}
                                                            >
                                                                Map <ExternalLink size={9} />
                                                            </a>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '0.68rem 0.85rem', color: 'var(--text-secondary)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                                                        {new Date(attempt.created_at).toLocaleString()}
                                                    </td>
                                                    <td style={{ padding: '0.68rem 0.85rem', textAlign: 'right' }}>
                                                        {isBlocked ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUnblockIp(attempt.ip_address)}
                                                                style={{ padding: '0.28rem 0.65rem', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', borderRadius: '6px', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 700 }}
                                                            >
                                                                Unblock
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleBlockIp(attempt.ip_address)}
                                                                style={{ padding: '0.28rem 0.65rem', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', fontSize: '0.72rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontWeight: 700 }}
                                                            >
                                                                <Ban size={11} /> Block IP
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {attempts?.links && attempts.links.length > 3 && (
                            <div style={{ padding: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.3rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)' }}>
                                {attempts.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }}
                                        style={{
                                            padding: '0.3rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem',
                                            textDecoration: 'none', fontWeight: 700,
                                            background: link.active ? ACCENT : 'var(--bg-card)',
                                            color: link.active ? ACCENT_TEXT : 'var(--text-primary)',
                                            border: '1px solid var(--border-color)',
                                            opacity: link.url ? 1 : 0.4
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {selectedTab === 'activity' && (
                <>
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <form onSubmit={handleAuditSearchSubmit} style={{ display: 'flex', gap: '0.4rem', flex: 1, minWidth: '250px' }}>
                            <input
                                type="text"
                                value={auditSearch}
                                onChange={(e) => setAuditSearch(e.target.value)}
                                placeholder="Search admin name, email, summary, IP..."
                                style={{
                                    flex: 1, padding: '0.48rem 0.85rem', background: 'var(--bg-card)',
                                    border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none'
                                }}
                            />
                            <button type="submit" style={{ padding: '0.48rem 1rem', background: ACCENT, color: ACCENT_TEXT, border: 'none', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}>
                                Filter Logs
                            </button>
                        </form>
                        <select
                            value={auditAction}
                            onChange={(e) => handleAuditActionChange(e.target.value)}
                            style={{ padding: '0.48rem 0.85rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.8rem' }}
                        >
                            <option value="">All Actions</option>
                            {auditActions.map((act) => (
                                <option key={act} value={act}>{act}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ padding: '0.8rem 1.1rem', background: 'var(--bg-secondary, #f8fafc)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Activity size={15} color={ACCENT} /> Immutable Administrative Audit Log
                            </span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                Append-only ledger — secrets automatically redacted
                            </span>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
                                <thead>
                                    <tr style={{ background: 'var(--bg-secondary, #f8fafc)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Action</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Actor</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Summary &amp; Resource</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>IP Address</th>
                                        <th style={{ padding: '0.7rem 0.85rem', fontWeight: 700 }}>Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {!adminAuditLogs?.data?.length ? (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                                No administrative audit events recorded yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        adminAuditLogs.data.map((log) => (
                                            <tr key={log.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '0.68rem 0.85rem' }}>
                                                    <span style={{
                                                        ...getActionBadgeStyle(log.action),
                                                        display: 'inline-block', padding: '0.18rem 0.55rem', borderRadius: '999px',
                                                        fontSize: '0.71rem', fontWeight: 700, whiteSpace: 'nowrap',
                                                    }}>
                                                        {log.action}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '0.68rem 0.85rem' }}>
                                                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{log.admin_name || 'System'}</div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{log.admin_email || '—'}</div>
                                                </td>
                                                <td style={{ padding: '0.68rem 0.85rem' }}>
                                                    <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{log.summary}</div>
                                                    {(log.resource_label || log.resource_type) && (
                                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                                            {log.resource_type ? `[${log.resource_type}] ` : ''}{log.resource_label || log.resource_id}
                                                        </div>
                                                    )}
                                                </td>
                                                <td style={{ padding: '0.68rem 0.85rem' }}>
                                                    <code style={{ fontSize: '0.75rem', background: 'rgba(15,23,42,0.05)', padding: '0.15rem 0.45rem', borderRadius: '4px', color: 'var(--text-primary)' }}>
                                                        {log.ip_address || '—'}
                                                    </code>
                                                </td>
                                                <td style={{ padding: '0.68rem 0.85rem', color: 'var(--text-secondary)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                                                    {new Date(log.created_at).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {adminAuditLogs?.links && adminAuditLogs.links.length > 3 && (
                            <div style={{ padding: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.3rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)' }}>
                                {adminAuditLogs.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }}
                                        style={{
                                            padding: '0.3rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem',
                                            textDecoration: 'none', fontWeight: 700,
                                            background: link.active ? ACCENT : 'var(--bg-card)',
                                            color: link.active ? ACCENT_TEXT : 'var(--text-primary)',
                                            border: '1px solid var(--border-color)',
                                            opacity: link.url ? 1 : 0.4
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {selectedTab === 'blocked' && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ padding: '0.95rem 1.15rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', background: 'var(--bg-secondary, #f8fafc)' }}>
                        <div>
                            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Blocked IP Firewall</h3>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.15rem 0 0 0' }}>Rejects authentication &amp; protected calls from flagged IPs.</p>
                        </div>
                        <form onSubmit={handleManualBlockSubmit} style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <input
                                type="text"
                                value={newBlockIp}
                                onChange={(e) => setNewBlockIp(e.target.value)}
                                placeholder="IPv4 / IPv6 address"
                                style={{ padding: '0.42rem 0.75rem', borderRadius: '7px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.78rem', width: '165px' }}
                            />
                            <input
                                type="text"
                                value={newBlockReason}
                                onChange={(e) => setNewBlockReason(e.target.value)}
                                placeholder="Reason (optional)"
                                style={{ padding: '0.42rem 0.75rem', borderRadius: '7px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.78rem', width: '190px' }}
                            />
                            <button
                                type="submit"
                                style={{ padding: '0.45rem 0.9rem', background: ACCENT, color: ACCENT_TEXT, border: 'none', borderRadius: '7px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                            >
                                <Plus size={13} /> Block IP
                            </button>
                        </form>
                    </div>
                    {blockError && (
                        <div style={{ padding: '0.6rem 1.15rem', background: '#fef2f2', color: '#dc2626', fontSize: '0.78rem', borderBottom: '1px solid #fecaca' }}>
                            {blockError}
                        </div>
                    )}

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
                            <thead>
                                <tr style={{ background: 'var(--bg-secondary, #f8fafc)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                    <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>IP Address</th>
                                    <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>Reason</th>
                                    <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>Blocked Date</th>
                                    <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {blockedIps?.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                            No IP addresses currently blocked.
                                        </td>
                                    </tr>
                                ) : (
                                    blockedIps?.map((b) => (
                                        <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '0.65rem 0.85rem', fontWeight: 600 }}>
                                                <code style={{ background: '#fef2f2', padding: '0.18rem 0.45rem', borderRadius: '4px', color: '#dc2626', fontSize: '0.76rem' }}>
                                                    {b.ip_address}
                                                </code>
                                            </td>
                                            <td style={{ padding: '0.65rem 0.85rem', color: 'var(--text-secondary)' }}>
                                                {b.reason || 'Manual block'}
                                            </td>
                                            <td style={{ padding: '0.65rem 0.85rem', color: 'var(--text-secondary)' }}>
                                                {new Date(b.created_at).toLocaleString()}
                                            </td>
                                            <td style={{ padding: '0.65rem 0.85rem', textAlign: 'right' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUnblockIp(b.ip_address)}
                                                    style={{ padding: '0.28rem 0.65rem', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', borderRadius: '6px', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 700 }}
                                                >
                                                    Unblock IP
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
