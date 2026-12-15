import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import DOMPurify from 'dompurify';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ShieldCheck, ShieldAlert, AlertTriangle, Lock, Bot, Globe,
    Search, MapPin, ExternalLink, Ban, CheckCircle2, RefreshCw, XCircle, UserX, User, Info, Plus
} from 'lucide-react';

const ACCENT = 'var(--accent-gold, #ff0000)';

export default function Security({ attempts, stats, blockedIps, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [selectedTab, setSelectedTab] = useState('audit'); // audit | blocked

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get('/admin/security', { search, status: statusFilter }, { preserveState: true, replace: true });
    };

    const handleFilterChange = (newStatus) => {
        setStatusFilter(newStatus);
        router.get('/admin/security', { search, status: newStatus }, { preserveState: true, replace: true });
    };

    const handleBlockIp = (ipAddress) => {
        const reason = window.prompt(`Enter reason for blocking IP (${ipAddress}):`, 'Repeated failed login attempts / Suspicious bot traffic');
        if (reason !== null) {
            router.post('/admin/security/block-ip', { ip_address: ipAddress, reason }, {
                preserveScroll: true,
                onSuccess: () => alert(`IP ${ipAddress} blocked.`),
            });
        }
    };

    const handleUnblockIp = (ipAddress) => {
        if (window.confirm(`Are you sure you want to unblock IP ${ipAddress}?`)) {
            router.post('/admin/security/unblock-ip', { ip_address: ipAddress }, {
                preserveScroll: true,
            });
        }
    };

    const getStatusBadge = (status, isBot) => {
        if (isBot || status === 'bot') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.15rem 0.55rem', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.72rem', fontWeight: 700, border: '1px solid rgba(239, 68, 68, 0.25)' }}>
                    <Bot size={12} /> Bot Flagged
                </span>
            );
        }
        if (status === 'locked') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.15rem 0.55rem', borderRadius: '12px', background: 'rgba(234, 179, 8, 0.1)', color: '#eab308', fontSize: '0.72rem', fontWeight: 700, border: '1px solid rgba(234, 179, 8, 0.25)' }}>
                    <Lock size={12} /> Locked
                </span>
            );
        }
        if (status === 'failed') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.15rem 0.55rem', borderRadius: '12px', background: 'rgba(249, 115, 22, 0.1)', color: '#f97316', fontSize: '0.72rem', fontWeight: 700, border: '1px solid rgba(249, 115, 22, 0.25)' }}>
                    <XCircle size={12} /> Failed
                </span>
            );
        }
        return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.15rem 0.55rem', borderRadius: '12px', background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', fontSize: '0.72rem', fontWeight: 700, border: '1px solid rgba(74, 222, 128, 0.25)' }}>
                <CheckCircle2 size={12} /> Success
            </span>
        );
    };

    const isIpBlocked = (ip) => blockedIps?.some(b => b.ip_address === ip);

    return (
        <AdminLayout>
            <Head title="Security Audit & Access Control" />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShieldCheck size={20} color={ACCENT} /> Security Monitor & Firewall
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', margin: '0.2rem 0 0 0' }}>
                        Real-time authentication log audit, bot detection, and IP firewall rules.
                    </p>
                </div>
            </div>

            {/* Compact Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Attempts</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.15rem', fontFamily: 'var(--font-title, sans-serif)' }}>{stats.total_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                    <div style={{ color: '#f97316', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Failed Logins</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f97316', marginTop: '0.15rem', fontFamily: 'var(--font-title, sans-serif)' }}>{stats.failed_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                    <div style={{ color: '#eab308', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Account Lockouts</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#eab308', marginTop: '0.15rem', fontFamily: 'var(--font-title, sans-serif)' }}>{stats.locked_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                    <div style={{ color: '#ef4444', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Bots Flagged</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ef4444', marginTop: '0.15rem', fontFamily: 'var(--font-title, sans-serif)' }}>{stats.bot_suspected}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                    <div style={{ color: ACCENT, fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Blocked IPs</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: ACCENT, marginTop: '0.15rem', fontFamily: 'var(--font-title, sans-serif)' }}>{stats.blocked_ips}</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
                <button
                    onClick={() => setSelectedTab('audit')}
                    style={{
                        padding: '0.6rem 1rem', background: 'none', border: 'none',
                        borderBottom: selectedTab === 'audit' ? `2px solid ${ACCENT}` : '2px solid transparent',
                        color: selectedTab === 'audit' ? ACCENT : 'var(--text-secondary)',
                        fontWeight: 700, cursor: 'pointer', fontSize: '0.82rem',
                        display: 'flex', alignItems: 'center', gap: '0.4rem'
                    }}
                >
                    <Search size={14} /> Audit Trail ({attempts?.total || 0})
                </button>
                <button
                    onClick={() => setSelectedTab('blocked')}
                    style={{
                        padding: '0.6rem 1rem', background: 'none', border: 'none',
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
                                    flex: 1, padding: '0.45rem 0.85rem', background: 'var(--bg-card)',
                                    border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none'
                                }}
                            />
                            <button type="submit" style={{ padding: '0.45rem 0.9rem', background: ACCENT, color: '#111', border: 'none', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}>
                                Search
                            </button>
                        </form>

                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {['', 'success', 'failed', 'locked', 'bot'].map((st) => (
                                <button
                                    key={st}
                                    onClick={() => handleFilterChange(st)}
                                    style={{
                                        padding: '0.35rem 0.7rem', borderRadius: '6px', fontSize: '0.74rem', fontWeight: 600,
                                        cursor: 'pointer', border: '1px solid var(--border-color)',
                                        background: statusFilter === st ? ACCENT : 'var(--bg-card)',
                                        color: statusFilter === st ? '#111' : 'var(--text-primary)'
                                    }}
                                >
                                    {st === '' ? 'All Status' : st.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Compact Audit Trail Table */}
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
                                <thead>
                                    <tr style={{ background: 'var(--bg-secondary, #fcfbfa)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                        <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>Status</th>
                                        <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>User &amp; Email</th>
                                        <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>Auth Detail</th>
                                        <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>IP &amp; Network</th>
                                        <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>Location</th>
                                        <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700 }}>Timestamp</th>
                                        <th style={{ padding: '0.65rem 0.85rem', fontWeight: 700, textAlign: 'right' }}>Actions</th>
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
                                                    <td style={{ padding: '0.65rem 0.85rem' }}>
                                                        {getStatusBadge(attempt.status, attempt.is_bot_suspected)}
                                                    </td>
                                                    <td style={{ padding: '0.65rem 0.85rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                            <User size={13} color={ACCENT} /> {attempt.user_name || 'Unknown / Guest'}
                                                        </div>
                                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                            {attempt.email}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '0.65rem 0.85rem' }}>
                                                        <span style={{ fontSize: '0.76rem', color: attempt.status === 'success' ? '#4ade80' : '#f97316', fontWeight: 600 }}>
                                                            {attempt.failure_reason || (attempt.status === 'success' ? 'Authenticated' : 'Failed')}
                                                        </span>
                                                        <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={attempt.user_agent}>
                                                            {attempt.user_agent || 'Unknown'}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '0.65rem 0.85rem' }}>
                                                        <code style={{ background: 'rgba(0,0,0,0.05)', padding: '0.15rem 0.4rem', borderRadius: '4px', color: ACCENT, fontWeight: 700, fontSize: '0.75rem' }}>
                                                            {attempt.ip_address}
                                                        </code>
                                                        {attempt.isp && attempt.isp !== 'Unknown' && (
                                                            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                                                                {attempt.isp}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '0.65rem 0.85rem' }}>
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
                                                    <td style={{ padding: '0.65rem 0.85rem', color: 'var(--text-secondary)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                                                        {new Date(attempt.created_at).toLocaleString()}
                                                    </td>
                                                    <td style={{ padding: '0.65rem 0.85rem', textAlign: 'right' }}>
                                                        {isBlocked ? (
                                                            <button
                                                                onClick={() => handleUnblockIp(attempt.ip_address)}
                                                                style={{ padding: '0.25rem 0.6rem', background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', border: '1px solid rgba(74, 222, 128, 0.25)', borderRadius: '5px', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600 }}
                                                            >
                                                                Unblock
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleBlockIp(attempt.ip_address)}
                                                                style={{ padding: '0.25rem 0.6rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '5px', fontSize: '0.72rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontWeight: 600 }}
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

                        {/* Pagination Links */}
                        {attempts?.links && attempts.links.length > 3 && (
                            <div style={{ padding: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.3rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)' }}>
                                {attempts.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }}
                                        style={{
                                            padding: '0.3rem 0.65rem', borderRadius: '5px', fontSize: '0.75rem',
                                            textDecoration: 'none', fontWeight: 600,
                                            background: link.active ? ACCENT : 'var(--bg-card)',
                                            color: link.active ? '#111' : 'var(--text-primary)',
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
                    <div style={{ padding: '0.85rem 1.15rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary, #fcfbfa)' }}>
                        <div>
                            <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Blocked IP Firewall</h3>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.1rem 0 0 0' }}>Rejects authentication &amp; API calls from flagged IPs.</p>
                        </div>
                        <button
                            onClick={() => {
                                const ip = window.prompt('Enter IP address to block:');
                                if (ip) handleBlockIp(ip);
                            }}
                            style={{ padding: '0.4rem 0.85rem', background: ACCENT, color: '#111', border: 'none', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                        >
                            <Plus size={13} /> Add IP Block
                        </button>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-secondary, #fcfbfa)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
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
                                            <code style={{ background: 'rgba(239, 68, 68, 0.08)', padding: '0.15rem 0.4rem', borderRadius: '4px', color: '#ef4444', fontSize: '0.76rem' }}>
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
                                                onClick={() => handleUnblockIp(b.ip_address)}
                                                style={{ padding: '0.25rem 0.6rem', background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', border: '1px solid rgba(74, 222, 128, 0.25)', borderRadius: '5px', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600 }}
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
            )}
        </AdminLayout>
    );
}
