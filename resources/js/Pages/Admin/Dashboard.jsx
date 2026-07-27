import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    LayoutTemplate, Calendar, Mail, Eye, FileText, ShieldCheck, Search,
    Activity, CheckCircle2, AlertTriangle, XCircle, Clock, ArrowRight,
    TrendingUp, Globe, Zap, Star, Users, BarChart3, Settings, Plus,
    ExternalLink, RefreshCw, Shield, Server, Database, Lock, Wifi
} from 'lucide-react';

const ACCENT = '#c5a880';

// Health status helpers
const StatusIcon = ({ status }) => {
    if (status === 'good')    return <CheckCircle2 size={15} color="#4ade80" />;
    if (status === 'warning') return <AlertTriangle size={15} color="#facc15" />;
    return <XCircle size={15} color="#f87171" />;
};
const statusColor = (s) => s === 'good' ? '#4ade80' : s === 'warning' ? '#facc15' : '#f87171';
const statusBg    = (s) => s === 'good' ? 'rgba(74,222,128,0.06)' : s === 'warning' ? 'rgba(250,204,21,0.06)' : 'rgba(248,113,113,0.06)';

// Score ring SVG
const ScoreRing = ({ score }) => {
    const r = 38, c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, score));
    const dash = (pct / 100) * c;
    const color = pct >= 75 ? '#4ade80' : pct >= 50 ? '#facc15' : '#f87171';
    return (
        <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={r} fill="none" stroke="#2a2a28" strokeWidth="8" />
            <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="8"
                strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
                transform="rotate(-90 50 50)" style={{ transition: 'stroke-dasharray 1s ease' }} />
            <text x="50" y="45" textAnchor="middle" fill={color} fontSize="20" fontWeight="700">{pct}</text>
            <text x="50" y="62" textAnchor="middle" fill="#666" fontSize="9" textLength="30">SCORE</text>
        </svg>
    );
};

