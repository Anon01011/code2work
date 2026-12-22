import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { pageTitle } from '@/lib/branding';
import { BookOpen, CheckCircle2, ClipboardCheck, FolderGit2, TrendingUp } from 'lucide-react';

export default function Progress({ enrollments = [], submissions = [], metrics = {} }) {
    const { settings } = usePage().props;
    const statCards = [
        { label: 'Course Completion Avg', value: `${metrics.overallProgress ?? 0}%`, icon: TrendingUp, color: 'var(--accent-gold)' },
        { label: 'Lessons Completed', value: `${metrics.completedLessons ?? 0} / ${metrics.totalLessons ?? 0}`, icon: BookOpen, color: '#0284c7' },
        { label: 'Assignment Avg Score', value: `${metrics.avgScore ?? 0}%`, icon: ClipboardCheck, color: '#10b981' },
        { label: 'Materials Completed', value: `${metrics.completedMaterials ?? 0} / ${metrics.totalMaterials ?? 0}`, icon: CheckCircle2, color: 'var(--accent-gold-hover)' },
        { label: 'Approved / Submitted Projects', value: metrics.approvedProjects ?? 0, icon: FolderGit2, color: '#8b5cf6' },
    ];

    return (
        <StudentLayout title="Learning Progress">
            <Head title={pageTitle('Progress — Student Portal', settings)} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {statCards.map(card => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '11px', background: 'var(--accent-gold-subtle)', color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)' }}>{card.value}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{card.label}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.1rem' }}>Track Completion Breakdown</h2>
                    {enrollments.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No courses assigned yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {enrollments.map(en => (
                                <div key={en.id}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                                        <Link href={`/student/courses/${en.course_route_key || en.course?.route_key}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>{en.course?.title}</Link>
                                        <span style={{ color: 'var(--accent-gold)' }}>{en.progress_percent}%</span>
                                    </div>
                                    <div style={{ height: '9px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
                                        <div style={{ width: `${en.progress_percent}%`, height: '100%', background: 'var(--brand-gradient)' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.1rem' }}>Evaluated Submissions</h2>
                    {submissions.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No assignment submissions recorded yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {submissions.map(sub => (
                                <div key={sub.id} style={{ padding: '0.85rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{sub.assignment?.title}</div>
                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{sub.assignment?.course?.title}</div>
                                    </div>
                                    <span style={{ fontWeight: 800, fontSize: '0.85rem', color: sub.score ? '#059669' : 'var(--accent-gold)' }}>
                                        {sub.score ? `${sub.score}/${sub.assignment?.max_score}` : sub.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </StudentLayout>
    );
}
