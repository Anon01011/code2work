import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { pageTitle } from '@/lib/branding';
import {
    Award, BarChart3, Calendar, CalendarClock, CreditCard, DollarSign,
    Download, Filter, GraduationCap, MessageSquare, Printer, ShieldCheck,
    ShoppingCart, Users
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

export default function Reports({
    currency = 'INR',
    courses = [],
    filters = {},
    revenueReport = {},
    installmentsReport = {},
    lmsReport = {},
    growthReport = {},
    securityReport = {},
}) {
    const { settings } = usePage().props;
    const [activeTab, setActiveTab] = useState('revenue');
    const [courseFilter, setCourseFilter] = useState(filters.course_id || '');
    const [customStart, setCustomStart] = useState(filters.start_date || '');
    const [customEnd, setCustomEnd] = useState(filters.end_date || '');
    const [showCustomDates, setShowCustomDates] = useState(filters.range === 'custom');

    const applyFilters = (nextRange = filters.range || '30d', nextCourse = courseFilter, start = customStart, end = customEnd) => {
        const params = nextRange === 'custom'
            ? { range: 'custom', start_date: start, end_date: end, course_id: nextCourse || undefined }
            : { range: nextRange, course_id: nextCourse || undefined };
        router.get('/admin/reports', params, { preserveState: true, replace: true });
    };

    const exportUrl = (dataset) => {
        const q = new URLSearchParams({
            dataset,
            range: filters.range || '30d',
            start_date: filters.start_date || '',
            end_date: filters.end_date || '',
        });
        if (courseFilter) q.set('course_id', courseFilter);
        return `/admin/reports/export?${q.toString()}`;
    };

    const tabs = [
        { key: 'revenue', label: 'Revenue & Gateways', icon: DollarSign },
        { key: 'installments', label: 'Installment Receivables', icon: CalendarClock },
        { key: 'lms', label: 'Courses & LMS Progress', icon: GraduationCap },
        { key: 'growth', label: 'Inquiries, Carts & Events', icon: ShoppingCart },
        { key: 'security', label: 'Security & Audit Trail', icon: ShieldCheck },
    ];

    const rangeButtons = [
        { key: 'today', label: 'Today' },
        { key: '7d', label: 'Last 7D' },
        { key: '30d', label: 'Last 30D' },
        { key: '90d', label: 'Last 90D' },
        { key: 'year', label: 'This Year' },
    ];

    const coursePerf = lmsReport.coursePerformance || [];
    const agingBuckets = installmentsReport.agingBuckets || [];
    const topDues = installmentsReport.topDues || [];

    return (
        <AdminLayout>
            <Head title={pageTitle('Admin Reports Center', settings)} />

            <AdminBackButton href="/admin" label="Back to Executive Dashboard" />

            <div className="admin-title-row">
                <div>
                    <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <BarChart3 size={22} style={{ color: 'var(--accent-gold)' }} />
                        Executive Reports &amp; Analytics Center
                    </h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
                        Auditable financial, installment aging, academic completion, conversion funnel, and security reports ({filters.start_date} to {filters.end_date}).
                    </div>
                </div>
                <div className="c2w-no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => window.print()} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Printer size={14} /> Print View
                    </button>
                    <a href={exportUrl(activeTab === 'growth' ? 'inquiries' : activeTab === 'lms' ? 'courses' : activeTab)} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Download size={14} /> Export Current CSV
                    </a>
                </div>
            </div>

            {/* Global Report Filters Bar */}
            <div className="card c2w-no-print" style={{ padding: '0.9rem 1.1rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <Filter size={14} style={{ color: 'var(--text-secondary)' }} />
                    {rangeButtons.map((btn) => {
                        const active = filters.range === btn.key && !showCustomDates;
                        return (
                            <button
                                key={btn.key}
                                type="button"
                                onClick={() => {
                                    setShowCustomDates(false);
                                    applyFilters(btn.key, courseFilter);
                                }}
                                style={{
                                    padding: '0.36rem 0.72rem', borderRadius: '7px', border: 'none', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700,
                                    background: active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-secondary)',
                                    color: active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                }}
                            >
                                {btn.label}
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => setShowCustomDates(v => !v)}
                        style={{
                            padding: '0.36rem 0.72rem', borderRadius: '7px', border: 'none', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700,
                            background: (showCustomDates || filters.range === 'custom') ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-secondary)',
                            color: (showCustomDates || filters.range === 'custom') ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                        }}
                    >
                        Custom
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <select
                        className="form-control"
                        style={{ width: 'auto', minWidth: '210px', fontSize: '0.82rem' }}
                        value={courseFilter}
                        onChange={e => {
                            setCourseFilter(e.target.value);
                            applyFilters(filters.range || '30d', e.target.value);
                        }}
                    >
                        <option value="">All Courses Scope</option>
                        {courses.map(c => (
                            <option key={c.id} value={String(c.id)}>{c.title}</option>
                        ))}
                    </select>
                </div>

                {showCustomDates && (
                    <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', paddingTop: '0.65rem', borderTop: '1px solid var(--border-color)' }}>
                        <input type="date" className="form-control" style={{ width: 'auto' }} value={customStart} onChange={e => setCustomStart(e.target.value)} />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>to</span>
                        <input type="date" className="form-control" style={{ width: 'auto' }} value={customEnd} onChange={e => setCustomEnd(e.target.value)} />
                        <button type="button" onClick={() => applyFilters('custom', courseFilter, customStart, customEnd)} className="btn btn-primary btn-small">
                            Apply Range
                        </button>
                    </div>
                )}
            </div>

            {/* Report Tabs + Quick Dataset Exports */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key)}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                    padding: '0.48rem 0.9rem', borderRadius: '9px', cursor: 'pointer',
                                    border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-color)'}`,
                                    background: active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                    color: active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                    fontSize: '0.8rem', fontWeight: 700,
                                }}
                            >
                                <Icon size={14} /> {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── TAB 1: REVENUE & GATEWAYS ── */}
            {activeTab === 'revenue' && (
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    <div className="c2w-dash-kpi-grid">
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Period Verified Revenue</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#059669', marginTop: '0.2rem' }}>{formatMoney(revenueReport.periodRevenue, currency)}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{revenueReport.periodPaidCount || 0} paid transactions in window</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>All-Time Collected</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{formatMoney(revenueReport.totalPaidAllTime, currency)}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                Full: {formatMoney(revenueReport.periodFullRevenue, currency)} • Inst: {formatMoney(revenueReport.periodInstallmentRevenue, currency)}
                            </div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Active Installment Receivables</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#ea580c', marginTop: '0.2rem' }}>{formatMoney(revenueReport.totalReceivables, currency)}</div>
                            <Link href="/admin/lms/installments" style={{ fontSize: '0.74rem', color: 'var(--accent-gold)', fontWeight: 700 }}>Inspect Due Plans &rarr;</Link>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Pending Verification Queue</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#d97706', marginTop: '0.2rem' }}>{formatMoney(revenueReport.pendingVerificationAmount, currency)}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{revenueReport.pendingVerificationCount || 0} offline receipts awaiting review</div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800 }}>Gateway Breakdown (Selected Period)</h3>
                            <a href={exportUrl('revenue')} className="btn btn-secondary btn-small"><Download size={12} /> Export Transactions CSV</a>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                            {(revenueReport.gatewayBreakdown || []).length === 0 ? (
                                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>No verified transactions in this period.</div>
                            ) : (revenueReport.gatewayBreakdown || []).map((g) => (
                                <div key={g.gateway} style={{ padding: '0.85rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-gold)' }}>{g.gateway}</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.15rem' }}>{formatMoney(g.total, currency)}</div>
                                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{g.count} verified orders</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', fontWeight: 800 }}>
                            Course Revenue &amp; Receivables Summary
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Course</th>
                                        <th>Fee</th>
                                        <th>Enrollments</th>
                                        <th>Period Tx</th>
                                        <th>Period Collected</th>
                                        <th>Pending Installments</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {coursePerf.map((c) => (
                                        <tr key={c.id}>
                                            <td style={{ fontWeight: 700 }}>{c.title}</td>
                                            <td>{c.effective_price <= 0 ? 'Free' : formatMoney(c.effective_price, currency)}</td>
                                            <td>{c.enrollments_count}</td>
                                            <td>{c.period_tx_count}</td>
                                            <td style={{ fontWeight: 800, color: '#059669' }}>{formatMoney(c.period_revenue, currency)}</td>
                                            <td style={{ fontWeight: 700, color: c.receivable_balance > 0 ? '#ea580c' : 'var(--text-secondary)' }}>
                                                {formatMoney(c.receivable_balance, currency)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB 2: INSTALLMENT RECEIVABLES & AGING ── */}
            {activeTab === 'installments' && (
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                            Active Installment Plans: <strong>{installmentsReport.totalActivePlans || 0}</strong> • Settled Plans: <strong>{installmentsReport.totalSettledPlans || 0}</strong> • Total Balance: <strong style={{ color: 'var(--accent-gold)' }}>{formatMoney(installmentsReport.totalReceivableBalance, currency)}</strong>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <a href={exportUrl('installments')} className="btn btn-secondary btn-small"><Download size={12} /> Export Receivables CSV</a>
                            <Link href="/admin/lms/installments" className="btn btn-primary btn-small">Open Interactive Collector &rarr;</Link>
                        </div>
                    </div>

                    <div className="c2w-responsive-3">
                        {agingBuckets.map((b) => (
                            <div key={b.label} className="card" style={{ padding: '1.1rem' }}>
                                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>{b.label}</div>
                                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: b.amount > 0 && b.label.startsWith('Overdue') ? '#dc2626' : 'var(--text-primary)', marginTop: '0.2rem' }}>
                                    {formatMoney(b.amount, currency)}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{b.count} upcoming/due tranches</div>
                            </div>
                        ))}
                    </div>

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', fontWeight: 800 }}>
                            Priority Student Installment Balances
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Course</th>
                                        <th>Paid / Total</th>
                                        <th>Next Due</th>
                                        <th>Due Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topDues.length === 0 ? (
                                        <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No pending installment balances right now.</td></tr>
                                    ) : topDues.map((r) => (
                                        <tr key={r.pair_key}>
                                            <td>
                                                <Link href={`/admin/lms/students/${r.student_route_key}`} style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}>{r.student_name}</Link>
                                                <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{r.student_email}</div>
                                            </td>
                                            <td style={{ fontWeight: 600 }}>{r.course_title}</td>
                                            <td>{formatMoney(r.paid_total, currency)} / {formatMoney(r.total_fee, currency)}</td>
                                            <td style={{ fontWeight: 800 }}>#{r.next_installment_number} • {formatMoney(r.next_amount_due, currency)}</td>
                                            <td>{r.next_due_date || '—'}</td>
                                            <td style={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.73rem', color: r.is_overdue ? '#dc2626' : '#d97706' }}>{r.due_status.replace(/_/g, ' ')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB 3: COURSES & LMS PROGRESS ── */}
            {activeTab === 'lms' && (
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    <div className="c2w-dash-kpi-grid">
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Students</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{lmsReport.totalStudents ?? 0}</div>
                            <div style={{ fontSize: '0.74rem', color: '#059669' }}>+{lmsReport.newStudentsPeriod ?? 0} joined in period</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Lessons Completed (Period)</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#2563eb' }}>{lmsReport.lessonsCompletedPeriod ?? 0}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>Across {lmsReport.totalEnrollments ?? 0} enrollments</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Assignments &amp; Reviews</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#d97706' }}>{lmsReport.submissionsPeriod ?? 0}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{lmsReport.ungradedSubmissions ?? 0} ungraded • {lmsReport.projectsReviewPending ?? 0} projects pending</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Certificates Issued (Period)</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#7c3aed' }}>{lmsReport.certificatesPeriod ?? 0}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{lmsReport.totalAssignments ?? 0} active graded assignments</div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <strong>Course Completion &amp; Content Depth Report</strong>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                                <a href={exportUrl('courses')} className="btn btn-secondary btn-small"><Download size={12} /> Courses CSV</a>
                                <a href={exportUrl('students')} className="btn btn-secondary btn-small"><Download size={12} /> Students CSV</a>
                            </div>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Course</th>
                                        <th>Instructor</th>
                                        <th>Content (Lessons/Mat/Assign)</th>
                                        <th>Enrolled (Active/Comp)</th>
                                        <th>Completion Rate</th>
                                        <th>Avg Progress</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {coursePerf.map((c) => (
                                        <tr key={c.id}>
                                            <td>
                                                <Link href={`/admin/lms/courses/${c.route_key}`} style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}>{c.title}</Link>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{c.category} • {c.duration}</div>
                                            </td>
                                            <td>{c.instructor_name}</td>
                                            <td>{c.lessons_count} / {c.materials_count} / {c.assignments_count}</td>
                                            <td>{c.enrollments_count} ({c.active_count} / {c.completed_count})</td>
                                            <td style={{ fontWeight: 700, color: '#059669' }}>{c.completion_rate}%</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                                    <div style={{ flex: 1, minWidth: '75px', height: '6px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${Math.min(100, c.avg_progress)}%`, height: '100%', background: 'var(--accent-gold)' }} />
                                                    </div>
                                                    <span style={{ fontSize: '0.76rem', fontWeight: 700 }}>{c.avg_progress}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB 4: INQUIRIES, CARTS & EVENTS ── */}
            {activeTab === 'growth' && (
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    <div className="c2w-dash-kpi-grid">
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Inquiries in Period</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{growthReport.inquiriesPeriodCount ?? 0}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{growthReport.inquiriesUnread ?? 0} unread • {growthReport.inquiriesEnrolled ?? 0} enrolled</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Cart Recovery Leads</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#d97706' }}>
                                {(growthReport.cartInCart ?? 0) + (growthReport.cartCheckoutStarted ?? 0) + (growthReport.cartAbandoned ?? 0)}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{growthReport.cartConverted ?? 0} converted to paid/enrolled</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Unrecovered Pipeline</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--accent-gold)' }}>{formatMoney(growthReport.cartPipelineValue, currency)}</div>
                            <Link href="/admin/lms/cart-checkouts" style={{ fontSize: '0.74rem', color: 'var(--accent-gold)', fontWeight: 700 }}>Recover Carts &rarr;</Link>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Inquiries CSV</div>
                            <div style={{ marginTop: '0.45rem' }}>
                                <a href={exportUrl('inquiries')} className="btn btn-primary btn-small"><Download size={12} /> Download Inquiries CSV</a>
                            </div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', fontWeight: 800 }}>
                            Workshops &amp; Events Attendance / RSVP Summary
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Event Title</th>
                                        <th>Type / Mode</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>RSVPs / Capacity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(growthReport.eventsBreakdown || []).map((ev) => (
                                        <tr key={ev.route_key}>
                                            <td style={{ fontWeight: 700 }}>{ev.title}</td>
                                            <td>{ev.event_type} • {ev.mode}</td>
                                            <td>{ev.event_date}</td>
                                            <td style={{ textTransform: 'uppercase', fontSize: '0.74rem', fontWeight: 700 }}>{ev.status}</td>
                                            <td style={{ fontWeight: 700 }}>{ev.rsvps}{ev.capacity ? ` / ${ev.capacity}` : ''}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB 5: SECURITY & ADMIN AUDIT ── */}
            {activeTab === 'security' && (
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    <div className="c2w-dash-kpi-grid">
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Auth Attempts (Period)</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{securityReport.totalAttempts ?? 0}</div>
                            <div style={{ fontSize: '0.74rem', color: '#059669' }}>{securityReport.successLogins ?? 0} successful logins</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Threats &amp; Lockouts</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#dc2626' }}>
                                {(securityReport.failedLogins ?? 0) + (securityReport.lockedLogins ?? 0)}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{securityReport.botSuspected ?? 0} bot honeypot triggers • {securityReport.blockedIpsCount ?? 0} blocked IPs</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>OTP Usage (Period)</div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#2563eb' }}>{securityReport.otpIssuedPeriod ?? 0}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{securityReport.otpConsumedPeriod ?? 0} verified &amp; consumed</div>
                        </div>
                        <div className="card" style={{ padding: '1.1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Security Logs Export</div>
                            <div style={{ marginTop: '0.45rem' }}>
                                <a href={exportUrl('security')} className="btn btn-primary btn-small"><Download size={12} /> Download Security CSV</a>
                            </div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: '1.25rem' }}>
                        <h3 style={{ margin: '0 0 0.9rem', fontSize: '0.98rem', fontWeight: 800 }}>Top Admin Audit Actions (Selected Period)</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.7rem' }}>
                            {(securityReport.topAuditActions || []).length === 0 ? (
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>No audit actions logged in this period.</div>
                            ) : (securityReport.topAuditActions || []).map((a) => (
                                <div key={a.action} style={{ padding: '0.75rem 0.9rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <code style={{ fontSize: '0.76rem', fontWeight: 700 }}>{a.action}</code>
                                    <strong style={{ fontSize: '1rem', color: 'var(--accent-gold)' }}>{a.count}</strong>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
