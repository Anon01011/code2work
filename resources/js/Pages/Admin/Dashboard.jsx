import React, { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Users, BookOpen, GraduationCap, Award, DollarSign,
    MessageSquare, Calendar, ShieldAlert, TrendingUp, TrendingDown,
    RefreshCw, ArrowUpRight, Layers, CreditCard, Activity,
    ShoppingCart, Filter, CheckCircle2, AlertTriangle, ShieldCheck,
    SlidersHorizontal, X, Lock, KeyRound, Bot, FileText, Image as ImageIcon,
    Globe, Mail, ClipboardCheck, FolderGit2, Radio
} from 'lucide-react';

const ACCENT = 'var(--accent-gold, #ff0000)';
const ACCENT_TEXT = 'var(--btn-primary-text, #ffffff)';

const cardStyle = {
    background: 'var(--bg-card, #ffffff)',
    border: '1px solid var(--border-color, #e2e8f0)',
    borderRadius: '14px',
    padding: '1.15rem',
    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
};

function formatCurrency(amount, currency = 'INR') {
    const val = Number(amount || 0);
    try {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency,
            maximumFractionDigits: val % 1 === 0 ? 0 : 2,
        }).format(val);
    } catch {
        return `${currency} ${val.toLocaleString()}`;
    }
}

function TrendPill({ value }) {
    if (value === null || value === undefined) return null;
    const positive = Number(value) >= 0;
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.2rem',
            padding: '0.16rem 0.48rem', borderRadius: '999px',
            fontSize: '0.7rem', fontWeight: 700,
            background: positive ? '#ecfdf5' : '#fef2f2',
            color: positive ? '#059669' : '#dc2626',
            border: `1px solid ${positive ? '#a7f3d0' : '#fecaca'}`,
        }}>
            {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {positive ? '+' : ''}{value}%
        </span>
    );
}

function TimeSeriesChart({ data, metric, currency }) {
    const [hoveredIdx, setHoveredIdx] = useState(null);

    if (!Array.isArray(data) || data.length === 0) {
        return (
            <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                No activity recorded within the selected date window.
            </div>
        );
    }

    const values = data.map((d) => Number(d[metric] || 0));
    const maxVal = Math.max(1, ...values);
    const width = 680;
    const height = 210;
    const padX = 36;
    const padTop = 18;
    const padBottom = 32;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const points = data.map((d, i) => {
        const x = data.length === 1 ? padX + plotW / 2 : padX + (i / (data.length - 1)) * plotW;
        const y = padTop + plotH - (Number(d[metric] || 0) / maxVal) * plotH;
        return { x, y, ...d, val: Number(d[metric] || 0) };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

    const gridSteps = [0, 0.5, 1];
    const labelStride = Math.max(1, Math.ceil(data.length / 7));

    return (
        <div style={{ position: 'relative' }}>
            <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
                <defs>
                    <linearGradient id="c2wChartAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent-gold, #ff0000)" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="var(--accent-gold, #ff0000)" stopOpacity="0.01" />
                    </linearGradient>
                </defs>

                {gridSteps.map((step) => {
                    const gy = padTop + plotH - step * plotH;
                    const gridVal = Math.round(step * maxVal);
                    return (
                        <g key={step}>
                            <line x1={padX} y1={gy} x2={width - padX} y2={gy} stroke="var(--border-color, #e2e8f0)" strokeDasharray="3 3" />
                            <text x={padX - 8} y={gy + 4} textAnchor="end" fontSize="10" fill="var(--text-secondary, #64748b)">
                                {metric === 'revenue' && gridVal >= 1000 ? `${Math.round(gridVal / 100) / 10}k` : gridVal}
                            </text>
                        </g>
                    );
                })}

                {points.length > 1 && <path d={areaPath} fill="url(#c2wChartAreaGrad)" />}
                {points.length > 1 && (
                    <path d={linePath} fill="none" stroke={ACCENT} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                )}

                {points.map((p, idx) => (
                    <g key={p.key || idx} onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)} style={{ cursor: 'pointer' }}>
                        <rect
                            x={p.x - Math.max(8, plotW / (data.length * 2))}
                            y={padTop}
                            width={Math.max(16, plotW / Math.max(1, data.length))}
                            height={plotH}
                            fill="transparent"
                        />
                        {(hoveredIdx === idx || data.length <= 14 || p.val > 0) && (
                            <circle
                                cx={p.x}
                                cy={p.y}
                                r={hoveredIdx === idx ? 5.5 : 3.4}
                                fill={hoveredIdx === idx ? ACCENT : '#ffffff'}
                                stroke={ACCENT}
                                strokeWidth="2.2"
                            />
                        )}
                        {(idx % labelStride === 0 || idx === data.length - 1) && (
                            <text x={p.x} y={height - 8} textAnchor="middle" fontSize="10" fill="var(--text-secondary, #64748b)">
                                {p.label}
                            </text>
                        )}
                    </g>
                ))}
            </svg>

            {hoveredIdx !== null && points[hoveredIdx] && (
                <div style={{
                    position: 'absolute', top: '6px', right: '8px',
                    background: '#0f172a', color: '#ffffff',
                    padding: '0.42rem 0.72rem', borderRadius: '8px',
                    fontSize: '0.74rem', fontWeight: 700, pointerEvents: 'none',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
                }}>
                    <span style={{ color: '#cbd5e1', marginRight: '0.45rem' }}>{points[hoveredIdx].label}:</span>
                    {metric === 'revenue'
                        ? formatCurrency(points[hoveredIdx].val, currency)
                    : `${points[hoveredIdx].val} ${metric.replace('_', ' ')}`}
                </div>
            )}
        </div>
    );
}

const DASHBOARD_SECTION_TOGGLES = [
    { key: 'dashboard_show_kpis', label: 'Core KPI Summary Cards', desc: 'Students, Courses, Enrollments, Revenue, Payments, Certificates & Inquiries.' },
    { key: 'dashboard_show_action_queue', label: 'Action Queue Strip', desc: 'Pending offline payments, ungraded submissions, project reviews & unread inquiries.' },
    { key: 'dashboard_show_security_tracker', label: 'Live Security & Threat Monitor', desc: 'Failed/locked logins, bots, blocked IPs, active OTPs & posture health checks.' },
    { key: 'dashboard_show_live_trackers', label: 'All-Modules Live Trackers', desc: 'LMS metrics, cart recovery funnel, CMS pages, blog, newsletter, media & SEO status.' },
    { key: 'dashboard_show_charts', label: 'Growth & Revenue Charts', desc: 'Interactive SVG time-series trends & payment status breakdown.' },
    { key: 'dashboard_show_courses_events', label: 'Course Popularity & Workshops', desc: 'Top enrolled courses by completion % and upcoming workshop RSVP counts.' },
    { key: 'dashboard_show_activity_feeds', label: 'Live Activity Feed Tabs', desc: 'Enrollments, New Students, Payments, Inquiries, Threats & Admin Audit timeline.' },
];

