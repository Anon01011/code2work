import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { pageTitle } from '@/lib/branding';
import { Award, BookOpen, CheckCircle2, ClipboardCheck, FolderGit2, TrendingUp, ArrowRight, Clock } from 'lucide-react';

export default function Dashboard({ enrollments = [], upcomingAssignments = [], projects = [], stats = {} }) {
    const { auth, settings } = usePage().props;
    const user = auth?.user;

    const cards = [
        { label: 'Enrolled Courses', value: stats.enrolledCourses ?? 0, icon: BookOpen, color: 'var(--accent-gold)', href: '/student/courses' },
        { label: 'Overall Progress', value: `${stats.avgProgress ?? 0}%`, icon: TrendingUp, color: 'var(--accent-gold-hover)', href: '/student/progress' },
        { label: 'Active Projects', value: stats.activeProjects ?? 0, icon: FolderGit2, color: '#8b5cf6', href: '/student/projects' },
        { label: 'Certificates', value: stats.certificatesCount ?? 0, icon: Award, color: '#10b981', href: '/student/certificates' },
    ];

    return (
        <StudentLayout title={`Welcome back, ${user?.name || 'Student'}`}>
            <Head title={pageTitle('Student Dashboard', settings)} />

            <div style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                {user?.cohort ? `${user.cohort} • ` : ''}Target Role: <strong>{user?.target_role || 'Software Engineer'}</strong>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <Link key={c.label} href={c.href} style={{
                            background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px',
                            padding: '1.25rem', textDecoration: 'none', color: 'inherit',
                            display: 'flex', alignItems: 'center', gap: '1rem',
                            boxShadow: '0 4px 12px rgba(15,23,42,0.03)',
                        }}>
                            <div style={{
                                width: '46px', height: '46px', borderRadius: '12px',
                                background: 'var(--accent-gold-subtle)', color: c.color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            }}>
                                <Icon size={22} />
                            </div>
                            <div>
                                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>{c.value}</div>
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.2rem' }}>{c.label}</div>
                            </div>
                        </Link>
                    );
                })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {/* My Courses Progress */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>My Active Courses</h2>
                        <Link href="/student/courses" style={{ color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}>All Courses →</Link>
                    </div>
                    {enrollments.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No courses assigned yet. Once an advisor enrolls you in a track, your lessons and materials will appear here.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {enrollments.map(en => (
                                <div key={en.id} style={{ padding: '1rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                                        <span style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-primary)' }}>{en.course?.title}</span>
                                        <span style={{ fontWeight: 800, fontSize: '0.84rem', color: 'var(--accent-gold)' }}>{en.progress_percent}%</span>
                                    </div>
                                    <div style={{ height: '8px', borderRadius: '99px', background: 'var(--border-color)', overflow: 'hidden' }}>
                                        <div style={{ width: `${en.progress_percent}%`, height: '100%', background: 'var(--brand-gradient)' }} />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.45rem' }}>
                                        <span>{en.completed_lessons} / {en.course?.total_lessons || 0} lessons completed</span>
                                        <Link href={`/student/courses/${en.course_id}`} style={{ color: 'var(--accent-gold)', fontWeight: 700, textDecoration: 'none' }}>
                                            Open Classroom →
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Upcoming Assignments */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>Assignments Queue</h2>
                        <Link href="/student/assignments" style={{ color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}>Open Assignments →</Link>
                    </div>
                    {upcomingAssignments.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No assignments pending.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                            {upcomingAssignments.map(a => {
                                const status = a.submission?.status || 'pending';
                                return (
                                    <div key={a.id} style={{ padding: '0.9rem 1rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{a.title}</div>
                                            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.15rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                <Clock size={12} /> Due: {a.due_date ? new Date(a.due_date).toLocaleDateString() : 'Flexible'}
                                            </div>
                                        </div>
                                        <span style={{
                                            padding: '0.25rem 0.65rem', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                                            background: status === 'graded' ? 'rgba(16,185,129,0.14)' : status === 'submitted' ? 'var(--accent-gold-subtle)' : 'rgba(245,158,11,0.15)',
                                            color: status === 'graded' ? '#059669' : status === 'submitted' ? 'var(--accent-gold)' : '#b45309',
                                        }}>
                                            {status === 'graded' ? `${a.submission.score}/${a.max_score}` : status}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Active Projects Strip */}
            {projects.length > 0 && (
                <div style={{ marginTop: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>Recent Capstone &amp; Live Projects</h2>
                        <Link href="/student/projects" style={{ color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}>Manage Projects <ArrowRight size={13} style={{ verticalAlign: 'middle' }} /></Link>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                        {projects.map(p => (
                            <div key={p.id} style={{ padding: '1rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                                    <strong style={{ fontSize: '0.94rem', color: 'var(--text-primary)' }}>{p.title}</strong>
                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: p.status === 'approved' ? '#10b981' : 'var(--accent-gold)', textTransform: 'uppercase' }}>{p.status.replace('_', ' ')}</span>
                                </div>
                                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 0.65rem', lineHeight: 1.5 }}>{p.summary}</p>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Completion: {p.progress_percent}%</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </StudentLayout>
    );
}
