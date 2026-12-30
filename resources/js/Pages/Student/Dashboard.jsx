import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import {
    BookOpen, CheckCircle2, ClipboardCheck, Award, ArrowRight,
    PlayCircle, Calendar, CreditCard, User, Sparkles, Clock,
    Compass, FolderGit2, MessageSquare, TrendingUp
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

export default function Dashboard({
    enrollments = [],
    upcomingAssignments = [],
    projects = [],
    certificates = [],
    recentLessons = [],
    pendingVerifications = [],
    upcomingEvents = [],
    installmentCenter = null,
    stats = {},
}) {
    const { auth } = usePage().props;
    const student = auth?.user;
    const firstName = student?.name ? student.name.split(' ')[0] : 'Learner';

    const primaryEnrollment = enrollments.find((e) => e.status === 'active') || enrollments[0];

    const summaryCards = [
        {
            label: 'Enrolled Courses',
            value: stats.enrolledCourses ?? 0,
            sub: `${stats.activeCourses ?? 0} active • ${stats.completedCourses ?? 0} completed`,
            href: '/student/courses',
            icon: BookOpen,
            tone: '#2563eb',
        },
        {
            label: 'Overall Progress',
            value: `${stats.avgProgress ?? 0}%`,
            sub: `${stats.completedLessons ?? 0} / ${stats.totalLessons ?? 0} lessons completed`,
            href: '/student/progress',
            icon: TrendingUp,
            tone: '#059669',
        },
        {
            label: 'Pending Activities',
            value: stats.pendingAssignments ?? 0,
            sub: `${stats.completedMaterials ?? 0} / ${stats.totalMaterials ?? 0} materials read`,
            href: '/student/assignments',
            icon: ClipboardCheck,
            tone: '#ea580c',
        },
        {
            label: 'Certificates Earned',
            value: stats.certificatesCount ?? 0,
            sub: `${stats.pendingCourses ?? 0} pending checkout / verification`,
            href: '/student/certificates',
            icon: Award,
            tone: ACCENT,
        },
    ];

    const quickActions = [
        primaryEnrollment
            ? { label: 'Continue Learning', href: `/student/courses/${primaryEnrollment.course?.route_key}`, icon: PlayCircle, primary: true }
            : { label: 'Browse Courses', href: '/programs', icon: Compass, primary: true },
        { label: 'My Courses', href: '/student/courses', icon: BookOpen },
        { label: 'Certificates', href: '/student/certificates', icon: Award },
        { label: 'Payment History', href: '/student/payments', icon: CreditCard },
        { label: 'Workshops & Events', href: '/events', icon: Calendar },
        { label: 'My Profile', href: '/student/profile', icon: User },
        { label: 'Contact Support', href: '/contact', icon: MessageSquare },
    ];

    return (
        <StudentLayout>
            <Head title="Student Dashboard" />

            {/* Welcome Hero & Quick Actions */}
            <div style={{ ...cardStyle, marginBottom: '1.25rem', padding: '1.35rem 1.45rem', background: 'linear-gradient(135deg, var(--bg-card, #ffffff) 0%, color-mix(in srgb, var(--accent-gold) 6%, var(--bg-card, #ffffff)) 100%)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.22rem 0.65rem', borderRadius: '999px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: ACCENT, fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.45rem' }}>
                            <Sparkles size={11} /> Student Learning Workspace
                        </div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-title)' }}>
                            Welcome back, {firstName}
                        </h1>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '0.3rem 0 0' }}>
                            {student?.cohort ? `Cohort: ${student.cohort} • ` : ''}
                            {student?.target_role ? `Track: ${student.target_role}` : 'Keep building your production skills every day.'}
                        </p>
                    </div>

                    {primaryEnrollment && (
                        <Link
                            href={`/student/courses/${primaryEnrollment.course?.route_key}`}
                            style={{
                                padding: '0.68rem 1.15rem', borderRadius: '10px',
                                background: ACCENT, color: ACCENT_TEXT,
                                textDecoration: 'none', fontWeight: 700, fontSize: '0.82rem',
                                display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                            }}
                        >
                            <PlayCircle size={16} />
                            Resume {primaryEnrollment.course?.title}
                        </Link>
                    )}
                </div>

                {/* Working Quick Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    {quickActions.map((act) => {
                        const Icon = act.icon;
                        return (
                            <Link
                                key={act.label}
                                href={act.href}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.38rem',
                                    padding: '0.44rem 0.82rem', borderRadius: '8px',
                                    fontSize: '0.76rem', fontWeight: 700, textDecoration: 'none',
                                    background: act.primary ? 'var(--accent-soft-bg)' : 'var(--bg-secondary)',
                                    border: `1px solid ${act.primary ? 'var(--accent-soft-border)' : 'var(--border-color)'}`,
                                    color: act.primary ? ACCENT : 'var(--text-primary)',
                                }}
                            >
                                <Icon size={13} />
                                {act.label}
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Pending Payment Verification Alert Banner (if applicable) */}
            {pendingVerifications.length > 0 && (
                <div style={{ ...cardStyle, marginBottom: '1.25rem', background: '#fffbeb', borderColor: '#fde68a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 600 }}>
                        You have <strong>{pendingVerifications.length}</strong> offline payment submission(s) awaiting administrator verification.
                    </div>
                    <Link href="/student/payments" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#b45309', textDecoration: 'none' }}>
                        Check Payment Status →
                    </Link>
                </div>
            )}

            {/* KPI Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: '0.9rem', marginBottom: '1.35rem' }}>
                {summaryCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <Link key={card.label} href={card.href} style={{ ...cardStyle, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: `color-mix(in srgb, ${card.tone} 12%, transparent)`, color: card.tone, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon size={17} />
                                </div>
                                <ArrowRight size={14} style={{ color: 'var(--text-secondary)' }} />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{card.label}</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.12rem 0' }}>{card.value}</div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{card.sub}</div>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* My Learning Section */}
            <div style={{ ...cardStyle, marginBottom: '1.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>My Learning</h2>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Live module completion synced from your lesson player</div>
                    </div>
                    <Link href="/student/courses" style={{ fontSize: '0.78rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>
                        View All Courses →
                    </Link>
                </div>

                {enrollments.length === 0 ? (
                    <div style={{ padding: '2.25rem 1rem', textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '10px', border: '1px dashed var(--border-color)' }}>
                        <p style={{ margin: '0 0 0.75rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                            You are not enrolled in any courses yet.
                        </p>
                        <Link href="/student/courses" style={{ padding: '0.55rem 1.05rem', borderRadius: '8px', background: ACCENT, color: ACCENT_TEXT, fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', display: 'inline-block' }}>
                            Explore Available Courses
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '0.95rem' }}>
                        {enrollments.map((en) => {
                            const course = en.course || {};
                            const totalLessons = course.published_lessons_count || course.total_lessons || 0;
                            const pct = Number(en.progress_percent || 0);
                            return (
                                <div key={en.route_key} style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    {course.thumbnail && (
                                        <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '125px', objectFit: 'cover' }} />
                                    )}
                                    <div style={{ padding: '0.95rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                                                <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: ACCENT }}>{course.category || 'Course'}</span>
                                                <span style={{
                                                    fontSize: '0.68rem', fontWeight: 700, padding: '0.14rem 0.48rem', borderRadius: '999px',
                                                    background: en.status === 'completed' ? '#ecfdf5' : '#eff6ff',
                                                    color: en.status === 'completed' ? '#059669' : '#2563eb',
                                                }}>
                                                    {en.status}
                                                </span>
                                            </div>
                                            <h3 style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.25rem' }}>{course.title}</h3>
                                            {course.instructor && (
                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                                    Instructor: {course.instructor.name}
                                                </div>
                                            )}
                                            <div style={{ fontSize: '0.71rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                                Enrolled: {en.enrolled_at ? new Date(en.enrolled_at).toLocaleDateString() : '—'}
                                                {en.last_accessed_at ? ` • Last accessed ${new Date(en.last_accessed_at).toLocaleDateString()}` : ''}
                                            </div>
                                        </div>

                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                                                <span style={{ color: 'var(--text-primary)' }}>{en.completed_lessons} / {totalLessons} lessons</span>
                                                <span style={{ color: ACCENT }}>{pct}%</span>
                                            </div>
                                            <div style={{ height: '7px', borderRadius: '999px', background: 'var(--border-color)', overflow: 'hidden', marginBottom: '0.75rem' }}>
                                                <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: pct >= 100 ? '#059669' : ACCENT, borderRadius: '999px' }} />
                                            </div>
                                            <Link
                                                href={`/student/courses/${course.route_key}`}
                                                style={{
                                                    width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                                    padding: '0.52rem 0.85rem', borderRadius: '8px',
                                                    background: ACCENT, color: ACCENT_TEXT,
                                                    textDecoration: 'none', fontSize: '0.78rem', fontWeight: 700,
                                                }}
                                            >
                                                <PlayCircle size={14} /> {pct >= 100 ? 'Review Course' : 'Continue Learning'}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Learning Analytics, Assignments, Recent Lessons & Events */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1.1rem' }}>
                {/* Recent Learning Activity */}
                <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                        <h3 style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Recent Learning Activity</h3>
                        <Link href="/student/progress" style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>Analytics</Link>
                    </div>
                    {recentLessons.length === 0 ? (
                        <div style={{ padding: '1.5rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                            Open any lesson inside your courses to start tracking activity.
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '0.6rem' }}>
                            {recentLessons.map((item) => (
                                <Link key={item.id} href={item.course_route_key ? `/student/courses/${item.course_route_key}` : '/student/courses'} style={{ textDecoration: 'none', padding: '0.65rem 0.8rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.81rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.lesson_title}</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{item.course_title}{item.module_title ? ` • ${item.module_title}` : ''}</div>
                                    </div>
                                    {item.is_completed ? (
                                        <CheckCircle2 size={16} color="#059669" />
                                    ) : (
                                        <Clock size={15} color="#2563eb" />
                                    )}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Assignments & Projects */}
                <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                        <h3 style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Assignments &amp; Projects</h3>
                        <Link href="/student/assignments" style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>All Tasks</Link>
                    </div>
                    {upcomingAssignments.length === 0 && projects.length === 0 ? (
                        <div style={{ padding: '1.5rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                            No assignments or projects pending right now.
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '0.6rem' }}>
                            {upcomingAssignments.map((a) => (
                                <Link key={a.id} href="/student/assignments" style={{ textDecoration: 'none', padding: '0.65rem 0.8rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.81rem', fontWeight: 700, color: 'var(--text-primary)' }}>{a.title}</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{a.course?.title} {a.due_date ? `• Due ${new Date(a.due_date).toLocaleDateString()}` : ''}</div>
                                    </div>
                                    <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.16rem 0.5rem', borderRadius: '999px', background: a.submission ? '#ecfdf5' : '#fff7ed', color: a.submission ? '#059669' : '#ea580c' }}>
                                        {a.submission ? a.submission.status : 'Pending'}
                                    </span>
                                </Link>
                            ))}
                            {projects.map((p) => (
                                <Link key={p.id} href="/student/projects" style={{ textDecoration: 'none', padding: '0.65rem 0.8rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                        <FolderGit2 size={14} color={ACCENT} />
                                        <div>
                                            <div style={{ fontSize: '0.81rem', fontWeight: 700, color: 'var(--text-primary)' }}>{p.title}</div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{p.course?.title || 'Capstone'}</div>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#2563eb' }}>{p.status}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Certificates & Upcoming Workshops */}
                <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                        <h3 style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Credentials &amp; Workshops</h3>
                        <Link href="/student/certificates" style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>Certificates</Link>
                    </div>
                    <div style={{ display: 'grid', gap: '0.6rem' }}>
                        {certificates.map((cert) => (
                            <Link key={cert.route_key} href={`/student/certificates/${cert.route_key}`} style={{ textDecoration: 'none', padding: '0.65rem 0.8rem', borderRadius: '9px', background: '#ecfdf5', border: '1px solid #a7f3d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                                <div>
                                    <div style={{ fontSize: '0.81rem', fontWeight: 700, color: '#065f46' }}>{cert.title || cert.course?.title}</div>
                                    <div style={{ fontSize: '0.71rem', color: '#047857' }}>Code: {cert.certificate_code}</div>
                                </div>
                                <Award size={16} color="#059669" />
                            </Link>
                        ))}
                        {upcomingEvents.map((ev) => (
                            <Link key={ev.slug} href={`/events/${ev.slug}`} style={{ textDecoration: 'none', padding: '0.65rem 0.8rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                                <div>
                                    <div style={{ fontSize: '0.81rem', fontWeight: 700, color: 'var(--text-primary)' }}>{ev.title}</div>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{ev.event_date ? new Date(ev.event_date).toLocaleDateString() : ''} {ev.event_time ? `• ${ev.event_time}` : ''}</div>
                                </div>
                                <Calendar size={15} color={ACCENT} />
                            </Link>
                        ))}
                        {certificates.length === 0 && upcomingEvents.length === 0 && (
                            <div style={{ padding: '1.5rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                Complete a course to unlock your printable certificate.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Installment Reminder & Invoice Centre */}
            {installmentCenter && ((installmentCenter.dueItems?.length > 0) || (installmentCenter.recentInvoices?.length > 0)) && (
                <div style={{ ...cardStyle, marginTop: '1.1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.9rem' }}>
                        <div>
                            <h3 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                                Installment Reminder &amp; Invoice Centre
                            </h3>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                Outstanding Balance: <strong style={{ color: 'var(--text-primary)' }}>{installmentCenter.currency} {Number(installmentCenter.totalOutstanding || 0).toLocaleString()}</strong>
                                {installmentCenter.nextDueDate ? ` • Next Due: ${installmentCenter.nextDueDate}` : ''}
                            </div>
                        </div>
                        <Link href="/student/payments" style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT, textDecoration: 'none' }}>
                            Payment History &amp; Invoices &rarr;
                        </Link>
                    </div>

                    {installmentCenter.dueItems?.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '0.75rem', marginBottom: '0.9rem' }}>
                            {installmentCenter.dueItems.map((item) => (
                                <div key={`${item.course_id}-${item.installment_number}`} style={{
                                    padding: '0.85rem', borderRadius: '10px',
                                    border: `1px solid ${item.is_pending_verification ? '#fde68a' : (item.is_overdue ? '#fecaca' : 'var(--border-color)')}`,
                                    background: item.is_pending_verification ? '#fffbeb' : (item.is_overdue ? '#fef2f2' : 'var(--bg-secondary)'),
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: item.is_pending_verification ? '#b45309' : (item.is_overdue ? '#dc2626' : (item.is_due_today ? '#d97706' : '#2563eb')) }}>
                                            {item.is_pending_verification
                                                ? 'Pending Verification'
                                                : (item.is_overdue ? `Overdue (${item.days_overdue}d)` : (item.is_due_today ? 'Due Today' : 'Upcoming'))}
                                        </span>
                                        <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                            Installment {item.installment_number} of {item.total_installments}
                                        </span>
                                    </div>
                                    <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '0.3rem' }}>
                                        {item.course_title}
                                    </div>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                                        {item.is_pending_verification ? 'Submitted Amount: ' : 'Amount Due: '}
                                        {item.currency} {Number(item.amount_due).toLocaleString()}
                                    </div>
                                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                        Due Date: {item.due_date || '—'} • Remaining: {item.currency} {Number(item.remaining_balance).toLocaleString()}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
                                        {item.is_pending_verification ? (
                                            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#b45309', padding: '0.3rem 0.65rem', borderRadius: '6px', background: 'rgba(245,158,11,0.14)' }}>
                                                Awaiting Admin Review
                                            </span>
                                        ) : (
                                            <Link href={`/student/courses/${item.course_route_key}/checkout`} className="btn btn-primary btn-small" style={{ textDecoration: 'none' }}>
                                                Pay Now
                                            </Link>
                                        )}
                                        <Link href="/student/payments" className="btn btn-secondary btn-small" style={{ textDecoration: 'none' }}>
                                            View Ledger
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {installmentCenter.recentInvoices?.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                            {installmentCenter.recentInvoices.map((inv) => (
                                <a
                                    key={inv.route_key}
                                    href={`/student/invoices/${inv.route_key}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                        padding: '0.42rem 0.72rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700,
                                        background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                                        color: 'var(--text-primary)', textDecoration: 'none',
                                    }}
                                >
                                    <span>{inv.invoice_number}</span>
                                    <span style={{ color: 'var(--text-secondary)' }}>• {inv.currency} {Number(inv.amount).toLocaleString()}</span>
                                    <span style={{ color: inv.status === 'paid' ? '#059669' : '#d97706', textTransform: 'uppercase', fontSize: '0.68rem' }}>{inv.status}</span>
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </StudentLayout>
    );
}
