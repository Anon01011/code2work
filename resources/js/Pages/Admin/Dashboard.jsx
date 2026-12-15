import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    LayoutTemplate, Calendar, Mail, Eye, FileText, ShieldCheck, Search,
    Activity, CheckCircle2, AlertTriangle, XCircle, Clock, ArrowRight,
    TrendingUp, Globe, Zap, Star, Users, BarChart3, Settings, Plus,
    ExternalLink, RefreshCw, Shield, Server, Database, Lock, Wifi,
    GraduationCap, BookOpen, UserCheck
} from 'lucide-react';

const ACCENT = 'var(--accent-gold, #ff0000)';

// Health status helpers
const StatusIcon = ({ status }) => {
    if (status === 'good')    return <CheckCircle2 size={14} color="#4ade80" />;
    if (status === 'warning') return <AlertTriangle size={14} color="#facc15" />;
    return <XCircle size={14} color="#f87171" />;
};
const statusColor = (s) => s === 'good' ? '#4ade80' : s === 'warning' ? '#facc15' : '#f87171';
const statusBg    = (s) => s === 'good' ? 'rgba(74,222,128,0.08)' : s === 'warning' ? 'rgba(250,204,21,0.08)' : 'rgba(248,113,113,0.08)';

// Score ring SVG
const ScoreRing = ({ score }) => {
    const r = 32, c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, score));
    const dash = (pct / 100) * c;
    const color = pct >= 75 ? '#4ade80' : pct >= 50 ? '#facc15' : '#f87171';
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <svg width="74" height="74" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r={r} fill="none" stroke="var(--border-color, #e6e4df)" strokeWidth="6" />
                <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="6"
                    strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
                    transform="rotate(-90 40 40)" style={{ transition: 'stroke-dasharray 1s ease' }} />
                <text x="40" y="38" textAnchor="middle" fill="var(--text-primary, #1a1a18)" fontSize="16" fontWeight="800">{pct}</text>
                <text x="40" y="52" textAnchor="middle" fill="var(--text-secondary, #666)" fontSize="7.5" fontWeight="700" letterSpacing="0.05em">SCORE</text>
            </svg>
        </div>
    );
};

// Compact Stat card
const StatCard = ({ icon: Icon, label, value, sub, accent, link }) => (
    <Link href={link || '#'} style={{ textDecoration: 'none', display: 'block' }}>
        <div
            style={{
                background: 'var(--bg-card, #ffffff)',
                border: '1px solid var(--border-color, #e6e4df)',
                borderRadius: '10px',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                position: 'relative',
                overflow: 'hidden'
            }}
            onMouseEnter={e => {
                e.currentTarget.style.borderColor = accent || ACCENT;
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 8px 20px -4px ${accent || ACCENT}18`;
            }}
            onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border-color, #e6e4df)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.02)';
            }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: `${accent || ACCENT}15`, border: `1px solid ${accent || ACCENT}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={17} color={accent || ACCENT} />
                </div>
                {sub && (
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: accent || ACCENT, background: `${accent || ACCENT}12`, border: `1px solid ${accent || ACCENT}25`, padding: '0.15rem 0.55rem', borderRadius: '15px', whiteSpace: 'nowrap' }}>
                        {sub}
                    </span>
                )}
            </div>
            <div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary, #1a1a18)', lineHeight: 1, marginBottom: '0.3rem', fontFamily: 'var(--font-title, "Cormorant Garamond", serif)' }}>
                    {value}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #666)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {label}
                </div>
            </div>
        </div>
    </Link>
);

