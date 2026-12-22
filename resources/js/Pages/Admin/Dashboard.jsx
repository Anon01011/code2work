import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Users, UserCheck, BookOpen, GraduationCap, Award, DollarSign,
    MessageSquare, Calendar, ShieldAlert, TrendingUp, TrendingDown,
    RefreshCw, ArrowUpRight, Clock, Layers, CreditCard, Activity,
    ShoppingCart, Filter, CheckCircle2, AlertCircle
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
                        : `${points[hoveredIdx].val} ${metric}`}
                </div>
            )}
        </div>
    );
}

export default function Dashboard({
    stats = {},
    filters = {},
    analytics = {},
    recentStudents = [],
    recentEnrollments = [],
    recentPayments = [],
    recentInquiries = [],
    upcomingEventsList = [],
    recentAdminLogs = [],
}) {
    const [activeMetric, setActiveMetric] = useState('enrollments');
    const [activeFeed, setActiveFeed] = useState('enrollments');
    const [customStart, setCustomStart] = useState(filters.start_date || '');
    const [customEnd, setCustomEnd] = useState(filters.end_date || '');
    const [showCustomDates, setShowCustomDates] = useState(filters.range === 'custom');
    const [isLoading, setIsLoading] = useState(false);

    const currency = stats.paymentCurrency || 'INR';

    const applyRange = (rangeKey, start = null, end = null) => {
        setIsLoading(true);
        const params = rangeKey === 'custom'
            ? { range: 'custom', start_date: start || customStart, end_date: end || customEnd }
            : { range: rangeKey };
        router.get('/admin', params, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setIsLoading(false),
        });
    };

    const rangeButtons = [
        { key: 'today', label: 'Today' },
        { key: '7d', label: 'Last 7 Days' },
        { key: '30d', label: 'Last 30 Days' },
        { key: '90d', label: 'Last 90 Days' },
        { key: 'year', label: 'This Year' },
    ];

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
            href: '/admin/lms/enrollments',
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

    const paymentStatusMeta = {
        paid: { label: 'Paid & Verified', color: '#059669', bg: '#ecfdf5' },
        pending_verification: { label: 'Pending Verification', color: '#ea580c', bg: '#fff7ed' },
        created: { label: 'Initiated / Checkout', color: '#2563eb', bg: '#eff6ff' },
        failed: { label: 'Failed', color: '#dc2626', bg: '#fef2f2' },
        rejected: { label: 'Rejected', color: '#991b1b', bg: '#fef2f2' },
    };

    const paymentDist = analytics.paymentDistribution || [];
    const totalPaymentRows = Math.max(1, paymentDist.reduce((acc, row) => acc + Number(row.count || 0), 0));

    return (
        <AdminLayout>
            <Head title="Admin Dashboard" />

            {/* Top Header & Date Range Filter Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.35rem' }}>
                <div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: ACCENT, marginBottom: '0.2rem' }}>
                        Platform Analytics &amp; Operations
                    </div>
                    <h1 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-title)' }}>
                        Executive Dashboard
                    </h1>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0' }}>
                        Live database telemetry from {filters.start_date} to {filters.end_date}.
                    </p>
                </div>

                {/* Date Filter Strip */}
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
                        title="Refresh metrics"
                        style={{
                            padding: '0.38rem 0.55rem', borderRadius: '7px', border: '1px solid var(--border-color)',
                            background: 'var(--bg-secondary)', color: 'var(--text-primary)', cursor: 'pointer',
                            display: 'inline-flex', alignItems: 'center',
                        }}
                    >
                        <RefreshCw size={13} className={isLoading ? 'spin' : ''} />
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

            {/* KPI Summary Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: '0.9rem', marginBottom: '1.35rem', opacity: isLoading ? 0.65 : 1, transition: 'opacity 0.2s' }}>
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

            {/* Charts & Course Analytics Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.1rem', marginBottom: '1.35rem' }}>
                {/* Main Interactive Trend Chart */}
                <div style={{ ...cardStyle, gridColumn: 'span 1' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                        <div>
                            <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                Growth &amp; Revenue Trends
                            </h2>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                Real-time time series across {filters.range === 'custom' ? 'custom window' : filters.range}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                            {[
                                { id: 'enrollments', label: 'Enrollments' },
                                { id: 'registrations', label: 'Students' },
                                { id: 'revenue', label: 'Revenue' },
                                { id: 'inquiries', label: 'Inquiries' },
                            ].map((m) => (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setActiveMetric(m.id)}
                                    style={{
                                        padding: '0.28rem 0.62rem', borderRadius: '6px', border: 'none',
                                        background: activeMetric === m.id ? ACCENT : 'transparent',
                                        color: activeMetric === m.id ? ACCENT_TEXT : 'var(--text-secondary)',
                                        fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                                    }}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <TimeSeriesChart data={analytics.timeSeries || []} metric={activeMetric} currency={currency} />
                </div>

                {/* Payment Status Distribution & Security Snapshot */}
                <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.1rem' }}>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                            <div>
                                <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                    Payment Status Distribution
                                </h2>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    Breakdown of all checkout &amp; manual transactions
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
                                    const meta = paymentStatusMeta[row.status] || { label: row.status, color: '#475569', bg: '#f1f5f9' };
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

                    {/* Security & Infrastructure Quick Strip */}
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

            {/* Course Popularity & Upcoming Events */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.1rem', marginBottom: '1.35rem' }}>
                {/* Course Popularity & Completion Rates */}
                <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                        <div>
                            <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                Course Popularity &amp; Completion
                            </h2>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                Ranked by live enrollments and learner progress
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

                {/* Upcoming Events & RSVPs */}
                <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                        <div>
                            <h2 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                Upcoming Workshops &amp; Events
                            </h2>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                Published schedule and live RSVP demand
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

            {/* Live Activity Feeds with Switcher */}
            <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-color)' }}>
                    <div>
                        <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                            Recent Platform Activity
                        </h2>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Direct jump-links to student profiles, ledgers, inquiries, and admin audit trail
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {[
                            { key: 'enrollments', label: 'Enrollments' },
                            { key: 'students', label: 'New Students' },
                            { key: 'payments', label: 'Payments' },
                            { key: 'inquiries', label: 'Inquiries' },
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
        </AdminLayout>
    );
}
