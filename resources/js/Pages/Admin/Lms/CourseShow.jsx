import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import {
    ArrowDown, ArrowLeft, ArrowUp, Award, BookOpen, ClipboardCheck, Clock, Download,
    Edit3, ExternalLink, FileText, GraduationCap, Library, Link2, PlayCircle,
    Plus, Save, Trash2, UserCheck, Users, X
} from 'lucide-react';

export default function CourseShow({ course, instructors = [] }) {
    const [selectedInstructorId, setSelectedInstructorId] = useState(course?.instructor_id ? String(course.instructor_id) : '');
    const [savingInstructor, setSavingInstructor] = useState(false);

    const lessons = course?.lessons || [];
    const materials = course?.learning_materials || [];
    const assignments = course?.assignments || [];
    const enrollments = course?.enrollments || [];

    const [lessonModalOpen, setLessonModalOpen] = useState(false);
    const [editingLesson, setEditingLesson] = useState(null);
    const { askConfirm, confirmModal } = useConfirmDialog();

    const lessonForm = useForm({
        module_name: (Array.isArray(course?.modules) && course.modules[0]) || 'Module 1',
        title: '',
        lesson_type: 'reading',
        duration_minutes: 25,
        summary: '',
        content: '',
        video_url: '',
        learning_material_id: '',
        is_published: true,
    });

    const openAddLesson = () => {
        setEditingLesson(null);
        lessonForm.clearErrors();
        lessonForm.setData({
            module_name: (Array.isArray(course?.modules) && course.modules[0]) || 'Module 1',
            title: '',
            lesson_type: 'reading',
            duration_minutes: 25,
            summary: '',
            content: '',
            video_url: '',
            learning_material_id: '',
            is_published: true,
        });
        setLessonModalOpen(true);
    };

    const openEditLesson = (lesson) => {
        setEditingLesson(lesson);
        lessonForm.clearErrors();
        lessonForm.setData({
            module_name: lesson.module_name || 'Module 1',
            title: lesson.title || '',
            lesson_type: lesson.lesson_type || 'reading',
            duration_minutes: lesson.duration_minutes || 25,
            summary: lesson.summary || '',
            content: lesson.content || '',
            video_url: lesson.video_url || '',
            learning_material_id: lesson.learning_material_id ? String(lesson.learning_material_id) : '',
            is_published: lesson.is_published ?? true,
        });
        setLessonModalOpen(true);
    };

    const handleSaveLesson = (e) => {
        e.preventDefault();
        if (editingLesson) {
            lessonForm.put(`/admin/lms/courses/${course.route_key}/lessons/${editingLesson.route_key}`, {
                preserveScroll: true,
                onSuccess: () => setLessonModalOpen(false),
            });
        } else {
            lessonForm.post(`/admin/lms/courses/${course.route_key}/lessons`, {
                preserveScroll: true,
                onSuccess: () => setLessonModalOpen(false),
            });
        }
    };

    const handleReorderLesson = (lessonKey, direction) => {
        router.patch(`/admin/lms/courses/${course.route_key}/lessons/${lessonKey}/reorder`, { direction }, { preserveScroll: true });
    };

    const handleDeleteLesson = (lesson) => {
        askConfirm({
            title: 'Delete Lesson',
            message: `Delete lesson "${lesson.title}"? Student completions for this lesson will also be removed.`,
            confirmLabel: 'Delete Lesson',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/courses/${course.route_key}/lessons/${lesson.route_key}`, { preserveScroll: true }),
        });
    };

    const handleAssignInstructor = (e) => {
        e.preventDefault();
        setSavingInstructor(true);
        router.patch(`/admin/lms/courses/${course.route_key}/assign-instructor`, {
            instructor_id: selectedInstructorId || null,
        }, {
            preserveScroll: true,
            onFinish: () => setSavingInstructor(false),
        });
    };

    return (
        <AdminLayout>
            <Head title={`${course.title} | Course Hub`} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <AdminBackButton
                    href="/admin/lms/courses"
                    label="Back to Courses Directory"
                    isDirty={Boolean((lessonModalOpen && lessonForm.isDirty) || String(selectedInstructorId) !== String(course?.instructor_id || ''))}
                    style={{ marginBottom: 0 }}
                />
                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <Link
                        href={`/admin/lms/materials?course_id=${course.route_key}`}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                            padding: '0.52rem 0.9rem', borderRadius: '8px',
                            border: '1px solid var(--border-color)', background: 'var(--bg-card)',
                            color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.8rem', textDecoration: 'none',
                        }}
                    >
                        <Plus size={14} /> Add Material
                    </Link>
                    <Link
                        href={`/admin/lms/assignments?course_id=${course.route_key}`}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                            padding: '0.52rem 0.9rem', borderRadius: '8px',
                            border: '1px solid var(--border-color)', background: 'var(--bg-card)',
                            color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.8rem', textDecoration: 'none',
                        }}
                    >
                        <Plus size={14} /> Add Assignment
                    </Link>
                    <Link
                        href={`/admin/lms/courses/${course.route_key}/edit`}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                            padding: '0.52rem 1rem', borderRadius: '8px',
                            background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                            fontWeight: 700, fontSize: '0.8rem', textDecoration: 'none',
                        }}
                    >
                        <Edit3 size={14} /> Edit Course
                    </Link>
                </div>
            </div>

            {/* Course Header Banner */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: course.thumbnail ? '160px 1fr' : '1fr', gap: '1.35rem', alignItems: 'center' }}>
                {course.thumbnail && (
                    <img src={course.thumbnail} alt={course.title} style={{ width: '160px', height: '115px', objectFit: 'cover', borderRadius: '12px' }} />
                )}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>{course.category}</span>
                        <span style={{
                            padding: '0.16rem 0.55rem', borderRadius: '20px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase',
                            background: course.status === 'published' ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)',
                            color: course.status === 'published' ? '#10b981' : '#d97706',
                        }}>
                            {course.status}
                        </span>
                        <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>/{course.slug}</span>
                    </div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 0.45rem' }}>{course.title}</h1>
                    <p style={{ margin: '0 0 0.85rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{course.description}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem', fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                        <span>Duration: <strong>{course.duration}</strong></span>
                        <span>Level: <strong>{course.level}</strong></span>
                        <span>Total Lessons: <strong>{course.total_lessons}</strong></span>
                        <span>Certificate: <strong>{course.certificate_template?.name || 'Auto-matched / Default'}</strong></span>
                    </div>
                </div>
            </div>

            {/* Two-Column Hub: Instructor + Syllabus | Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.35rem', marginBottom: '1.5rem' }}>
                {/* Lead Instructor & Reassign */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <UserCheck size={16} style={{ color: 'var(--accent-gold)' }} />
                            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Lead Instructor</h2>
                        </div>
                        {course.instructor && (
                            <Link href={`/admin/lms/instructors/${course.instructor.route_key}/edit`} style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>
                                Edit Profile ↗
                            </Link>
                        )}
                    </div>

                    {course.instructor ? (
                        <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginBottom: '1rem', padding: '0.85rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}>
                            {course.instructor.avatar_url ? (
                                <img src={course.instructor.avatar_url} alt={course.instructor.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                                    {(course.instructor.name || 'IN').slice(0, 2).toUpperCase()}
                                </div>
                            )}
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--text-primary)' }}>{course.instructor.name}</div>
                                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)' }}>{course.instructor.title}</div>
                                {course.instructor.company && <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{course.instructor.company}</div>}
                            </div>
                        </div>
                    ) : (
                        <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px dashed var(--border-color)', marginBottom: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            Display Label: <strong style={{ color: 'var(--text-primary)' }}>{course.instructor_name}</strong> (not linked to a faculty record yet)
                        </div>
                    )}

                    <form onSubmit={handleAssignInstructor} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <select
                            value={selectedInstructorId}
                            onChange={e => setSelectedInstructorId(e.target.value)}
                            style={{ flex: 1, padding: '0.55rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.82rem' }}
                        >
                            <option value="">— Unassigned —</option>
                            {instructors.map(inst => (
                                <option key={inst.id} value={String(inst.id)}>{inst.name} ({inst.title})</option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            disabled={savingInstructor}
                            style={{ padding: '0.56rem 0.9rem', borderRadius: '8px', border: 'none', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                        >
                            {savingInstructor ? 'Saving...' : 'Assign'}
                        </button>
                    </form>
                </div>

                {/* Syllabus Modules */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <BookOpen size={16} style={{ color: 'var(--accent-gold)' }} />
                            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Curriculum Modules ({course.modules?.length || 0})</h2>
                        </div>
                        <Link href={`/admin/lms/courses/${course.route_key}/edit`} style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>
                            Reorder / Edit
                        </Link>
                    </div>
                    {Array.isArray(course.modules) && course.modules.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                            {course.modules.map((m, idx) => (
                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.52rem 0.75rem', borderRadius: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.83rem' }}>
                                    <span style={{ fontWeight: 800, color: 'var(--accent-gold)', fontSize: '0.75rem' }}>{String(idx + 1).padStart(2, '0')}</span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{m}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>No curriculum modules configured yet.</p>
                    )}
                </div>
            </div>

            {/* Structured Course Lessons Builder */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <PlayCircle size={17} style={{ color: 'var(--accent-gold)' }} />
                            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>Course Lessons &amp; Curriculum Player Content ({lessons.length})</h2>
                        </div>
                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            Students read/watch these lessons inside the Student Course Player and mark each lesson complete to advance progress automatically.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openAddLesson}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                            padding: '0.52rem 0.95rem', borderRadius: '8px', border: 'none',
                            background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                            fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
                        }}
                    >
                        <Plus size={14} /> Add Lesson
                    </button>
                </div>

                {lessons.length === 0 ? (
                    <div style={{ padding: '1.75rem', borderRadius: '10px', border: '1px dashed var(--border-color)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                        No structured lessons added yet. Click <strong>Add Lesson</strong> to create interactive reading guides, videos, or labs for enrolled students.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '0.6rem' }}>
                        {lessons.map((lesson, idx) => (
                            <div key={lesson.id} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '1 1 320px', minWidth: 0 }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', fontWeight: 800, fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        {String(idx + 1).padStart(2, '0')}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.18rem' }}>
                                            <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>{lesson.module_name}</span>
                                            <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '0.1rem 0.45rem', borderRadius: '6px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', textTransform: 'uppercase' }}>
                                                {lesson.lesson_type}
                                            </span>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{lesson.duration_minutes} min</span>
                                            {!lesson.is_published && (
                                                <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#d97706', background: 'rgba(245,158,11,0.14)', padding: '0.1rem 0.45rem', borderRadius: '6px' }}>Draft</span>
                                            )}
                                            {lesson.learning_material && (
                                                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#10b981' }}>+ {lesson.learning_material.title}</span>
                                            )}
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>{lesson.title}</div>
                                        {lesson.summary && (
                                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '640px' }}>
                                                {lesson.summary}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <button type="button" onClick={() => handleReorderLesson(lesson.route_key, 'up')} disabled={idx === 0} title="Move Up" style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-secondary)', cursor: idx === 0 ? 'not-allowed' : 'pointer' }}>
                                        <ArrowUp size={13} />
                                    </button>
                                    <button type="button" onClick={() => handleReorderLesson(lesson.route_key, 'down')} disabled={idx === lessons.length - 1} title="Move Down" style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-secondary)', cursor: idx === lessons.length - 1 ? 'not-allowed' : 'pointer' }}>
                                        <ArrowDown size={13} />
                                    </button>
                                    <button type="button" onClick={() => openEditLesson(lesson)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.4rem 0.65rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer' }}>
                                        <Edit3 size={12} /> Edit
                                    </button>
                                    <button type="button" onClick={() => handleDeleteLesson(lesson)} style={{ padding: '0.4rem 0.55rem', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.28)', background: 'rgba(239,68,68,0.08)', color: '#ef4444', cursor: 'pointer' }}>
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Materials & Assignments Two-Column Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.35rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <Library size={16} style={{ color: 'var(--accent-gold)' }} />
                            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Study Materials ({materials.length})</h2>
                        </div>
                        <Link href={`/admin/lms/materials?course_id=${course.route_key}`} style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>
                            Manage / Add +
                        </Link>
                    </div>
                    {materials.length === 0 ? (
                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>No study materials linked to this course yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                            {materials.map(mat => (
                                <div key={mat.id} style={{ padding: '0.72rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>{mat.title}</div>
                                        <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{mat.topic} • {mat.type} • {mat.delivery_mode || 'url'}</div>
                                    </div>
                                    {mat.has_file ? (
                                        <a href={`/admin/lms/materials/${mat.route_key}/download`} style={{ color: 'var(--accent-gold)', fontSize: '0.75rem', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Download size={13} /> File
                                        </a>
                                    ) : mat.resource_url ? (
                                        <a href={mat.resource_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-gold)', fontSize: '0.75rem', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <ExternalLink size={13} /> Open
                                        </a>
                                    ) : (
                                        <span style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>Guide</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <ClipboardCheck size={16} style={{ color: 'var(--accent-gold)' }} />
                            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Assignments ({assignments.length})</h2>
                        </div>
                        <Link href={`/admin/lms/assignments?course_id=${course.route_key}`} style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>
                            Manage / Add +
                        </Link>
                    </div>
                    {assignments.length === 0 ? (
                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>No assignments created for this course yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                            {assignments.map(a => (
                                <div key={a.id} style={{ padding: '0.72rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>{a.title}</div>
                                        <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                                            {a.module_name || 'General'} • Max {a.max_score} pts {a.due_date ? `• Due ${String(a.due_date).slice(0, 10)}` : ''}
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent-gold)', background: 'var(--accent-gold-subtle)', padding: '0.2rem 0.55rem', borderRadius: '20px' }}>
                                        {a.submissions_count || 0} submissions
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Enrolled Students Roster */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Users size={16} style={{ color: 'var(--accent-gold)' }} />
                        <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>Enrolled Students ({enrollments.length})</h2>
                    </div>
                    <Link href="/admin/lms/students" style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>
                        Manage All Students ↗
                    </Link>
                </div>

                {enrollments.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>No students enrolled in this course yet.</p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.73rem', textTransform: 'uppercase' }}>
                                    <th style={{ padding: '0.6rem' }}>Student</th>
                                    <th style={{ padding: '0.6rem' }}>Cohort / Target</th>
                                    <th style={{ padding: '0.6rem' }}>Progress</th>
                                    <th style={{ padding: '0.6rem' }}>Status</th>
                                    <th style={{ padding: '0.6rem', textAlign: 'right' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {enrollments.map(en => (
                                    <tr key={en.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.68rem 0.6rem' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{en.user?.name || 'Student'}</div>
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{en.user?.email}</div>
                                        </td>
                                        <td style={{ padding: '0.68rem 0.6rem', color: 'var(--text-secondary)' }}>
                                            {en.user?.cohort || '—'}
                                        </td>
                                        <td style={{ padding: '0.68rem 0.6rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
                                            {en.progress_percent}% ({en.completed_lessons}/{course.total_lessons})
                                        </td>
                                        <td style={{ padding: '0.68rem 0.6rem', textTransform: 'uppercase', fontSize: '0.72rem', fontWeight: 700 }}>
                                            {en.status}
                                        </td>
                                        <td style={{ padding: '0.68rem 0.6rem', textAlign: 'right' }}>
                                            {en.user && (
                                                <Link href={`/admin/lms/students/${en.user.route_key}`} style={{ color: 'var(--accent-gold)', fontWeight: 700, textDecoration: 'none', fontSize: '0.78rem' }}>
                                                    View Student ↗
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Lesson Create / Edit Modal */}
            {lessonModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    style={{
                        position: 'fixed', inset: 0, zIndex: 9999,
                        background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
                    }}
                    onClick={() => !lessonForm.processing && setLessonModalOpen(false)}
                >
                    <form
                        onSubmit={handleSaveLesson}
                        onClick={e => e.stopPropagation()}
                        style={{
                            width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto',
                            background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                            borderRadius: '16px', padding: '1.5rem', boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
                            display: 'grid', gap: '0.95rem',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800 }}>
                                {editingLesson ? `Edit Lesson: ${editingLesson.title}` : 'Add Course Lesson'}
                            </h3>
                            <button type="button" onClick={() => setLessonModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>Module Name *</label>
                                <input
                                    type="text"
                                    required
                                    list="course-modules-datalist"
                                    value={lessonForm.data.module_name}
                                    onChange={e => lessonForm.setData('module_name', e.target.value)}
                                    style={{ width: '100%', padding: '0.58rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.86rem' }}
                                    placeholder="e.g. Web Architecture & Git Workflows"
                                />
                                <datalist id="course-modules-datalist">
                                    {(course.modules || []).map((m, idx) => (
                                        <option key={idx} value={m} />
                                    ))}
                                </datalist>
                                {lessonForm.errors.module_name && <p style={{ color: '#ef4444', fontSize: '0.74rem', margin: '0.2rem 0 0' }}>{lessonForm.errors.module_name}</p>}
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>Lesson Type &amp; Duration *</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 95px', gap: '0.45rem' }}>
                                    <select
                                        value={lessonForm.data.lesson_type}
                                        onChange={e => lessonForm.setData('lesson_type', e.target.value)}
                                        style={{ width: '100%', padding: '0.58rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.86rem' }}
                                    >
                                        <option value="reading">Reading Lesson</option>
                                        <option value="video">Video Lecture</option>
                                        <option value="lab">Hands-On Lab</option>
                                        <option value="link">External Resource</option>
                                    </select>
                                    <input
                                        type="number"
                                        min={1}
                                        max={600}
                                        required
                                        value={lessonForm.data.duration_minutes}
                                        onChange={e => lessonForm.setData('duration_minutes', parseInt(e.target.value || '20', 10))}
                                        title="Duration in minutes"
                                        style={{ width: '100%', padding: '0.58rem 0.65rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.86rem' }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>Lesson Title *</label>
                            <input
                                type="text"
                                required
                                value={lessonForm.data.title}
                                onChange={e => lessonForm.setData('title', e.target.value)}
                                placeholder="e.g., HTTP Lifecycle, Semantic HTML & Git Workflows"
                                style={{ width: '100%', padding: '0.58rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.86rem' }}
                            />
                            {lessonForm.errors.title && <p style={{ color: '#ef4444', fontSize: '0.74rem', margin: '0.2rem 0 0' }}>{lessonForm.errors.title}</p>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>Short Summary</label>
                            <input
                                type="text"
                                value={lessonForm.data.summary}
                                onChange={e => lessonForm.setData('summary', e.target.value)}
                                placeholder="What the student will learn in this lesson..."
                                style={{ width: '100%', padding: '0.58rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.86rem' }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                                Video / Lab URL (Optional — YouTube, Vimeo, or HTTPS URL)
                            </label>
                            <input
                                type="url"
                                value={lessonForm.data.video_url}
                                onChange={e => lessonForm.setData('video_url', e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=... or https://..."
                                style={{ width: '100%', padding: '0.58rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.86rem' }}
                            />
                            {lessonForm.errors.video_url && <p style={{ color: '#ef4444', fontSize: '0.74rem', margin: '0.2rem 0 0' }}>{lessonForm.errors.video_url}</p>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>Lesson Study Guide &amp; Notes</label>
                            <textarea
                                rows={5}
                                value={lessonForm.data.content}
                                onChange={e => lessonForm.setData('content', e.target.value)}
                                placeholder="Full lesson instructions, code walkthroughs, key takeaways, and practice steps..."
                                style={{ width: '100%', padding: '0.62rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.86rem' }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.9rem', alignItems: 'center' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>Attach Course Material (Optional)</label>
                                <select
                                    value={lessonForm.data.learning_material_id}
                                    onChange={e => lessonForm.setData('learning_material_id', e.target.value)}
                                    style={{ width: '100%', padding: '0.56rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.84rem' }}
                                >
                                    <option value="">None</option>
                                    {materials.map(m => (
                                        <option key={m.id} value={String(m.id)}>{m.title} ({m.delivery_mode || 'url'})</option>
                                    ))}
                                </select>
                            </div>

                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', marginTop: '1.1rem' }}>
                                <input
                                    type="checkbox"
                                    checked={Boolean(lessonForm.data.is_published)}
                                    onChange={e => lessonForm.setData('is_published', e.target.checked)}
                                />
                                Published
                            </label>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', paddingTop: '0.4rem' }}>
                            <button type="button" onClick={() => setLessonModalOpen(false)} style={{ padding: '0.62rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer' }}>
                                Cancel
                            </button>
                            <button type="submit" disabled={lessonForm.processing} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.62rem 1.2rem', borderRadius: '8px', border: 'none', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer' }}>
                                <Save size={14} /> {lessonForm.processing ? 'Saving...' : editingLesson ? 'Update Lesson' : 'Create Lesson'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