// Panel card wrapper
const Panel = ({ title, icon: Icon, children, action }) => (
    <div style={{ background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border-color, #e6e4df)', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '0.85rem 1.15rem', borderBottom: '1px solid var(--border-color, #e6e4df)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-secondary, #fcfbfa)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                {Icon && <Icon size={14} color={ACCENT} />}
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-primary, #1a1a18)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{title}</span>
            </div>
            {action}
        </div>
        <div style={{ padding: '1rem 1.15rem', flex: 1 }}>{children}</div>
    </div>
);

export default function Dashboard({ stats, siteHealth, recentInquiries, upcomingEvents, recentActivity, smtpConfigured }) {
    const [healthExpanded, setHealthExpanded] = useState(false);
    const displayed = healthExpanded ? siteHealth : siteHealth?.slice(0, 4);

    return (
        <AdminLayout>
            <Head title="Dashboard" />

            {/* ── Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary, #1a1a18)', margin: 0, lineHeight: 1.2 }}>Dashboard Overview</h1>
                    <p style={{ color: 'var(--text-secondary, #666660)', fontSize: '0.78rem', margin: '0.2rem 0 0 0' }}>Welcome back, Administrator · {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link href="/admin/lms/courses/create" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 0.85rem', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', borderRadius: '6px', textDecoration: 'none', fontWeight: 700, fontSize: '0.75rem' }}>
                        <Plus size={13} /> New Course
                    </Link>
                    <Link href="/admin/lms/instructors/create" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 0.85rem', background: 'transparent', color: ACCENT, border: `1px solid ${ACCENT}`, borderRadius: '6px', textDecoration: 'none', fontWeight: 600, fontSize: '0.75rem' }}>
                        <Plus size={13} /> New Instructor
                    </Link>
                    <Link href="/admin/pages/create" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 0.85rem', background: 'transparent', color: 'var(--text-primary, #1a1a18)', border: '1px solid var(--border-color, #e6e4df)', borderRadius: '6px', textDecoration: 'none', fontWeight: 600, fontSize: '0.75rem' }}>
                        <Plus size={13} /> New Page
                    </Link>
                </div>
            </div>

            {/* ── Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.85rem', marginBottom: '0.9rem' }}>
                <StatCard icon={GraduationCap} label="LMS Courses"     value={stats.totalCourses ?? 0}     sub={`${stats.publishedCourses ?? 0} published`} accent="var(--accent-gold)" link="/admin/lms/courses" />
                <StatCard icon={UserCheck}     label="Instructors"     value={stats.totalInstructors ?? 0} sub={`${stats.activeInstructors ?? 0} active`}    accent="#6366f1"    link="/admin/lms/instructors" />
                <StatCard icon={Users}         label="Students"        value={stats.totalStudents ?? 0}    sub="enrolled learners"                           accent="#0284c7"    link="/admin/lms/students" />
                <StatCard icon={BookOpen}      label="Grading Queue"   value={stats.pendingSubmissions ?? 0} sub="pending review"                           accent="#f59e0b"    link="/admin/lms/assignments" />
                <StatCard icon={FileText}      label="Total Pages"     value={stats.totalPages}            sub="CMS pages"                                   accent="#818cf8"    link="/admin/pages" />
                <StatCard icon={Mail}          label="Inquiries"       value={stats.totalInquiries}        sub={`${stats.unreadInquiries} unread`}            accent="#34d399"    link="/admin/inquiries" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
                <StatCard icon={Calendar} label="Total Events"     value={stats.totalEvents}     sub={`${stats.publishedEvents} active`}     accent={ACCENT}     link="/admin/events" />
                <StatCard icon={Eye}      label="Upcoming Events"  value={stats.upcomingEvents}  sub="scheduled"                              accent="#fb923c"    link="/admin/events" />
                <StatCard icon={Search}   label="SEO Coverage"     value={`${stats.totalPages > 0 ? Math.round(((stats.totalPublishedPages - stats.pagesMissingMeta) / Math.max(1, stats.totalPublishedPages)) * 100) : 100}%`} sub={stats.pagesMissingMeta > 0 ? `${stats.pagesMissingMeta} missing` : 'Optimal'} accent={stats.pagesMissingMeta > 0 ? '#f87171' : '#4ade80'} link="/admin/pages" />
            </div>

            {/* ── Main Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>

                {/* Site Health */}
                <Panel title="Site Health Audit" icon={ShieldCheck}
                    action={
                        <ScoreRing score={stats.healthScore} />
                    }>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {displayed?.map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.45rem 0.65rem', background: statusBg(item.status), borderRadius: '6px', border: `1px solid ${statusColor(item.status)}20` }}>
                                <StatusIcon status={item.status} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.76rem', color: 'var(--text-primary, #1a1a18)', fontWeight: 600 }}>{item.label}</div>
                                    <div style={{ fontSize: '0.66rem', color: 'var(--text-secondary, #555550)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.detail}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {siteHealth?.length > 4 && (
                        <button type="button" onClick={() => setHealthExpanded(!healthExpanded)}
                            style={{ marginTop: '0.65rem', fontSize: '0.7rem', color: ACCENT, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                            {healthExpanded ? '↑ Show concise' : `↓ Show ${siteHealth.length - 4} additional checks`}
                        </button>
                    )}
                </Panel>

                {/* Recent Activity */}
                <Panel title="Recent Activity" icon={Activity}>
                    {recentActivity && recentActivity.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            {recentActivity.map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.35rem 0' }}>
                                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: item.type === 'event' ? 'var(--accent-gold-subtle)' : 'rgba(129,140,248,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        {item.type === 'event' ? <Calendar size={13} color={ACCENT} /> : <FileText size={13} color="#818cf8" />}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <Link href={item.link} style={{ textDecoration: 'none', color: 'var(--text-primary, #1a1a18)', fontSize: '0.78rem', fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</Link>
                                        <div style={{ fontSize: '0.66rem', color: 'var(--text-secondary, #666)' }}>{item.type} · {new Date(item.time).toLocaleDateString()}</div>
                                    </div>
                                    <span style={{ fontSize: '0.6rem', padding: '0.12rem 0.4rem', background: item.status === 'published' ? 'rgba(74,222,128,0.1)' : 'rgba(250,204,21,0.1)', color: item.status === 'published' ? '#4ade80' : '#facc15', borderRadius: '3px', textTransform: 'uppercase', fontWeight: 700 }}>{item.status}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-secondary, #666)', fontSize: '0.78rem', margin: 0 }}>No recent activity recorded.</p>
                    )}
                </Panel>
            </div>

            {/* ── Bottom Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

                {/* Recent Inquiries */}
                <Panel title="Recent Inquiries" icon={Mail}
                    action={<Link href="/admin/inquiries" style={{ fontSize: '0.7rem', color: ACCENT, textDecoration: 'none', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>All <ArrowRight size={11} /></Link>}>
                    {recentInquiries && recentInquiries.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            {recentInquiries.map((inq) => (
                                <div key={inq.id} style={{ paddingBottom: '0.55rem', borderBottom: '1px solid var(--border-color, #e6e4df)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.15rem' }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary, #1a1a18)', fontSize: '0.78rem' }}>{inq.name}</span>
                                        <span style={{ fontSize: '0.58rem', padding: '0.1rem 0.35rem', borderRadius: '3px', fontWeight: 700, background: inq.status === 'unread' ? 'rgba(250,204,21,0.1)' : 'rgba(74,222,128,0.1)', color: inq.status === 'unread' ? '#facc15' : '#4ade80', textTransform: 'uppercase' }}>{inq.status}</span>
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: ACCENT, marginBottom: '0.1rem', fontWeight: 600 }}>{inq.subject}</div>
                                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary, #666)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{inq.message}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-secondary, #666)', fontSize: '0.78rem', margin: 0 }}>No inquiries received yet.</p>
                    )}
                </Panel>

                {/* Quick Actions & System Status */}
                <Panel title="Quick Actions & Control" icon={Zap}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        {[
                            { label: 'Courses',       icon: GraduationCap, href: '/admin/lms/courses',     color: ACCENT },
                            { label: 'Instructors',   icon: UserCheck,     href: '/admin/lms/instructors', color: '#6366f1' },
                            { label: 'Students',      icon: Users,         href: '/admin/lms/students',    color: '#0284c7' },
                            { label: 'Inquiries',     icon: Mail,          href: '/admin/inquiries',         color: '#34d399' },
                            { label: 'Settings',      icon: Settings,      href: '/admin/settings',          color: '#94a3b8' },
                            { label: 'Public Site',   icon: ExternalLink,  href: '/',                      color: ACCENT, target: '_blank' },
                        ].map(({ label, icon: Icon, href, color, target }) => (
                            <Link key={label} href={href} target={target}
                                style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', padding: '0.55rem 0.75rem', background: 'var(--bg-secondary, #f8f6f0)', border: '1px solid var(--border-color, #e6e4df)', borderRadius: '6px', textDecoration: 'none', color: 'var(--text-primary, #1a1a18)', fontSize: '0.75rem', fontWeight: 600, transition: 'all 0.18s' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.color = color; e.currentTarget.style.background = `${color}12`; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color, #e6e4df)'; e.currentTarget.style.color = 'var(--text-primary, #1a1a18)'; e.currentTarget.style.background = 'var(--bg-secondary, #f8f6f0)'; }}>
                                <Icon size={13} color={color} />
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* SMTP Warning Pill */}
                    {!smtpConfigured && (
                        <div style={{ padding: '0.5rem 0.75rem', background: 'rgba(250,204,21,0.08)', border: '1px solid rgba(250,204,21,0.25)', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <AlertTriangle size={13} color="#facc15" />
                            <span style={{ fontSize: '0.7rem', color: '#facc15', flex: 1 }}>SMTP Mail Not Configured</span>
                            <Link href="/admin/settings?tab=email" style={{ fontSize: '0.7rem', color: ACCENT, textDecoration: 'underline', fontWeight: 700 }}>Setup</Link>
                        </div>
                    )}
                </Panel>
            </div>
        </AdminLayout>
    );
}
