import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ShieldCheck, ShieldAlert, AlertTriangle, Lock, Bot, Globe,
    Search, MapPin, ExternalLink, Ban, CheckCircle2, RefreshCw, XCircle, UserX, User, Info
} from 'lucide-react';

const ACCENT = '#c5a880';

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
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '20px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                    <Bot size={13} /> Bot Detected
                </span>
            );
        }
        if (status === 'locked') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '20px', background: 'rgba(234, 179, 8, 0.15)', color: '#eab308', fontSize: '0.75rem', fontWeight: 600, border: '1px solid rgba(234, 179, 8, 0.3)' }}>
                    <Lock size={13} /> Account Locked
                </span>
            );
        }
        if (status === 'failed') {
            return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '20px', background: 'rgba(249, 115, 22, 0.15)', color: '#f97316', fontSize: '0.75rem', fontWeight: 600, border: '1px solid rgba(249, 115, 22, 0.3)' }}>
                    <XCircle size={13} /> Failed
                </span>
            );
        }
        return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '20px', background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', fontSize: '0.75rem', fontWeight: 600, border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                <CheckCircle2 size={13} /> Success
            </span>
        );
    };

    const isIpBlocked = (ip) => blockedIps?.some(b => b.ip_address === ip);

    return (
        <AdminLayout>
            <Head title="Security Audit & Access Control" />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <ShieldCheck size={28} color={ACCENT} /> Security Audit &amp; Brute-Force Monitor
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                        Track user logins, identify failed password attempts, honeypot bot traps, and manage IP firewall rules.
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Attempts</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{stats.total_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                    <div style={{ color: '#f97316', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Failed Logins</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f97316', marginTop: '0.25rem' }}>{stats.failed_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                    <div style={{ color: '#eab308', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Locked Out</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#eab308', marginTop: '0.25rem' }}>{stats.locked_attempts}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                    <div style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Bots Flagged</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ef4444', marginTop: '0.25rem' }}>{stats.bot_suspected}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                    <div style={{ color: ACCENT, fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Blocked IPs</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: ACCENT, marginTop: '0.25rem' }}>{stats.blocked_ips}</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <button
                    onClick={() => setSelectedTab('audit')}
                    style={{
                        padding: '0.75rem 1.25rem', background: 'none', border: 'none',
                        borderBottom: selectedTab === 'audit' ? `2px solid ${ACCENT}` : '2px solid transparent',
                        color: selectedTab === 'audit' ? ACCENT : 'var(--text-secondary)',
                        fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem'
                    }}
                >
                    🔍 Login Audit Trail ({attempts?.total || 0})
                </button>
                <button
                    onClick={() => setSelectedTab('blocked')}
                    style={{
                        padding: '0.75rem 1.25rem', background: 'none', border: 'none',
                        borderBottom: selectedTab === 'blocked' ? `2px solid ${ACCENT}` : '2px solid transparent',
                        color: selectedTab === 'blocked' ? ACCENT : 'var(--text-secondary)',
                        fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem'
                    }}
                >
                    🚫 Blocked IPs ({blockedIps?.length || 0})
                </button>
            </div>

            {selectedTab === 'audit' && (
                <>
                    {/* Search & Filter */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem', flex: 1, minWidth: '280px' }}>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by User Name, Email, IP address, City, Country..."
                                style={{
                                    flex: 1, padding: '0.6rem 1rem', background: 'var(--bg-card)',
                                    border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '0.88rem'
                                }}
                            />
                            <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.2rem' }}>
                                Search
                            </button>
                        </form>

                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                            {['', 'success', 'failed', 'locked', 'bot'].map((st) => (
                                <button
                                    key={st}
                                    onClick={() => handleFilterChange(st)}
                                    style={{
                                        padding: '0.45rem 0.85rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600,
                                        cursor: 'pointer', border: '1px solid var(--border-color)',
                                        background: statusFilter === st ? ACCENT : 'var(--bg-card)',
                                        color: statusFilter === st ? '#fff' : 'var(--text-primary)'
                                    }}
                                >
                                    {st === '' ? 'All Status' : st.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Enhanced Audit Trail Table */}
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(0,0,0,0.04)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                        <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                                        <th style={{ padding: '0.85rem 1rem' }}>User &amp; Email</th>
                                        <th style={{ padding: '0.85rem 1rem' }}>Auth Details / Reason</th>
                                        <th style={{ padding: '0.85rem 1rem' }}>IP &amp; Network</th>
                                        <th style={{ padding: '0.85rem 1rem' }}>Location / GPS</th>
                                        <th style={{ padding: '0.85rem 1rem' }}>Timestamp</th>
                                        <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attempts?.data?.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                                                No login attempts recorded matching your search filter.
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
                                                    <td style={{ padding: '0.85rem 1rem' }}>
                                                        {getStatusBadge(attempt.status, attempt.is_bot_suspected)}
                                                    </td>
                                                    <td style={{ padding: '0.85rem 1rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                            <User size={14} color={ACCENT} /> {attempt.user_name || 'Unknown / Guest'}
                                                        </div>
                                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                                                            {attempt.email}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '0.85rem 1rem' }}>
                                                        <span style={{ fontSize: '0.82rem', color: attempt.status === 'success' ? '#22c55e' : '#f97316', fontWeight: 600 }}>
                                                            {attempt.failure_reason || (attempt.status === 'success' ? 'Authenticated' : 'Failed')}
                                                        </span>
                                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '0.1rem' }} title={attempt.user_agent}>
                                                            Agent: {attempt.user_agent || 'Unknown'}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '0.85rem 1rem' }}>
                                                        <code style={{ background: 'rgba(0,0,0,0.06)', padding: '0.2rem 0.4rem', borderRadius: '4px', color: ACCENT, fontWeight: 700 }}>
                                                            {attempt.ip_address}
                                                        </code>
                                                        {attempt.isp && attempt.isp !== 'Unknown' && (
                                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                                                {attempt.isp}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '0.85rem 1rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-primary)' }}>
                                                            <MapPin size={14} color={ACCENT} />
                                                            <span>{attempt.city || 'Unknown'}, {attempt.country || 'Unknown'}</span>
                                                        </div>
                                                        {mapUrl && (
                                                            <a
                                                                href={mapUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                style={{ fontSize: '0.72rem', color: ACCENT, display: 'inline-flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.15rem', fontWeight: 600 }}
                                                            >
                                                                Map Coordinates ({attempt.latitude?.toFixed(3)}, {attempt.longitude?.toFixed(3)}) <ExternalLink size={10} />
                                                            </a>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                                                        {new Date(attempt.created_at).toLocaleString()}
                                                    </td>
                                                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                                                        {isBlocked ? (
                                                            <button
                                                                onClick={() => handleUnblockIp(attempt.ip_address)}
                                                                style={{ padding: '0.35rem 0.75rem', background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                                                            >
                                                                Unblock
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleBlockIp(attempt.ip_address)}
                                                                style={{ padding: '0.35rem 0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}
                                                            >
                                                                <Ban size={12} /> Block IP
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
                            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '0.35rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)' }}>
                                {attempts.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        style={{
                                            padding: '0.4rem 0.75rem', borderRadius: '6px', fontSize: '0.8rem',
                                            textDecoration: 'none',
                                            background: link.active ? ACCENT : 'var(--bg-card)',
                                            color: link.active ? '#fff' : 'var(--text-primary)',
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
                    <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Blocked IP Firewall</h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Blocked IPs are rejected immediately on any authentication request.</p>
                        </div>
                        <button
                            onClick={() => {
                                const ip = window.prompt('Enter IP address to block:');
                                if (ip) handleBlockIp(ip);
                            }}
                            className="btn btn-primary"
                            style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}
                        >
                            + Add IP Block
                        </button>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                        <thead>
                            <tr style={{ background: 'rgba(0,0,0,0.04)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                <th style={{ padding: '0.85rem 1rem' }}>IP Address</th>
                                <th style={{ padding: '0.85rem 1rem' }}>Reason</th>
                                <th style={{ padding: '0.85rem 1rem' }}>Blocked Date</th>
                                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {blockedIps?.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                                        No IP addresses currently blocked.
                                    </td>
                                </tr>
                            ) : (
                                blockedIps?.map((b) => (
                                    <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>
                                            <code style={{ background: 'rgba(0,0,0,0.06)', padding: '0.2rem 0.4rem', borderRadius: '4px', color: '#ef4444' }}>
                                                {b.ip_address}
                                            </code>
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                                            {b.reason || 'Manual block'}
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                                            {new Date(b.created_at).toLocaleString()}
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                                            <button
                                                onClick={() => handleUnblockIp(b.ip_address)}
                                                style={{ padding: '0.3rem 0.65rem', background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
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