export default function Dashboard({
    stats = {},
    dashboardConfig = {},
    moduleTrackers = {},
    securityMonitor = {},
    filters = {},
    analytics = {},
    recentStudents = [],
    recentEnrollments = [],
    recentPayments = [],
    recentInquiries = [],
    upcomingEventsList = [],
    recentAdminLogs = [],
    instructorRoster = [],
}) {
    const [activeMetric, setActiveMetric] = useState('enrollments');
    const [activeFeed, setActiveFeed] = useState('enrollments');
    const [customStart, setCustomStart] = useState(filters.start_date || '');
    const [customEnd, setCustomEnd] = useState(filters.end_date || '');
    const [showCustomDates, setShowCustomDates] = useState(filters.range === 'custom');
    const [isLoading, setIsLoading] = useState(false);
    const [customizeOpen, setCustomizeOpen] = useState(false);
    const [savingPrefs, setSavingPrefs] = useState(false);
    const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

    const [prefs, setPrefs] = useState({
        dashboard_show_kpis: dashboardConfig.dashboard_show_kpis || '1',
        dashboard_show_action_queue: dashboardConfig.dashboard_show_action_queue || '1',
        dashboard_show_charts: dashboardConfig.dashboard_show_charts || '1',
        dashboard_show_security_tracker: dashboardConfig.dashboard_show_security_tracker || '1',
        dashboard_show_live_trackers: dashboardConfig.dashboard_show_live_trackers || '1',
        dashboard_show_courses_events: dashboardConfig.dashboard_show_courses_events || '1',
        dashboard_show_activity_feeds: dashboardConfig.dashboard_show_activity_feeds || '1',
        dashboard_auto_refresh_seconds: dashboardConfig.dashboard_auto_refresh_seconds || '0',
        dashboard_default_range: dashboardConfig.dashboard_default_range || '30d',
    });

    useEffect(() => {
        setPrefs({
            dashboard_show_kpis: dashboardConfig.dashboard_show_kpis || '1',
            dashboard_show_action_queue: dashboardConfig.dashboard_show_action_queue || '1',
            dashboard_show_charts: dashboardConfig.dashboard_show_charts || '1',
            dashboard_show_security_tracker: dashboardConfig.dashboard_show_security_tracker || '1',
            dashboard_show_live_trackers: dashboardConfig.dashboard_show_live_trackers || '1',
            dashboard_show_courses_events: dashboardConfig.dashboard_show_courses_events || '1',
            dashboard_show_activity_feeds: dashboardConfig.dashboard_show_activity_feeds || '1',
            dashboard_auto_refresh_seconds: dashboardConfig.dashboard_auto_refresh_seconds || '0',
            dashboard_default_range: dashboardConfig.dashboard_default_range || '30d',
        });
    }, [dashboardConfig]);

    const autoRefreshSec = Number(prefs.dashboard_auto_refresh_seconds || 0);

    useEffect(() => {
        if (!autoRefreshSec || autoRefreshSec < 10) return undefined;
        const id = setInterval(() => {
            router.reload({
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
                },
            });
        }, autoRefreshSec * 1000);
        return () => clearInterval(id);
    }, [autoRefreshSec]);

    const currency = stats.paymentCurrency || 'INR';

    const applyRange = (rangeKey, start = null, end = null) => {
        setIsLoading(true);
        const params = rangeKey === 'custom'
            ? { range: 'custom', start_date: start || customStart, end_date: end || customEnd }
            : { range: rangeKey };
        router.get('/admin', params, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
            },
            onFinish: () => setIsLoading(false),
        });
    };

    const saveDashboardPreferences = (nextPrefs = prefs) => {
        setSavingPrefs(true);
        router.patch('/admin/dashboard/preferences', nextPrefs, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setCustomizeOpen(false),
            onFinish: () => setSavingPrefs(false),
        });
    };

    const rangeButtons = [
        { key: 'today', label: 'Today' },
        { key: '7d', label: 'Last 7 Days' },
        { key: '30d', label: 'Last 30 Days' },
        { key: '90d', label: 'Last 90 Days' },
        { key: 'year', label: 'This Year' },
    ];

    const lms = moduleTrackers.lms || {};
    const learning = moduleTrackers.learning || {};
    const carts = moduleTrackers.carts || {};
    const cms = moduleTrackers.cmsAndMarketing || {};
    const inqEvents = moduleTrackers.inquiriesAndEvents || {};
    const posture = securityMonitor.posture || {};
    const threats = securityMonitor.recentThreatAttempts || [];

    const kpiCards = [
        {
            label: 'Total Students',
            value: stats.totalStudents ?? 0,
            sub: `${stats.activeStudents ?? 0} active • ${stats.inactiveStudents ?? 0} inactive`,
            trend: stats.studentsTrend,
            trendLabel: `+${stats.newStudentsPeriod ?? 0} new in range`,
            href: '/admin/lms/students',
            icon: Users,
            tone: '#2563eb',
        },
        {
            label: 'Courses Catalog',
            value: stats.publishedCourses ?? 0,
            sub: `${stats.totalCourses ?? 0} total (${stats.draftCourses ?? 0} draft)`,
            href: '/admin/lms/courses',
            icon: BookOpen,
            tone: '#7c3aed',
        },
        {
            label: 'Enrollments',
            value: stats.totalEnrollments ?? 0,
            sub: `${stats.activeEnrollments ?? 0} active • ${stats.completedCourses ?? 0} completed`,
            trend: stats.enrollmentsTrend,
            trendLabel: `${stats.avgCompletion ?? 0}% avg completion`,
            href: '/admin/lms/students',
            icon: GraduationCap,
            tone: '#059669',
        },
        {
            label: 'Total Revenue',
            value: formatCurrency(stats.totalRevenue ?? 0, currency),
            sub: `${formatCurrency(stats.periodRevenue ?? 0, currency)} in period • ${stats.successfulPayments ?? 0} paid`,
            trend: stats.revenueTrend,
            href: '/admin/lms/payments',
            icon: DollarSign,
            tone: '#0d9488',
        },
        {
            label: 'Pending Payments',
            value: stats.pendingPayments ?? 0,
            sub: `${stats.abandonedCartCount ?? 0} active cart checkouts`,
            href: '/admin/lms/payments',
            icon: CreditCard,
            tone: '#ea580c',
        },
        {
            label: 'Certificates',
            value: stats.issuedCertificates ?? 0,
            sub: `${stats.pendingCertificates ?? 0} eligible awaiting issuance`,
            href: '/admin/lms/certificates',
            icon: Award,
            tone: '#d97706',
        },
        {
            label: 'Pending Inquiries',
            value: stats.pendingInquiries ?? 0,
            sub: `${stats.totalInquiries ?? 0} total inquiries`,
            trend: stats.inquiriesTrend,
            href: '/admin/inquiries',
            icon: MessageSquare,
            tone: ACCENT,
        },
        {
            label: 'Upcoming Events',
            value: stats.upcomingEvents ?? 0,
            sub: `${stats.workshopRsvpTotal ?? 0} workshop RSVPs`,
            href: '/admin/events',
            icon: Calendar,
            tone: '#0284c7',
        },
    ];

    const actionQueueItems = [
        { label: 'Offline Payment Verifications', count: stats.pendingPayments ?? 0, href: '/admin/lms/payments?status=pending_verification', tone: '#ea580c' },
        { label: 'Installments Due (<=7d / Overdue)', count: stats.installmentsDueCount ?? 0, href: '/admin/lms/installments', tone: '#dc2626' },
        { label: 'Ungraded Assignments', count: lms.pendingSubmissionsCount ?? stats.pendingSubmissions ?? 0, href: '/admin/lms/assignments', tone: '#d97706' },
        { label: 'Pending Project Reviews', count: lms.projectsReviewPending ?? 0, href: '/admin/lms/assignments', tone: '#7c3aed' },
        { label: 'Unread Admissions Inquiries', count: stats.pendingInquiries ?? 0, href: '/admin/inquiries', tone: '#dc2626' },
        { label: 'Incomplete Cart Checkouts', count: (carts.inCartCount ?? 0) + (carts.checkoutStartedCount ?? 0) + (carts.paymentAbandonedCount ?? 0), href: '/admin/lms/cart-checkouts', tone: '#2563eb' },
        { label: 'Unissued Eligible Certificates', count: stats.pendingCertificates ?? 0, href: '/admin/lms/certificates', tone: '#059669' },
    ];

    const paymentStatusMeta = {
        paid: { label: 'Paid & Verified', color: '#059669' },
        pending_verification: { label: 'Pending Verification', color: '#ea580c' },
        created: { label: 'Initiated / Checkout', color: '#2563eb' },
        failed: { label: 'Failed', color: '#dc2626' },
        rejected: { label: 'Rejected', color: '#991b1b' },
    };

    const paymentDist = analytics.paymentDistribution || [];
    const totalPaymentRows = Math.max(1, paymentDist.reduce((acc, row) => acc + Number(row.count || 0), 0));
    const hiddenCount = DASHBOARD_SECTION_TOGGLES.filter((s) => prefs[s.key] === '0').length;

    return (
        <AdminLayout>
            <Head title="Admin Dashboard" />

                {/* Top Header, Live Polling & Date Range Filter Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                    <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.2rem', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: ACCENT }}>
                                    Platform Analytics &amp; Live Operations
                                </span>
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                    padding: '0.12rem 0.5rem', borderRadius: '999px',
                                    background: autoRefreshSec > 0 ? '#ecfdf5' : 'var(--bg-secondary)',
                                    color: autoRefreshSec > 0 ? '#059669' : 'var(--text-secondary)',
                                    border: `1px solid ${autoRefreshSec > 0 ? '#a7f3d0' : 'var(--border-color)'}`,
                                    fontSize: '0.67rem', fontWeight: 700,
                                }}>
                                    <Radio size={11} />
                                    {autoRefreshSec > 0 ? `Live ${autoRefreshSec}s • Synced ${lastSyncedAt}` : `Synced ${lastSyncedAt}`}
                                </span>
                            </div>
                            <h1 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-title)' }}>
                                Executive Dashboard
                            </h1>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0' }}>
                                Real-time LMS, payment, security, and CMS telemetry from {filters.start_date} to {filters.end_date}.
                            </p>
                        </div>

                        {/* Date Filter & Customize Strip */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', background: 'var(--bg-card)', padding: '0.4rem', borderRadius: '11px', border: '1px solid var(--border-color)' }}>
                            <Filter size={14} style={{ color: 'var(--text-secondary)', marginLeft: '0.35rem' }} />
                            {rangeButtons.map((btn) => {
                                const active = filters.range === btn.key && !showCustomDates;
                                return (
                                    <button
                                        key={btn.key}
                                        type="button"
                                        onClick={() => {
                                            setShowCustomDates(false);
                                            applyRange(btn.key);
                                        }}
                                        style={{
                                            padding: '0.38rem 0.72rem', borderRadius: '7px', border: 'none',
                                            background: active ? ACCENT : 'transparent',
                                            color: active ? ACCENT_TEXT : 'var(--text-secondary)',
                                            fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                                        }}
                                    >
                                        {btn.label}
                                    </button>
                                );
                            })}
                            <button
                                type="button"
                                onClick={() => setShowCustomDates((v) => !v)}
                                style={{
                                    padding: '0.38rem 0.72rem', borderRadius: '7px', border: 'none',
                                    background: (showCustomDates || filters.range === 'custom') ? ACCENT : 'transparent',
                                    color: (showCustomDates || filters.range === 'custom') ? ACCENT_TEXT : 'var(--text-secondary)',
                                    fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                                }}
                            >
                                Custom
                            </button>
                            <button
                                type="button"
                                onClick={() => applyRange(filters.range || '30d')}
                                title="Refresh metrics now"
                                style={{
                                    padding: '0.38rem 0.55rem', borderRadius: '7px', border: '1px solid var(--border-color)',
                                    background: 'var(--bg-secondary)', color: 'var(--text-primary)', cursor: 'pointer',
                                    display: 'inline-flex', alignItems: 'center',
                                }}
                            >
                                <RefreshCw size={13} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setCustomizeOpen(true)}
                                style={{
                                    padding: '0.38rem 0.72rem', borderRadius: '7px', border: '1px solid var(--border-color)',
                                    background: 'var(--bg-secondary)', color: 'var(--text-primary)', cursor: 'pointer',
                                    display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700,
                                }}
                            >
                                <SlidersHorizontal size={13} />
                                Customize{hiddenCount > 0 ? ` (${hiddenCount} hidden)` : ''}
                            </button>
                        </div>
                    </div>

                    {showCustomDates && (
                        <div style={{ ...cardStyle, marginBottom: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', padding: '0.85rem 1.1rem' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>Custom Date Range:</span>
                            <input
                                type="date"
                                value={customStart}
                                onChange={(e) => setCustomStart(e.target.value)}
                                style={{ padding: '0.4rem 0.7rem', borderRadius: '7px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.8rem' }}
                            />
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>to</span>
                            <input
                                type="date"
                                value={customEnd}
                                onChange={(e) => setCustomEnd(e.target.value)}
                                style={{ padding: '0.4rem 0.7rem', borderRadius: '7px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.8rem' }}
                            />
                            <button
                                type="button"
                                onClick={() => applyRange('custom', customStart, customEnd)}
                                style={{ padding: '0.42rem 0.95rem', borderRadius: '7px', border: 'none', background: ACCENT, color: ACCENT_TEXT, fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                                Apply Filter
                            </button>
                        </div>
                    )}

                                            {/* ── KPI Summary Grid (Balanced 4x2 Desktop Layout) ── */}
                                            {prefs.dashboard_show_kpis !== '0' && (
                                                <div className="c2w-dash-kpi-grid" style={{ marginBottom: '1.25rem', opacity: isLoading ? 0.65 : 1, transition: 'opacity 0.2s' }}>
                                                    {kpiCards.map((card) => {
                                                        const Icon = card.icon;
                                                        return (
                                                            <Link key={card.label} href={card.href} style={{ textDecoration: 'none', ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.7rem' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                                                                    <div style={{
                                                                        width: '38px', height: '38px', borderRadius: '10px',
                                                                        background: `color-mix(in srgb, ${card.tone} 12%, transparent)`,
                                                                        color: card.tone, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                    }}>
                                                                        <Icon size={18} />
                                                                    </div>
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                                        {card.trend !== undefined && <TrendPill value={card.trend} />}
                                                                        <ArrowUpRight size={14} style={{ color: 'var(--text-secondary)' }} />
                                                                    </div>
                                                                </div>
                                                                    <div>
                                                                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                                                            {card.label}
                                                                        </div>
                                                                        <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.15rem 0', fontFamily: 'var(--font-title)' }}>
                                                                            {card.value}
                                                                        </div>
                                                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                                                            {card.sub}
                                                                        </div>
                                                                        {card.trendLabel && (
                                                                            <div style={{ fontSize: '0.71rem', color: card.tone, fontWeight: 600, marginTop: '0.2rem' }}>
                                                                                {card.trendLabel}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                            </Link>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {/* ── Action Queue Strip ── */}
                                            {prefs.dashboard_show_action_queue !== '0' && (
                                                <div style={{ ...cardStyle, marginBottom: '1.25rem', padding: '0.95rem 1.15rem' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                                            <Activity size={16} style={{ color: ACCENT }} />
                                                            <span>Live Operations &amp; Pending Action Queue</span>
                                                        </div>
                                                        {!posture.storage_linked && (
                                                            <Link href="/admin/settings" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.22rem 0.65rem', borderRadius: '999px', background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309', fontSize: '0.72rem', fontWeight: 700, textDecoration: 'none' }}>
                                                                <AlertTriangle size={12} /> public/storage not linked — fix in Setup
                                                            </Link>
                                                        )}
                                                    </div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.6rem' }}>
                                                        {actionQueueItems.map((item) => (
                                                            <Link
                                                                key={item.label}
                                                                href={item.href}
                                                                style={{
                                                                    textDecoration: 'none', padding: '0.65rem 0.8rem', borderRadius: '10px',
                                                                    background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem',
                                                                }}
                                                            >
                                                                <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>{item.label}</span>
                                                                <span style={{
                                                                    minWidth: '28px', textAlign: 'center', padding: '0.18rem 0.5rem', borderRadius: '999px',
                                                                    fontSize: '0.76rem', fontWeight: 800,
                                                                    background: item.count > 0 ? `color-mix(in srgb, ${item.tone} 14%, transparent)` : 'var(--bg-card)',
                                                                    color: item.count > 0 ? item.tone : 'var(--text-secondary)',
                                                                    border: `1px solid ${item.count > 0 ? `color-mix(in srgb, ${item.tone} 32%, transparent)` : 'var(--border-color)'}`,
                                                                }}>
                                                                    {item.count}
                                                                </span>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ── Charts & Payment Distribution Row ── */}
                                            {prefs.dashboard_show_charts !== '0' && (
                                                <div className="c2w-dash-charts-grid" style={{ marginBottom: '1.25rem' }}>
                                                    <div style={{ ...cardStyle, gridColumn: 'span 1' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                                            <div>
                                                                    <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                                                        Growth, Revenue &amp; Threat Trends
                                                                    </h2>
                                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                                        Real-time time series across {filters.range === 'custom' ? 'custom window' : filters.range}
                                                                    </div>
                                                                    </div>
                                                                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                                                        {[
                                                                            { id: 'enrollments', label: 'Enrollments' },
                                                                            { id: 'registrations', label: 'Students' },
                                                                            { id: 'revenue', label: 'Revenue' },
                                                                            { id: 'inquiries', label: 'Inquiries' },
                                                                            { id: 'failed_logins', label: 'Failed Logins' },
                                                                        ].map((m) => (
                                                                            <button
                                                                                key={m.id}
                                                                                type="button"
                                                                                onClick={() => setActiveMetric(m.id)}
                                                                                style={{
                                                                                    padding: '0.28rem 0.58rem', borderRadius: '6px', border: 'none',
                                                                                    background: activeMetric === m.id ? ACCENT : 'transparent',
                                                                                    color: activeMetric === m.id ? ACCENT_TEXT : 'var(--text-secondary)',
                                                                                    fontSize: '0.71rem', fontWeight: 700, cursor: 'pointer',
                                                                                }}
                                                                            >
                                                                                {m.label}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                </div>

                                                                <TimeSeriesChart data={analytics.timeSeries || []} metric={activeMetric} currency={currency} />
                                                            </div>

                                                            <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.1rem' }}>
                                                                <div>
                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                                                                        <div>
                                                                            <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                                                                Payment Status Distribution
                                                                            </h2>
                                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                                                All-time breakdown of checkout &amp; manual transactions
                                                                            </div>
                                                                        </div>
                                                                        <Link href="/admin/lms/payments" style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>
                                                                            View Ledger
                                                                        </Link>
                                                                    </div>

                                                                        {paymentDist.length === 0 ? (
                                                                            <div style={{ padding: '1.75rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                                                                No payment records yet.
                                                                            </div>
                                                                        ) : (
                                                                            <div style={{ display: 'grid', gap: '0.68rem' }}>
                                                                                {paymentDist.map((row) => {
                                                                                    const meta = paymentStatusMeta[row.status] || { label: row.status, color: '#475569' };
                                                                                    const pct = Math.round((row.count / totalPaymentRows) * 100);
                                                                                    return (
                                                                                        <div key={row.status}>
                                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.28rem' }}>
                                                                                                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{meta.label}</span>
                                                                                                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                                                                                                    {row.count} tx ({pct}%) • {formatCurrency(row.amount, currency)}
                                                                                                </span>
                                                                                            </div>
                                                                                            <div style={{ height: '7px', borderRadius: '999px', background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                                                                                                <div style={{ width: `${pct}%`, height: '100%', background: meta.color, borderRadius: '999px' }} />
                                                                                            </div>
                                                                                        </div>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    <div style={{ paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.55rem' }}>
                                                                        <Link href="/admin/security" style={{ textDecoration: 'none', padding: '0.55rem 0.7rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                            <div style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Failed Logins</div>
                                                                            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: (stats.failedLogins ?? 0) > 0 ? '#ea580c' : 'var(--text-primary)' }}>{stats.failedLogins ?? 0}</div>
                                                                        </Link>
                                                                        <Link href="/admin/security?tab=blocked" style={{ textDecoration: 'none', padding: '0.55rem 0.7rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                            <div style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Blocked IPs</div>
                                                                            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.blockedIpsCount ?? 0}</div>
                                                                        </Link>
                                                                        <Link href="/admin/lms/cart-checkouts" style={{ textDecoration: 'none', padding: '0.55rem 0.7rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                            <div style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Cart Leads</div>
                                                                            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT }}>{stats.abandonedCartCount ?? 0}</div>
                                                                        </Link>
                                                                    </div>
                                                                </div>
                                                            </div>
            )}

                                                            {/* ── Live Security, OTP & Posture Monitor ── */}
                                                            {prefs.dashboard_show_security_tracker !== '0' && (
                                                                <div style={{ ...cardStyle, marginBottom: '1.25rem' }}>
                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                                                                        <div>
                                                                                <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                                                                    <ShieldCheck size={17} style={{ color: ACCENT }} />
                                                                                    Live Security, OTP &amp; Infrastructure Monitor
                                                                                </h2>
                                                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                                                    Real-time authentication telemetry, active OTP challenges, and security configuration posture
                                                                                </div>
                                                                        </div>
                                                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                                                <Link href="/admin/security" className="btn btn-secondary btn-small" style={{ textDecoration: 'none' }}>Security Console</Link>
                                                                                <Link href="/admin/profile" className="btn btn-secondary btn-small" style={{ textDecoration: 'none' }}>Admin Accounts ({securityMonitor.adminAccountsCount ?? 1})</Link>
                                                                            </div>
                                                                        </div>

                                                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.65rem', marginBottom: '1rem' }}>
                                                                            {[
                                                                                { label: 'Successful Logins', val: securityMonitor.successLoginsPeriod ?? 0, tone: '#059669', icon: CheckCircle2 },
                                                                                { label: 'Failed / Locked', val: securityMonitor.failedLoginsPeriod ?? 0, tone: '#dc2626', icon: ShieldAlert },
                                                                                { label: 'Honeypot Bots', val: securityMonitor.botAttemptsPeriod ?? 0, tone: '#ea580c', icon: Bot },
                                                                                { label: 'Blocked IPs', val: securityMonitor.blockedIpsCount ?? 0, tone: '#7c3aed', icon: Lock },
                                                                                { label: 'Active OTP Codes', val: securityMonitor.activeOtpCount ?? 0, tone: '#2563eb', icon: KeyRound },
                                                                                { label: 'Unverified Students', val: securityMonitor.unverifiedStudentsCount ?? 0, tone: '#d97706', icon: Mail },
                                                                            ].map((m) => {
                                                                                const Icon = m.icon;
                                                                                return (
                                                                                    <div key={m.label} style={{ padding: '0.72rem 0.85rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                                                                            <span>{m.label}</span>
                                                                                            <Icon size={13} style={{ color: m.tone }} />
                                                                                        </div>
                                                                                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: m.val > 0 && m.tone === '#dc2626' ? '#dc2626' : 'var(--text-primary)', marginTop: '0.2rem' }}>{m.val}</div>
                                                                                    </div>
                                                                                );
                                                                            })}
                                                                        </div>

                                                                        {/* Posture Pills */}
                                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: threats.length > 0 ? '1rem' : 0 }}>
                                                                            {[
                                                                                { label: posture.custom_admin_slug ? 'Stealth Admin Slug: Active' : 'Admin Path: Default /admin', ok: Boolean(posture.custom_admin_slug) },
                                                                                { label: posture.admin_login_key ? 'Secret Login Key: Active' : 'Secret Login Key: Off', ok: Boolean(posture.admin_login_key) },
                                                                                { label: posture.honeypot_enabled ? 'Bot Honeypot: On' : 'Bot Honeypot: Off', ok: Boolean(posture.honeypot_enabled) },
                                                                                { label: posture.maintenance_mode ? 'Maintenance Mode: ON' : 'Site Live (Maintenance Off)', ok: !posture.maintenance_mode },
                                                                                { label: posture.smtp_configured ? 'SMTP Configured' : 'SMTP Not Set', ok: Boolean(posture.smtp_configured) },
                                                                                { label: posture.storage_linked ? 'Storage Linked' : 'Storage Link Missing', ok: Boolean(posture.storage_linked) },
                                                                                { label: `Razorpay: ${String(posture.razorpay_status || 'disabled').toUpperCase()}`, ok: posture.razorpay_status === 'live' || posture.razorpay_status === 'test' },
                                                                                { label: posture.app_debug ? 'APP_DEBUG: ON (Dev)' : 'APP_DEBUG: OFF', ok: !posture.app_debug },
                                                                            ].map((p) => (
                                                                                <span key={p.label} style={{
                                                                                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                                                                    padding: '0.24rem 0.62rem', borderRadius: '999px', fontSize: '0.71rem', fontWeight: 700,
                                                                                    background: p.ok ? '#ecfdf5' : '#fffbeb',
                                                                                    color: p.ok ? '#059669' : '#b45309',
                                                                                    border: `1px solid ${p.ok ? '#a7f3d0' : '#fde68a'}`,
                                                                                }}>
                                                                                    {p.ok ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                                                                                    {p.label}
                                                                                </span>
                                                                            ))}
                                                                        </div>

                                                                        {threats.length > 0 && (
                                                                            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
                                                                                <div style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                                                                                    Recent Blocked / Failed Login &amp; Bot Events
                                                                                </div>
                                                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.55rem' }}>
                                                                                    {threats.slice(0, 6).map((t) => (
                                                                                        <Link key={t.id} href="/admin/security" style={{ textDecoration: 'none', padding: '0.58rem 0.78rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                                                                            <div style={{ minWidth: 0 }}>
                                                                                                <div style={{ fontSize: '0.79rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                                                    {t.email || 'Unknown user'}
                                                                                                </div>
                                                                                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                                                    {t.ip_address} • {t.location}
                                                                                                </div>
                                                                                            </div>
                                                                                            <span style={{
                                                                                                fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '999px', flexShrink: 0,
                                                                                                background: t.is_bot_suspected || t.status === 'locked' ? '#fef2f2' : '#fff7ed',
                                                                                                color: t.is_bot_suspected || t.status === 'locked' ? '#dc2626' : '#ea580c',
                                                                                            }}>
                                                                                                {t.is_bot_suspected ? 'BOT' : t.status}
                                                                                            </span>
                                                                                        </Link>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
            )}

                                                                    {/* ── Cross-Module Live Trackers (LMS, Cart Recovery, CMS, Learning & Instructors) ── */}
                                                                    {prefs.dashboard_show_live_trackers !== '0' && (
                                                                        <div style={{ display: 'grid', gap: '1.1rem', marginBottom: '1.25rem' }}>
                                                                        <div className="c2w-responsive-3">
                                                                            {/* LMS Modules Tracker */}
                                                                            <div style={cardStyle}>
                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                                                                                    <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                                        <ClipboardCheck size={16} style={{ color: ACCENT }} /> LMS Academic Tracker
                                                                                    </h3>
                                                                                    <Link href="/admin/lms/courses" style={{ fontSize: '0.74rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>Manage</Link>
                                                                                </div>
                                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                                                                                    {[
                                                                                        { label: 'Lessons (Pub/Total)', val: `${lms.publishedLessonsCount ?? 0} / ${lms.lessonsCount ?? 0}`, href: '/admin/lms/courses' },
                                                                                        { label: 'Instructors (Active)', val: `${lms.instructorsActive ?? 0} / ${lms.instructorsTotal ?? 0}`, href: '/admin/lms/instructors' },
                                                                                        { label: 'Materials / Topics', val: `${lms.materialsCount ?? 0} / ${lms.materialTopicsCount ?? 0}`, href: '/admin/lms/materials' },
                                                                                        { label: 'Assignments', val: lms.assignmentsCount ?? 0, href: '/admin/lms/assignments' },
                                                                                        { label: 'Projects (Review)', val: `${lms.projectsReviewPending ?? 0} / ${lms.projectsTotal ?? 0}`, href: '/admin/lms/assignments' },
                                                                                        { label: 'Categories / Certs', val: `${lms.categoriesCount ?? 0} / ${lms.activeCertTemplatesCount ?? 0}`, href: '/admin/lms/categories' },
                                                                                    ].map((row) => (
                                                                                    <Link key={row.label} href={row.href} style={{ textDecoration: 'none', padding: '0.55rem 0.7rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                        <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{row.label}</div>
                                                                                        <div style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.12rem' }}>{row.val}</div>
                                                                                    </Link>
                                                                                    ))}
                                                                                </div>
                                                                            </div>

                                                                            {/* Cart & Checkout Recovery Tracker */}
                                                                            <div style={cardStyle}>
                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                                                                                    <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                                        <ShoppingCart size={16} style={{ color: ACCENT }} /> Cart &amp; Checkout Funnel
                                                                                    </h3>
                                                                                    <Link href="/admin/lms/cart-checkouts" style={{ fontSize: '0.74rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>Recover Leads</Link>
                                                                                </div>
                                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem', marginBottom: '0.65rem' }}>
                                                                                    <div style={{ padding: '0.55rem 0.7rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                        <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Saved in Cart</div>
                                                                                        <div style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>{carts.inCartCount ?? 0}</div>
                                                                                    </div>
                                                                                    <div style={{ padding: '0.55rem 0.7rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                        <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Checkout Started</div>
                                                                                        <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#d97706' }}>{carts.checkoutStartedCount ?? 0}</div>
                                                                                    </div>
                                                                                    <div style={{ padding: '0.55rem 0.7rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                        <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Payment Abandoned</div>
                                                                                        <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#dc2626' }}>{carts.paymentAbandonedCount ?? 0}</div>
                                                                                    </div>
                                                                                    <div style={{ padding: '0.55rem 0.7rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                        <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Converted</div>
                                                                                        <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#059669' }}>{carts.convertedCount ?? 0}</div>
                                                                                    </div>
                                                                                </div>
                                                                                <div style={{ padding: '0.55rem 0.75rem', borderRadius: '8px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem' }}>
                                                                                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Unrecovered Pipeline Value</span>
                                                                                    <strong style={{ color: ACCENT }}>{formatCurrency(carts.unrecoveredValue ?? 0, currency)}</strong>
                                                                                </div>
                                                                            </div>

                                                                            {/* CMS, Blog, Menus, Legal & SEO Tracker */}
                                                                            <div style={cardStyle}>
                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                                                                                    <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                                        <Layers size={16} style={{ color: ACCENT }} /> CMS, Blog, Menus &amp; SEO
                                                                                    </h3>
                                                                                    <Link href="/admin/pages" style={{ fontSize: '0.74rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>Pages</Link>
                                                                                </div>
                                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                                                                                    {[
                                                                                        { label: 'CMS Pages (Pub/Draft)', val: `${cms.pagesPublished ?? 0} / ${cms.pagesDraft ?? 0}`, href: '/admin/pages' },
                                                                                        { label: 'Blog (Pub/Categories)', val: `${cms.blogPublished ?? 0} / ${cms.blogCategoriesCount ?? 0}`, href: '/admin/blog' },
                                                                                        { label: 'Newsletter Subscribers', val: cms.newsletterSubscribers ?? 0, href: '/admin/blog' },
                                                                                        { label: 'Menus / Media Files', val: `${cms.menusCount ?? 0} / ${cms.mediaFilesCount ?? 0}`, href: '/admin/menus' },
                                                                                        { label: 'Legal Policies Active', val: `${cms.legalEnabledCount ?? 0} / ${cms.legalTotalCount ?? 4}`, href: '/admin/settings' },
                                                                                        { label: 'Sitemap XML', val: cms.sitemapExists ? 'Generated' : 'Missing', href: '/admin/seo' },
                                                                                    ].map((row) => (
                                                                                        <Link key={row.label} href={row.href} style={{ textDecoration: 'none', padding: '0.55rem 0.7rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                            <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{row.label}</div>
                                                                                            <div style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.12rem' }}>{row.val}</div>
                                                                                        </Link>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        {/* Learning Velocity & Instructor Coverage Row */}
                                                                        <div className="c2w-responsive-2">
                                                                            <div style={cardStyle}>
                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                                                                    <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                                        <Activity size={16} style={{ color: ACCENT }} /> Student Learning Pulse (Selected Period)
                                                                                    </h3>
                                                                                    <Link href="/admin/lms/students" style={{ fontSize: '0.74rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>Students</Link>
                                                                                </div>
                                                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '0.55rem' }}>
                                                                                    {[
                                                                                        { label: 'Lessons Done', val: learning.lessonsCompletedPeriod ?? 0, tone: '#059669' },
                                                                                        { label: 'Materials Done', val: learning.materialsCompletedPeriod ?? 0, tone: '#2563eb' },
                                                                                        { label: 'Submissions', val: learning.submissionsInPeriod ?? 0, tone: '#d97706' },
                                                                                        { label: 'Certs Issued', val: learning.certificatesPeriod ?? 0, tone: '#7c3aed' },
                                                                                    ].map((metric) => (
                                                                                        <div key={metric.label} style={{ padding: '0.62rem 0.7rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                            <div style={{ fontSize: '0.67rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{metric.label}</div>
                                                                                            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: metric.tone, marginTop: '0.15rem' }}>{metric.val}</div>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            </div>

                                                                            <div style={cardStyle}>
                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                                                                    <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                                        <GraduationCap size={16} style={{ color: ACCENT }} /> Instructor Roster &amp; Course Load
                                                                                    </h3>
                                                                                    <Link href="/admin/lms/instructors" style={{ fontSize: '0.74rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>Instructors</Link>
                                                                                </div>
                                                                                {instructorRoster.length === 0 ? (
                                                                                    <div style={{ padding: '0.9rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No instructors assigned yet.</div>
                                                                                ) : (
                                                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                                                        {instructorRoster.map((inst) => (
                                                                                            <Link key={inst.route_key} href={inst.link} style={{
                                                                                                textDecoration: 'none', padding: '0.45rem 0.72rem', borderRadius: '9px',
                                                                                                background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                                                                                                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                                                                                            }}>
                                                                                                <span style={{ fontSize: '0.79rem', fontWeight: 700, color: 'var(--text-primary)' }}>{inst.name}</span>
                                                                                                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '999px', background: 'var(--accent-gold-subtle)', color: ACCENT }}>
                                                                                                    {inst.courses_count} courses
                                                                                                </span>
                                                                                            </Link>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                        </div>
                                                                    )}

                                                                                {/* ── Course Popularity & Upcoming Events ── */}
                                                                                {prefs.dashboard_show_courses_events !== '0' && (
                                                                                    <div className="c2w-responsive-2" style={{ marginBottom: '1.25rem' }}>
                                                                                        <div style={cardStyle}>
                                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                                                                                                <div>
                                                                                                    <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                                                                                        Course Popularity &amp; Completion
                                                                                                    </h2>
                                                                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                                                                        All-time ranking by live enrollments and learner progress
                                                                                                    </div>
                                                                                                </div>
                                                                                                    <Link href="/admin/lms/courses" style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>
                                                                                                        All Courses
                                                                                                    </Link>
                                                                                            </div>

                        {(analytics.coursePopularity || []).length === 0 ? (
                            <div style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                No courses created yet.
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: '0.72rem' }}>
                                {(analytics.coursePopularity || []).map((course) => (
                                    <Link key={course.route_key} href={`/admin/lms/courses/${course.route_key}/edit`} style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'block' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                                            <span style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--text-primary)' }}>{course.title}</span>
                                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: ACCENT, whiteSpace: 'nowrap' }}>
                                                {course.enrollments} enrolled • {course.avg_progress}% avg
                                            </span>
                                        </div>
                                        <div style={{ height: '6px', borderRadius: '999px', background: 'var(--border-color)', overflow: 'hidden' }}>
                                            <div style={{ width: `${Math.min(100, course.avg_progress)}%`, height: '100%', background: ACCENT, borderRadius: '999px' }} />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <div style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                            <div>
                                <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                    Upcoming Workshops &amp; Events
                                </h2>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    Published schedule and live RSVP demand ({inqEvents.draftEvents ?? 0} drafts)
                                </div>
                            </div>
                            <Link href="/admin/events" style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>
                                Manage Events
                            </Link>
                        </div>

                        {upcomingEventsList.length === 0 ? (
                            <div style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                No upcoming published workshops scheduled.
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: '0.68rem' }}>
                                {upcomingEventsList.map((ev) => (
                                    <Link key={ev.route_key} href={ev.link} style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                                        <div>
                                            <div style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--text-primary)' }}>{ev.title}</div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                                {ev.event_date} {ev.event_time ? `• ${ev.event_time}` : ''} • {ev.mode || 'hybrid'}
                                            </div>
                                        </div>
                                        <span style={{
                                            padding: '0.2rem 0.58rem', borderRadius: '999px',
                                            background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe',
                                            fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap',
                                        }}>
                                            {ev.rsvps}{ev.capacity ? ` / ${ev.capacity}` : ''} RSVPs
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                                                                                            )}

                                                                                                {/* ── Live Activity Feeds with Switcher ── */}
                                                                                                {prefs.dashboard_show_activity_feeds !== '0' && (
                                                                                                    <div style={cardStyle}>
                                                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
                                                                                                                <div>
                                                                                                                        <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                                                                                                            Recent Platform Activity
                                                                                                                        </h2>
                                                                                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                                                                                            Direct jump-links to student profiles, ledgers, inquiries, threat logs, and admin audit trail
                                                                                                                        </div>
                                                                                                                </div>
                                                                                                                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                                                                                                    {[
                                                                                                                        { key: 'enrollments', label: 'Enrollments' },
                                                                                                                        { key: 'students', label: 'New Students' },
                                                                                                                        { key: 'payments', label: 'Payments' },
                                                                                                                        { key: 'inquiries', label: 'Inquiries' },
                                                                                                                        { key: 'threats', label: 'Security Threats' },
                                                                                                                        { key: 'audit', label: 'Admin Audit' },
                                                                                                                    ].map((tab) => (
                                                                                                                        <button
                                                                                                                            key={tab.key}
                                                                                                                            type="button"
                                                                                                                            onClick={() => setActiveFeed(tab.key)}
                                                                                                                            style={{
                                                                                                                                padding: '0.36rem 0.78rem', borderRadius: '8px', fontSize: '0.74rem', fontWeight: 700,
                                                                                                                                border: activeFeed === tab.key ? `1px solid ${ACCENT}` : '1px solid var(--border-color)',
                                                                                                                                background: activeFeed === tab.key ? ACCENT : 'var(--bg-secondary)',
                                                                                                                                color: activeFeed === tab.key ? ACCENT_TEXT : 'var(--text-primary)',
                                                                                                                                cursor: 'pointer',
                                                                                                                            }}
                                                                                                                        >
                                                                                                                            {tab.label}
                                                                                                                        </button>
                                                                                                                    ))}
                                                                                                                </div>
                                                                                                            </div>

                                                                                                                                    {activeFeed === 'enrollments' && (
                                                                                                                                        <div style={{ display: 'grid', gap: '0.55rem' }}>
                                                                                                                                            {recentEnrollments.length === 0 ? (
                                                                                                                                                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>No recent enrollments found.</div>
                                                                                                                                            ) : recentEnrollments.map((item) => (
                                                                                                                                                <Link key={item.route_key} href={item.student_link} style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                                                                                                                                    <div>
                                                                                                                                                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.student_name}</div>
                                                                                                                                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{item.course_title}</div>
                                                                                                                                                    </div>
                                                                                                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                                                                                                                        <span style={{ fontSize: '0.74rem', fontWeight: 700, color: ACCENT }}>{item.progress_percent}% complete</span>
                                                                                                                                                        <span style={{ fontSize: '0.72rem', padding: '0.16rem 0.52rem', borderRadius: '999px', background: item.status === 'completed' ? '#ecfdf5' : '#eff6ff', color: item.status === 'completed' ? '#059669' : '#2563eb', fontWeight: 700 }}>
                                                                                                                                                            {item.status}
                                                                                                                                                        </span>
                                                                                                                                                    </div>
                                                                                                                                                </Link>
                                                                                                                                            ))}
                                                                                                                                        </div>
                                                                                                                                    )}

                                                                                                                                    {activeFeed === 'students' && (
                                                                                                                                        <div style={{ display: 'grid', gap: '0.55rem' }}>
                                                                                                                                            {recentStudents.length === 0 ? (
                                                                                                                                                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>No students registered yet.</div>
                                                                                                                                            ) : recentStudents.map((st) => (
                                                                                                                                                <Link key={st.route_key} href={st.link} style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                                                                                                                                    <div>
                                                                                                                                                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{st.name}</div>
                                                                                                                                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{st.email} • {st.cohort}</div>
                                                                                                                                                    </div>
                                                                                                                                                    <span style={{ fontSize: '0.72rem', padding: '0.16rem 0.52rem', borderRadius: '999px', background: st.verified ? '#ecfdf5' : '#fff7ed', color: st.verified ? '#059669' : '#ea580c', fontWeight: 700 }}>
                                                                                                                                                        {st.verified ? 'Verified Email' : 'Pending Verification'}
                                                                                                                                                    </span>
                                                                                                                                                </Link>
                                                                                                                                            ))}
                                                                                                                                        </div>
                                                                                                                                    )}

                                                                                                                                        {activeFeed === 'payments' && (
                        <div style={{ display: 'grid', gap: '0.55rem' }}>
                            {recentPayments.length === 0 ? (
                                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>No payment transactions yet.</div>
                            ) : recentPayments.map((p) => (
                                <Link key={p.route_key} href={p.link} style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                    <div>
                                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{p.receipt_number} • {p.student_name}</div>
                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{p.course_title} ({p.gateway})</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                        <strong style={{ fontSize: '0.84rem', color: 'var(--text-primary)' }}>{formatCurrency(p.amount, p.currency || currency)}</strong>
                                        <span style={{ fontSize: '0.72rem', padding: '0.16rem 0.52rem', borderRadius: '999px', background: p.status === 'paid' ? '#ecfdf5' : '#fff7ed', color: p.status === 'paid' ? '#059669' : '#ea580c', fontWeight: 700 }}>
                                            {p.status}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                                                                                                                                            {activeFeed === 'inquiries' && (
                                                                                                                                                <div style={{ display: 'grid', gap: '0.55rem' }}>
                                                                                                                                                    {recentInquiries.length === 0 ? (
                                                                                                                                                        <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>No inquiries submitted yet.</div>
                                                                                                                                                    ) : recentInquiries.map((inq) => (
                                                                                                                                                        <Link key={inq.route_key} href={inq.link} style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                                                                                                                                            <div>
                                                                                                                                                                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{inq.name} — {inq.subject || 'Course Inquiry'}</div>
                                                                                                                                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{inq.email}</div>
                                                                                                                                                            </div>
                                                                                                                                                            <span style={{ fontSize: '0.72rem', padding: '0.16rem 0.52rem', borderRadius: '999px', background: inq.status === 'unread' ? '#fef2f2' : '#ecfdf5', color: inq.status === 'unread' ? '#dc2626' : '#059669', fontWeight: 700 }}>
                                                                                                                                                                {inq.status}
                                                                                                                                                            </span>
                                                                                                                                                        </Link>
                                                                                                                                                    ))}
                                                                                                                                                </div>
                    )}

                                                                                                                                                        {activeFeed === 'threats' && (
                                                                                                                                                            <div style={{ display: 'grid', gap: '0.55rem' }}>
                                                                                                                                                                {threats.length === 0 ? (
                                                                                                                                                                    <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>No failed logins or bot traps recorded.</div>
                                                                                                                                                                ) : threats.map((t) => (
                                                                                                                                                                    <Link key={t.id} href="/admin/security" style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                                                                                                                                                        <div>
                                                                                                                                                                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{t.email || 'Unknown target'} — {t.failure_reason}</div>
                                                                                                                                                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>IP {t.ip_address} • {t.location}</div>
                                                                                                                                                                        </div>
                                                                                                                                                                            <span style={{ fontSize: '0.71rem', padding: '0.16rem 0.52rem', borderRadius: '999px', background: '#fef2f2', color: '#dc2626', fontWeight: 700 }}>
                                                                                                                                                                                {t.is_bot_suspected ? 'Bot Suspected' : t.status}
                                                                                                                                                                            </span>
                                                                                                                                                                    </Link>
                                                                                                                                                                ))}
                                                                                                                                                            </div>
                                                                                                                                                        )}

                                                                                                                                                            {activeFeed === 'audit' && (
                                                                                                                                                                <div style={{ display: 'grid', gap: '0.55rem' }}>
                                                                                                                                                                    {recentAdminLogs.length === 0 ? (
                                                                                                                                                                        <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>No administrative audit logs recorded yet.</div>
                                                                                                                                                                    ) : recentAdminLogs.map((log) => (
                                                                                                                                                                        <Link key={log.id} href="/admin/security?tab=activity" style={{ textDecoration: 'none', padding: '0.68rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                                                                                                                                                            <div>
                                                                                                                                                                                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{log.summary}</div>
                                                                                                                                                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{log.admin_name} • {log.ip_address || 'CLI'}</div>
                                                                                                                                                                            </div>
                                                                                                                                                                            <span style={{ fontSize: '0.71rem', padding: '0.16rem 0.52rem', borderRadius: '999px', background: '#eff6ff', color: '#2563eb', fontWeight: 700 }}>
                                                                                                                                                                                {log.action}
                                                                                                                                                                            </span>
                                                                                                                                                                        </Link>
                                                                                                                                                                    ))}
                                                                                                                                                                </div>
                    )}
                                                                                                                                                    </div>
            )}

                                                                                                                                                    {/* ── Customize Dashboard Sections & Live Tracker Modal ── */}
                                                                                                                                                    {customizeOpen && (
                                                                                                                                                        <>
                                                                                                                                                            <div onClick={() => setCustomizeOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 23, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1000 }} />
                                                                                                                                                            <div role="dialog" aria-modal="true" style={{
                                                                                                                                                                position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                                                                                                                                                                width: 'min(95vw, 560px)', maxHeight: '88vh', overflowY: 'auto',
                                                                                                                                                                background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                                                                                                                                                borderRadius: '16px', padding: '1.5rem', zIndex: 1001,
                                                                                                                                                                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.45)',
                                                                                                                                                            }}>
                                                                                                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                                                                                                                                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                                                                                                                                                        <SlidersHorizontal size={17} style={{ color: ACCENT }} /> Customize Admin Dashboard
                                                                                                                                                                    </h3>
                                                                                                                                                                    <button type="button" onClick={() => setCustomizeOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                                                                                                                                                                        <X size={18} />
                                                                                                                                                                    </button>
                                                                                                                                                                </div>
                                                                                                                                                                <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                                                                                                                                                    Show or hide sections on the Executive Dashboard and configure live tracker polling. These settings stay synced with <strong>Settings &rarr; Dashboard Layout</strong>.
                                                                                                                                                                </p>

                                                                                                                                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                                                                                                                                                                    <div>
                                                                                                                                                                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.28rem' }}>Default Range</label>
                                                                                                                                                                        <select
                                                                                                                                                                            className="form-control"
                                                                                                                                                                            value={prefs.dashboard_default_range}
                                                                                                                                                                            onChange={(e) => setPrefs((p) => ({ ...p, dashboard_default_range: e.target.value }))}
                                                                                                                                                                        >
                                                                                                                                                                            <option value="today">Today</option>
                                                                                                                                                                            <option value="7d">Last 7 Days</option>
                                                                                                                                                                            <option value="30d">Last 30 Days</option>
                                                                                                                                                                            <option value="90d">Last 90 Days</option>
                                                                                                                                                                            <option value="year">This Year</option>
                                                                                                                                                                        </select>
                                                                                                                                                                    </div>
                                                                                                                                                                    <div>
                                                                                                                                                                        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.28rem' }}>Live Auto-Refresh</label>
                                                                                                                                                                        <select
                                                                                                                                                                            className="form-control"
                                                                                                                                                                            value={prefs.dashboard_auto_refresh_seconds}
                                                                                                                                                                            onChange={(e) => setPrefs((p) => ({ ...p, dashboard_auto_refresh_seconds: e.target.value }))}
                                                                                                                                                                        >
                                                                                                                                                                            <option value="0">Manual Only (Off)</option>
                                                                                                                                                                            <option value="15">Every 15 seconds</option>
                                                                                                                                                                            <option value="30">Every 30 seconds</option>
                                                                                                                                                                            <option value="60">Every 60 seconds</option>
                                                                                                                                                                        </select>
                                                                                                                                                                    </div>
                                                                                                                                                                </div>

                                                                                                                                                                <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '1.2rem' }}>
                                                                                                                                                                    {DASHBOARD_SECTION_TOGGLES.map((sec) => {
                                                                                                                                                                        const on = prefs[sec.key] !== '0';
                                                                                                                                                                        return (
                                                                                                                                                                            <div key={sec.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem', padding: '0.68rem 0.85rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                                                                                                                                                                <div>
                                                                                                                                                                                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>{sec.label}</div>
                                                                                                                                                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.12rem' }}>{sec.desc}</div>
                                                                                                                                                                                </div>
                                                                                                                                                                                <button
                                                                                                                                                                                    type="button"
                                                                                                                                                                                    onClick={() => setPrefs((p) => ({ ...p, [sec.key]: on ? '0' : '1' }))}
                                                                                                                                                                                    style={{ width: '42px', height: '22px', borderRadius: '11px', border: 'none', cursor: 'pointer', position: 'relative', background: on ? ACCENT : '#94a3b8', flexShrink: 0 }}
                                                                                                                                                                                >
                                                                                                                                                                                    <span style={{ position: 'absolute', top: '2px', left: on ? '22px' : '2px', width: '18px', height: '18px', borderRadius: '50%', background: '#ffffff', transition: 'left 0.18s', display: 'block' }} />
                                                                                                                                                                                </button>
                                                                                                                                                                            </div>
                                                                                                                                                                        );
                                                                                                                                                                    })}
                                                                                                                                                                </div>

                                                                                                                                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-color)' }}>
                                                                                                                                                                                    <Link href="/admin/settings" style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)', textDecoration: 'none' }}>
                                                                                                                                                                                        Open Full Settings &rarr;
                                                                                                                                                                                    </Link>
                                                                                                                                                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                                                                                                                                                        <button type="button" onClick={() => setCustomizeOpen(false)} className="btn btn-secondary btn-small">Cancel</button>
                                                                                                                                                                                        <button type="button" disabled={savingPrefs} onClick={() => saveDashboardPreferences(prefs)} className="btn btn-primary btn-small">
                                                                                                                                                                                            {savingPrefs ? 'Saving...' : 'Save Dashboard Layout'}
                                                                                                                                                                                        </button>
                                                                                                                                                                                    </div>
                                                                                                                                                                                </div>
                                                                                                                                                                            </div>
                </>
            )}
                                                                                                                                                        </AdminLayout>
                                                                                                                                                    );
}
