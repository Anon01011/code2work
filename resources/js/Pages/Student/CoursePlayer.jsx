import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { safeHttpUrl, safeVideoEmbedUrl } from '@/utils/safeUrl';
import {
    ArrowLeft, ArrowRight, Award, BookOpen, CheckCircle2, Circle, ClipboardCheck,
    Clock, Download, ExternalLink, FileText, Library, Play, PlayCircle, User, Video
} from 'lucide-react';

function getVideoEmbedUrl(url) {
    return safeVideoEmbedUrl(url);
}

export default function CoursePlayer({
    course,
    enrollment,
    lessons = [],
    activeLesson = null,
    materials = [],
    assignments = [],
    certificate = null,
    installmentSummary = null,
}) {
    const [tab, setTab] = useState('lesson'); // lesson | materials | assignments
    const [submitting, setSubmitting] = useState(false);

    const groupedModules = useMemo(() => {
        const map = new Map();
        lessons.forEach(lesson => {
            const key = lesson.module_name || 'Curriculum';
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(lesson);
        });
        return Array.from(map.entries());
    }, [lessons]);

    const currentIndex = activeLesson ? lessons.findIndex(l => l.id === activeLesson.id) : -1;
    const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
    const nextLesson = currentIndex >= 0 && currentIndex + 1 < lessons.length ? lessons[currentIndex + 1] : null;

    const completedCount = lessons.filter(l => l.is_completed).length;
    const totalCount = lessons.length || course?.total_lessons || 0;
    const progressPct = enrollment?.progress_percent ?? 0;

    const handleSelectLesson = (lessonKey) => {
        setTab('lesson');
        router.get(`/student/courses/${course.route_key}`, { lesson: lessonKey }, { preserveScroll: true });
    };

    const handleToggleComplete = (advance = false) => {
        if (!activeLesson || submitting) return;
        setSubmitting(true);
        router.post(`/student/courses/${course.route_key}/lessons/${activeLesson.route_key}/toggle`, {
            completed: !activeLesson.is_completed || advance,
            advance,
        }, {
            preserveScroll: true,
            onFinish: () => setSubmitting(false),
        });
    };

    const embedUrl = activeLesson?.video_url ? getVideoEmbedUrl(activeLesson.video_url) : null;
    const safeVideoOrLabUrl = activeLesson?.video_url ? safeHttpUrl(activeLesson.video_url) : null;
    const attachedMat = activeLesson?.learning_material || null;
    const attachedMatUrl = attachedMat?.resource_url ? safeHttpUrl(attachedMat.resource_url) : null;

    return (
        <StudentLayout title={course?.title || 'Course Classroom'}>
            <Head title={`${course?.title || 'Course'} | Student Classroom`} />

            {/* Top Course Progress Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1.25rem' }}>
                <Link href="/student/courses" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-gold)', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none' }}>
                    <ArrowLeft size={15} /> Back to My Courses
                </Link>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                        Progress: <strong style={{ color: 'var(--accent-gold)' }}>{completedCount}/{totalCount} Lessons ({progressPct}%)</strong>
                    </span>
                    {certificate && (
                        <Link
                            href={`/student/certificates/${certificate.route_key}`}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                padding: '0.45rem 0.85rem', borderRadius: '8px',
                                background: 'rgba(16,185,129,0.14)', color: '#059669',
                                fontWeight: 700, fontSize: '0.78rem', textDecoration: 'none',
                            }}
                        >
                            <Award size={14} /> View Certificate
                        </Link>
                    )}
                    {!certificate && progressPct >= 100 && installmentSummary?.is_installment_enrollment && !installmentSummary?.is_fully_paid && (
                        <Link
                            href={`/student/courses/${course.route_key}/checkout`}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                padding: '0.45rem 0.85rem', borderRadius: '8px',
                                background: 'rgba(245,158,11,0.15)', color: '#b45309',
                                fontWeight: 700, fontSize: '0.78rem', textDecoration: 'none',
                            }}
                        >
                            Complete Balance ({installmentSummary.currency} {Number(installmentSummary.remaining_balance).toLocaleString()}) to Unlock Certificate
                        </Link>
                    )}
                </div>
            </div>

            {/* Classroom Workspace Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(290px, 1fr)', gap: '1.35rem', alignItems: 'start' }}>
                {/* Main Stage */}
                <div style={{ display: 'grid', gap: '1.15rem' }}>
                    {/* Sub-tabs */}
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={() => setTab('lesson')}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                padding: '0.55rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700,
                                border: tab === 'lesson' ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                background: tab === 'lesson' ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                color: tab === 'lesson' ? 'var(--accent-gold)' : 'var(--text-primary)',
                            }}
                        >
                            <BookOpen size={14} /> Current Lesson
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('materials')}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                padding: '0.55rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700,
                                border: tab === 'materials' ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                background: tab === 'materials' ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                color: tab === 'materials' ? 'var(--accent-gold)' : 'var(--text-primary)',
                            }}
                        >
                            <Library size={14} /> Course Materials ({materials.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('assignments')}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                padding: '0.55rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700,
                                border: tab === 'assignments' ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                background: tab === 'assignments' ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                color: tab === 'assignments' ? 'var(--accent-gold)' : 'var(--text-primary)',
                            }}
                        >
                            <ClipboardCheck size={14} /> Course Assignments ({assignments.length})
                        </button>
                    </div>

                    {tab === 'lesson' && (
                        activeLesson ? (
                            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', overflow: 'hidden' }}>
                                {/* Lesson Header */}
                                <div style={{ padding: '1.35rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.45rem' }}>
                                        <span style={{ fontSize: '0.73rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>
                                            {activeLesson.module_name} • Lesson {currentIndex + 1} of {lessons.length}
                                        </span>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 700, color: activeLesson.is_completed ? '#059669' : 'var(--text-secondary)' }}>
                                            <Clock size={13} /> {activeLesson.duration_minutes} min • {activeLesson.lesson_type.toUpperCase()}
                                            {activeLesson.is_completed && ' • Completed'}
                                        </span>
                                    </div>
                                    <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '0 0 0.4rem', color: 'var(--text-primary)' }}>
                                        {activeLesson.title}
                                    </h1>
                                    {activeLesson.summary && (
                                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                            {activeLesson.summary}
                                        </p>
                                    )}
                                </div>

                                {/* Video Embed or Lab Link */}
                                {embedUrl ? (
                                    <div style={{ background: '#0f172a', position: 'relative', paddingTop: '56.25%' }}>
                                        <iframe
                                            src={embedUrl}
                                            title={activeLesson.title}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                                        />
                                    </div>
                                ) : safeVideoOrLabUrl && (
                                    <div style={{ padding: '1rem 1.5rem', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.88rem' }}>
                                            <Video size={16} style={{ color: 'var(--accent-gold)' }} />
                                            <span>External Interactive Lab / Lecture Link</span>
                                        </div>
                                        <a
                                            href={safeVideoOrLabUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                                padding: '0.48rem 0.9rem', borderRadius: '8px',
                                                background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                                fontWeight: 700, fontSize: '0.8rem', textDecoration: 'none',
                                            }}
                                        >
                                            Open Resource <ExternalLink size={13} />
                                        </a>
                                    </div>
                                )}

                                {/* Written Study Notes / Content */}
                                <div style={{ padding: '1.5rem', lineHeight: 1.78, fontSize: '0.94rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                                    {activeLesson.content || activeLesson.summary || 'Complete the walkthrough and any attached study material, then mark this lesson complete below.'}
                                </div>

                                {/* Attached Course Material */}
                                {attachedMat && (
                                    <div style={{ margin: '0 1.5rem 1.5rem', padding: '1rem 1.15rem', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                                        <div>
                                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>Attached Study Material</div>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{attachedMat.title}</div>
                                        </div>
                                        {attachedMat.delivery_mode === 'downloadable' && attachedMat.has_file ? (
                                            <a href={`/student/materials/${attachedMat.route_key}/download`} className="btn btn-secondary btn-small" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Download size={14} /> Download {attachedMat.file_name || 'File'}
                                            </a>
                                        ) : attachedMatUrl && (
                                            <a href={attachedMatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <ExternalLink size={14} /> Open Guide
                                            </a>
                                        )}
                                    </div>
                                )}

                                {/* Lesson Completion & Navigation Footer */}
                                <div style={{ padding: '1.1rem 1.5rem', borderTop: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                                    <button
                                        type="button"
                                        disabled={!prevLesson}
                                        onClick={() => prevLesson && handleSelectLesson(prevLesson.route_key)}
                                        style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                            padding: '0.58rem 0.95rem', borderRadius: '8px',
                                            border: '1px solid var(--border-color)', background: 'var(--bg-card)',
                                            color: prevLesson ? 'var(--text-primary)' : 'var(--text-secondary)',
                                            opacity: prevLesson ? 1 : 0.45, fontWeight: 700, fontSize: '0.82rem',
                                            cursor: prevLesson ? 'pointer' : 'not-allowed',
                                        }}
                                    >
                                        <ArrowLeft size={14} /> Previous
                                    </button>

                                    <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() => handleToggleComplete(false)}
                                            style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                                padding: '0.6rem 1.05rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                                border: activeLesson.is_completed ? '1px solid #10b981' : '1px solid var(--border-color)',
                                                background: activeLesson.is_completed ? 'rgba(16,185,129,0.14)' : 'var(--bg-card)',
                                                color: activeLesson.is_completed ? '#059669' : 'var(--text-primary)',
                                            }}
                                        >
                                            <CheckCircle2 size={15} />
                                            {activeLesson.is_completed ? 'Completed (Undo)' : 'Mark Lesson Complete'}
                                        </button>

                                        {!activeLesson.is_completed && nextLesson && (
                                            <button
                                                type="button"
                                                disabled={submitting}
                                                onClick={() => handleToggleComplete(true)}
                                                style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                                    padding: '0.6rem 1.15rem', borderRadius: '8px', border: 'none',
                                                    background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                                    fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                                }}
                                            >
                                                Complete &amp; Next Lesson <ArrowRight size={14} />
                                            </button>
                                        )}

                                        {nextLesson && activeLesson.is_completed && (
                                            <button
                                                type="button"
                                                onClick={() => handleSelectLesson(nextLesson.route_key)}
                                                style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                                    padding: '0.6rem 1.15rem', borderRadius: '8px', border: 'none',
                                                    background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                                    fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                                }}
                                            >
                                                Next Lesson <ArrowRight size={14} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                <BookOpen size={32} style={{ color: 'var(--accent-gold)', marginBottom: '0.6rem' }} />
                                <h3 style={{ margin: '0 0 0.4rem', color: 'var(--text-primary)' }}>Course Lessons Coming Soon</h3>
                                <p style={{ margin: 0, fontSize: '0.88rem' }}>Your instructor has not published interactive lessons for this course yet. Check the Materials or Assignments tabs above.</p>
                            </div>
                        )
                    )}

                    {tab === 'materials' && (
                        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem', display: 'grid', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>Course Study Materials</h2>
                                <Link href="/student/materials" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>All Materials Library ↗</Link>
                            </div>
                            {materials.length === 0 ? (
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No course-specific study materials uploaded yet.</p>
                            ) : (
                                materials.map(m => {
                                    const href = safeHttpUrl(m.resource_url);
                                    return (
                                        <div key={m.id} style={{ padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{m.title}</div>
                                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{m.topic} • {m.type.toUpperCase()} • {m.duration_minutes}m</div>
                                            </div>
                                            {m.delivery_mode === 'downloadable' && m.has_file ? (
                                                <a href={`/student/materials/${m.route_key}/download`} className="btn btn-secondary btn-small" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                    <Download size={13} /> Download
                                                </a>
                                            ) : href ? (
                                                <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                    <ExternalLink size={13} /> Open Link
                                                </a>
                                            ) : (
                                                <Link href="/student/materials" className="btn btn-secondary btn-small" style={{ textDecoration: 'none' }}>Read Guide</Link>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}

                    {tab === 'assignments' && (
                        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem', display: 'grid', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>Course Assignments</h2>
                                <Link href="/student/assignments" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>Open Submissions Page ↗</Link>
                            </div>
                            {assignments.length === 0 ? (
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No assignments created for this course yet.</p>
                            ) : (
                                assignments.map(a => {
                                    const status = a.submission?.status || 'pending';
                                    return (
                                        <div key={a.id} style={{ padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{a.title}</div>
                                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{a.module_name || 'Course Task'} • Max {a.max_score} pts</div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                                <span style={{
                                                    padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                                                    background: status === 'graded' ? 'rgba(16,185,129,0.14)' : status === 'submitted' ? 'var(--accent-gold-subtle)' : 'rgba(245,158,11,0.15)',
                                                    color: status === 'graded' ? '#059669' : status === 'submitted' ? 'var(--accent-gold)' : '#b45309',
                                                }}>
                                                    {status === 'graded' ? `Score ${a.submission.score}/${a.max_score}` : status}
                                                </span>
                                                <Link href="/student/assignments" style={{ color: 'var(--accent-gold)', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'none' }}>
                                                    Submit ↗
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>

                {/* Right Sidebar: Curriculum Navigator & Instructor */}
                <div style={{ display: 'grid', gap: '1.15rem' }}>
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 800, marginBottom: '0.45rem' }}>
                            <span>Course Progress</span>
                            <span style={{ color: 'var(--accent-gold)' }}>{progressPct}%</span>
                        </div>
                        <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden', marginBottom: '0.9rem' }}>
                            <div style={{ width: `${progressPct}%`, height: '100%', background: 'var(--brand-gradient)' }} />
                        </div>

                        {(course?.instructor?.name || course?.instructor_name) && (
                            <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.82rem', flexShrink: 0 }}>
                                    {(course?.instructor?.name || course?.instructor_name).slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)' }}>{course?.instructor?.name || course?.instructor_name}</div>
                                    {course?.instructor?.title && <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{course.instructor.title}</div>}
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.2rem' }}>
                        <h3 style={{ margin: '0 0 0.85rem', fontSize: '0.95rem', fontWeight: 800 }}>Curriculum Lessons ({lessons.length})</h3>
                        {groupedModules.length === 0 ? (
                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No lessons published yet.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                                {groupedModules.map(([modName, modLessons]) => (
                                    <div key={modName}>
                                        <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-gold)', marginBottom: '0.4rem' }}>
                                            {modName}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                            {modLessons.map(l => {
                                                const isActive = activeLesson?.id === l.id;
                                                return (
                                                    <button
                                                        key={l.id}
                                                        type="button"
                                                        onClick={() => handleSelectLesson(l.route_key)}
                                                        style={{
                                                            width: '100%', textAlign: 'left', padding: '0.58rem 0.7rem', borderRadius: '8px', cursor: 'pointer',
                                                            border: isActive ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                            background: isActive ? 'var(--accent-gold-subtle)' : 'var(--bg-primary)',
                                                            display: 'flex', alignItems: 'flex-start', gap: '0.55rem',
                                                        }}
                                                    >
                                                        {l.is_completed ? (
                                                            <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                                                        ) : (
                                                            <Circle size={16} color={isActive ? 'var(--accent-gold)' : 'var(--text-secondary)'} style={{ flexShrink: 0, marginTop: '2px' }} />
                                                        )}
                                                        <div style={{ minWidth: 0, flex: 1 }}>
                                                            <div style={{ fontSize: '0.81rem', fontWeight: isActive ? 800 : 600, color: 'var(--text-primary)', lineHeight: 1.35 }}>
                                                                {l.title}
                                                            </div>
                                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                                                {l.lesson_type} • {l.duration_minutes}m
                                                            </div>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}