// Stat card
const StatCard = ({ icon: Icon, label, value, sub, accent, link }) => (
    <Link href={link || '#'} style={{ textDecoration: 'none' }}>
        <div style={{ background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border-color, #e6e4df)', borderRadius: '10px', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1.1rem', transition: 'all 0.2s', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = accent || ACCENT}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color, #e6e4df)'}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: `${accent || ACCENT}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} color={accent || ACCENT} />
            </div>
            <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary, #1a1a18)', lineHeight: 1.1 }}>{value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #666)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</div>
                {sub && <div style={{ fontSize: '0.7rem', color: accent || ACCENT, marginTop: '0.15rem' }}>{sub}</div>}
            </div>
        </div>
    </Link>
);

// Panel card wrapper
const Panel = ({ title, icon: Icon, children, action }) => (
    <div style={{ background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border-color, #e6e4df)', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color, #e6e4df)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {Icon && <Icon size={15} color={ACCENT} />}
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary, #1a1a18)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{title}</span>
            </div>
            {action}
        </div>
        <div style={{ padding: '1rem 1.25rem' }}>{children}</div>
    </div>
);

export default function Dashboard({ stats, siteHealth, recentInquiries, upcomingEvents, recentActivity, smtpConfigured }) {
    const [healthExpanded, setHealthExpanded] = useState(false);
    const displayed = healthExpanded ? siteHealth : siteHealth?.slice(0, 4);

    return (
        <AdminLayout>
            <Head title="Dashboard" />

            {/* ── Page header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary, #1a1a18)', marginBottom: '0.25rem' }}>Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary, #555550)', fontSize: '0.82rem' }}>Welcome back, Administrator · {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <Link href="/admin/events/create" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: ACCENT, color: '#111', borderRadius: '6px', textDecoration: 'none', fontWeight: 700, fontSize: '0.8rem' }}>
                        <Plus size={14} /> New Event
                    </Link>
                    <Link href="/admin/pages/create" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: 'transparent', color: ACCENT, border: `1px solid ${ACCENT}`, borderRadius: '6px', textDecoration: 'none', fontWeight: 600, fontSize: '0.8rem' }}>
                        <Plus size={14} /> New Page
                    </Link>
                </div>
            </div>

            {/* ── Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', marginBottom: '1.75rem' }}>
                <StatCard icon={Calendar} label="Total Events"     value={stats.totalEvents}     sub={`${stats.publishedEvents} published`}  accent={ACCENT}     link="/admin/events" />
                <StatCard icon={FileText} label="Total Pages"      value={stats.totalPages}      sub="CMS pages"                              accent="#818cf8"    link="/admin/pages" />
                <StatCard icon={Mail}     label="Inquiries"        value={stats.totalInquiries}  sub={`${stats.unreadInquiries} unread`}      accent="#34d399"    link="/admin/inquiries" />
                <StatCard icon={Eye}      label="Upcoming Events"  value={stats.upcomingEvents}  sub="scheduled"                              accent="#fb923c"    link="/admin/events" />
                <StatCard icon={Search}   label="SEO Gaps"         value={stats.pagesMissingMeta} sub="pages missing meta"                   accent={stats.pagesMissingMeta > 0 ? '#f87171' : '#4ade80'} link="/admin/pages" />
            </div>

            {/* ── Main grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>

                {/* Site Health */}
                <Panel title="Site Health" icon={ShieldCheck}
                    action={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <ScoreRing score={stats.healthScore} />
                        </div>
                    }>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {displayed?.map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.55rem 0.75rem', background: statusBg(item.status), borderRadius: '6px', border: `1px solid ${statusColor(item.status)}22` }}>
                                <StatusIcon status={item.status} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-primary, #1a1a18)', fontWeight: 600 }}>{item.label}</div>
                                    <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary, #555550)' }}>{item.detail}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {siteHealth?.length > 4 && (
                        <button type="button" onClick={() => setHealthExpanded(!healthExpanded)}
                            style={{ marginTop: '0.75rem', fontSize: '0.73rem', color: ACCENT, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            {healthExpanded ? '↑ Show less' : `↓ Show ${siteHealth.length - 4} more checks`}
                        </button>
                    )}
                </Panel>

                {/* Recent Activity */}
                <Panel title="Recent Activity" icon={Activity}>
                    {recentActivity && recentActivity.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                            {recentActivity.map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: item.type === 'event' ? 'rgba(197,168,128,0.1)' : 'rgba(129,140,248,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        {item.type === 'event' ? <Calendar size={14} color={ACCENT} /> : <FileText size={14} color="#818cf8" />}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <Link href={item.link} style={{ textDecoration: 'none', color: 'var(--text-primary, #1a1a18)', fontSize: '0.8rem', fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</Link>
                                        <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary, #555550)' }}>{item.type} · {new Date(item.time).toLocaleDateString()}</div>
                                    </div>
                                    <span style={{ fontSize: '0.62rem', padding: '0.15rem 0.4rem', background: item.status === 'published' ? 'rgba(74,222,128,0.1)' : 'rgba(250,204,21,0.1)', color: item.status === 'published' ? '#4ade80' : '#facc15', borderRadius: '3px', textTransform: 'uppercase', fontWeight: 600 }}>{item.status}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-secondary, #555550)', fontSize: '0.82rem' }}>No recent activity.</p>
                    )}
                </Panel>
            </div>

            {/* ── Bottom grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>

                {/* Recent Inquiries */}
                <Panel title="Recent Inquiries" icon={Mail}
                    action={<Link href="/admin/inquiries" style={{ fontSize: '0.72rem', color: ACCENT, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>View all <ArrowRight size={12} /></Link>}>
                    {recentInquiries && recentInquiries.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {recentInquiries.map((inq) => (
                                <div key={inq.id} style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color, #e6e4df)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary, #1a1a18)', fontSize: '0.82rem' }}>{inq.name}</span>
                                        <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', borderRadius: '3px', fontWeight: 700, background: inq.status === 'unread' ? 'rgba(250,204,21,0.1)' : 'rgba(74,222,128,0.1)', color: inq.status === 'unread' ? '#facc15' : '#4ade80', textTransform: 'uppercase' }}>{inq.status}</span>
                                    </div>
                                    <div style={{ fontSize: '0.72rem', color: ACCENT, marginBottom: '0.1rem' }}>{inq.subject}</div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #555550)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{inq.message}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-secondary, #555550)', fontSize: '0.82rem' }}>No inquiries received yet.</p>
                    )}
                </Panel>

                {/* Upcoming Events */}
                <Panel title="Upcoming Events" icon={Calendar}
                    action={<Link href="/admin/events" style={{ fontSize: '0.72rem', color: ACCENT, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>Manage <ArrowRight size={12} /></Link>}>
                    {upcomingEvents && upcomingEvents.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                            {upcomingEvents.map((evt) => (
                                <div key={evt.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ width: '36px', height: '36px', background: 'rgba(197,168,128,0.08)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: ACCENT, lineHeight: 1 }}>{new Date(evt.event_date).getDate()}</span>
                                        <span style={{ fontSize: '0.5rem', color: 'var(--text-secondary, #555550)', textTransform: 'uppercase' }}>{new Date(evt.event_date).toLocaleString('default', { month: 'short' })}</span>
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <Link href={`/admin/events/${evt.id}/edit`} style={{ textDecoration: 'none', color: 'var(--text-primary, #1a1a18)', fontSize: '0.8rem', fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{evt.title}</Link>
                                        <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary, #555550)' }}>{evt.location || 'No location set'}</div>
                                    </div>
                                    <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', borderRadius: '3px', background: evt.status === 'published' ? 'rgba(74,222,128,0.1)' : 'rgba(250,204,21,0.1)', color: evt.status === 'published' ? '#4ade80' : '#facc15', fontWeight: 700, textTransform: 'uppercase' }}>{evt.status}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-secondary, #555550)', fontSize: '0.82rem' }}>No upcoming events scheduled.</p>
                    )}
                </Panel>
            </div>

            {/* ── SEO Overview + Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

                {/* SEO Overview */}
                <Panel title="SEO Overview" icon={Search}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        {[
                            { label: 'Total CMS Pages',         value: stats.totalPages,           color: 'var(--text-primary, #1a1a18)' },
                            { label: 'Pages with Meta Tags',    value: stats.totalPublishedPages - stats.pagesMissingMeta, color: '#4ade80' },
                            { label: 'Pages Missing Meta',      value: stats.pagesMissingMeta,     color: stats.pagesMissingMeta > 0 ? '#f87171' : '#4ade80' },
                        ].map((row, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #555550)' }}>{row.label}</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: row.color }}>{row.value}</span>
                            </div>
                        ))}
                        <div style={{ marginTop: '0.5rem', height: '6px', background: 'var(--border-color, #e6e4df)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${stats.totalPages > 0 ? Math.round(((stats.totalPublishedPages - stats.pagesMissingMeta) / stats.totalPublishedPages) * 100) : 0}%`, background: stats.pagesMissingMeta === 0 ? '#4ade80' : ACCENT, borderRadius: '3px', transition: 'width 0.6s ease' }} />
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #555550)', textAlign: 'right' }}>
                            {stats.totalPages > 0 ? Math.round(((stats.totalPublishedPages - stats.pagesMissingMeta) / Math.max(1, stats.totalPublishedPages)) * 100) : 0}% SEO coverage
                        </div>
                        {stats.pagesMissingMeta > 0 && (
                            <Link href="/admin/pages" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.75rem', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: '6px', color: '#f87171', textDecoration: 'none', fontSize: '0.75rem', fontWeight: 600 }}>
                                <AlertTriangle size={13} /> Fix {stats.pagesMissingMeta} page(s) missing meta
                            </Link>
                        )}
                    </div>
                </Panel>

                {/* Quick Actions */}
                <Panel title="Quick Actions" icon={Zap}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                        {[
                            { label: 'New Event',     icon: Calendar,      href: '/admin/events/create',  color: ACCENT   },
                            { label: 'New Page',      icon: FileText,      href: '/admin/pages/create',   color: '#818cf8' },
                            { label: 'View Inquiries',icon: Mail,          href: '/admin/inquiries',      color: '#34d399' },
                            { label: 'Manage Menus',  icon: LayoutTemplate,href: '/admin/menus',          color: '#fb923c' },
                            { label: 'Settings',      icon: Settings,      href: '/admin/settings',       color: '#94a3b8' },
                            { label: 'View Site',     icon: ExternalLink,  href: '/',      color: '#0284c7', target: '_blank' },
                        ].map(({ label, icon: Icon, href, color, target }) => (
                            <Link key={label} href={href} target={target}
                                style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.65rem 0.85rem', background: 'var(--bg-secondary, #f8f6f0)', border: '1px solid var(--border-color, #e6e4df)', borderRadius: '7px', textDecoration: 'none', color: 'var(--text-primary, #1a1a18)', fontSize: '0.78rem', fontWeight: 600, transition: 'all 0.18s' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.color = color; e.currentTarget.style.background = `${color}15`; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color, #e6e4df)'; e.currentTarget.style.color = 'var(--text-primary, #1a1a18)'; e.currentTarget.style.background = 'var(--bg-secondary, #f8f6f0)'; }}>
                                <Icon size={14} color={color} />
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* SMTP warning */}
                    {!smtpConfigured && (
                        <div style={{ marginTop: '1rem', padding: '0.65rem 0.85rem', background: 'rgba(250,204,21,0.06)', border: '1px solid rgba(250,204,21,0.2)', borderRadius: '7px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <AlertTriangle size={13} color="#facc15" />
                            <span style={{ fontSize: '0.73rem', color: '#facc15' }}>SMTP not configured —</span>
                            <Link href="/admin/settings?tab=email" style={{ fontSize: '0.73rem', color: ACCENT, textDecoration: 'underline' }}>Configure now</Link>
                        </div>
                    )}
                </Panel>
            </div>
        </AdminLayout>
    );
}
