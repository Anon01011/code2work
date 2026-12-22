import React, { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import {
    Award, BookOpen, ClipboardCheck, Edit3, Eye, FolderKanban, GraduationCap,
    Library, Plus, Search, Trash2, UserCheck, Users
} from 'lucide-react';

export default function Courses({ courses = [], instructors = [], categories = [] }) {
    const { settings } = usePage().props;
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const filteredCourses = useMemo(() => {
        const q = search.trim().toLowerCase();
        return courses.filter(c => {
            const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
            const matchesCategory = categoryFilter === 'all' || (c.category || '').toLowerCase() === categoryFilter.toLowerCase();
            const instName = (c.instructor?.name || c.instructor_name || '').toLowerCase();
            const matchesQuery = !q ||
                (c.title || '').toLowerCase().includes(q) ||
                (c.category || '').toLowerCase().includes(q) ||
                (c.slug || '').toLowerCase().includes(q) ||
                instName.includes(q);
            return matchesStatus && matchesCategory && matchesQuery;
        });
    }, [courses, search, statusFilter, categoryFilter]);

    const publishedCount = courses.filter(c => c.status === 'published').length;
    const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrollments_count || 0), 0);
    const totalMaterials = courses.reduce((sum, c) => sum + (c.learning_materials_count || 0), 0);

    const handleDelete = (c) => {
        askConfirm({
            title: 'Delete Course',
            message: `Delete course "${c.title}"? This will also remove associated materials, assignments, and enrollments.`,
            confirmLabel: 'Delete Course',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/courses/${c.route_key}`, { preserveScroll: true }),
        });
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Courses Manager — Admin', settings)} />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0 }}>LMS Courses Directory</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                        Create courses, assign instructors, manage syllabus modules, materials, and assignments from each Course Hub.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <Link
                        href="/admin/lms/categories"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.62rem 1rem', borderRadius: '8px',
                            border: '1px solid var(--border-color)', background: 'var(--bg-card)',
                            color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none',
                        }}
                    >
                        <FolderKanban size={15} /> Categories ({categories.length})
                    </Link>
                    <Link
                        href="/admin/lms/instructors"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.62rem 1rem', borderRadius: '8px',
                            border: '1px solid var(--border-color)', background: 'var(--bg-card)',
                            color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none',
                        }}
                    >
                        <UserCheck size={15} /> Instructors ({instructors.length})
                    </Link>
                    <Link
                        href="/admin/lms/courses/create"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.65rem 1.15rem', borderRadius: '8px',
                            background: 'var(--btn-primary-bg, var(--accent-gold))',
                            color: 'var(--btn-primary-text, #ffffff)',
                            fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none',
                        }}
                    >
                        <Plus size={16} /> Create Course
                    </Link>
                </div>
            </div>

            {/* Summary KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.9rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Courses</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{courses.length}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Published</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: '#10b981', marginTop: '0.25rem' }}>{publishedCount}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active Enrollments</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.25rem' }}>{totalEnrollments}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Study Materials</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{totalMaterials}</div>
                </div>
            </div>

            {/* Filter Bar */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '420px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Filter courses by title, category, or instructor..."
                        style={{
                            width: '100%', padding: '0.62rem 0.85rem 0.62rem 2.3rem',
                            borderRadius: '8px', border: '1px solid var(--border-color)',
                            background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.86rem',
                        }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {['all', 'published', 'draft'].map(st => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => setStatusFilter(st)}
                            style={{
                                padding: '0.55rem 0.9rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                                border: statusFilter === st ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                background: statusFilter === st ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                color: statusFilter === st ? 'var(--accent-gold)' : 'var(--text-secondary)',
                                textTransform: 'capitalize',
                            }}
                        >
                            {st}
                        </button>
                    ))}
                </div>
                {categories.length > 0 && (
                    <select
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value)}
                        style={{
                            padding: '0.55rem 0.85rem', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 600,
                            border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)',
                        }}
                    >
                        <option value="all">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.name}>{cat.name}</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Courses List */}
            {filteredCourses.length === 0 ? (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '3rem', textAlign: 'center' }}>
                    <GraduationCap size={34} style={{ color: 'var(--accent-gold)', marginBottom: '0.75rem' }} />
                    <h3 style={{ margin: '0 0 0.4rem', fontWeight: 800 }}>No Courses Match</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.2rem' }}>
                        Create a new course and assign an instructor, syllabus, and certificate template.
                    </p>
                    <Link
                        href="/admin/lms/courses/create"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.62rem 1rem', borderRadius: '8px',
                            background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                            fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none',
                        }}
                    >
                        <Plus size={15} /> Create First Course
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {filteredCourses.map(c => (
                        <div key={c.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.2rem 1.35rem', display: 'flex', justifyContent: 'space-between', gap: '1.1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: '1 1 380px', minWidth: 0 }}>
                                {c.thumbnail ? (
                                    <img src={c.thumbnail} alt={c.title} style={{ width: '92px', height: '68px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 }} />
                                ) : (
                                    <div style={{ width: '92px', height: '68px', borderRadius: '10px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <GraduationCap size={26} />
                                    </div>
                                )}
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>{c.category}</span>
                                        <span style={{
                                            padding: '0.15rem 0.5rem', borderRadius: '20px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase',
                                            background: c.status === 'published' ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)',
                                            color: c.status === 'published' ? '#10b981' : '#d97706',
                                        }}>
                                            {c.status}
                                        </span>
                                        {c.certificate_template && (
                                            <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '6px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Award size={11} style={{ color: 'var(--accent-gold)' }} /> {c.certificate_template.name}
                                            </span>
                                        )}
                                    </div>
                                    <Link href={`/admin/lms/courses/${c.route_key}`} style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--text-primary)', textDecoration: 'none', display: 'block' }}>
                                        {c.title}
                                    </Link>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                        <span>Lead Instructor: <strong style={{ color: 'var(--text-primary)' }}>{c.instructor?.name || c.instructor_name}</strong></span>
                                        <span>• {c.duration}</span>
                                        <span>• {c.level}</span>
                                        <span>• {c.total_lessons} Lessons</span>
                                    </div>
                                </div>
                            </div>

                            {/* Counts + Action Buttons */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', gap: '0.65rem', fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                    <span title="Enrolled Students" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Users size={13} /> {c.enrollments_count || 0}</span>
                                    <span title="Course Materials" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Library size={13} /> {c.learning_materials_count || 0}</span>
                                    <span title="Assignments" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><ClipboardCheck size={13} /> {c.assignments_count || 0}</span>
                                </div>

                                <div style={{ display: 'flex', gap: '0.45rem' }}>
                                    <Link
                                        href={`/admin/lms/courses/${c.route_key}`}
                                        style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                            padding: '0.46rem 0.8rem', borderRadius: '7px',
                                            background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                            fontWeight: 700, fontSize: '0.78rem', textDecoration: 'none',
                                        }}
                                    >
                                        <Eye size={13} /> Manage Course
                                    </Link>
                                    <Link
                                        href={`/admin/lms/courses/${c.route_key}/edit`}
                                        style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                            padding: '0.46rem 0.72rem', borderRadius: '7px',
                                            border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
                                            color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.78rem', textDecoration: 'none',
                                        }}
                                    >
                                        <Edit3 size={13} /> Edit
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(c)}
                                        style={{
                                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                            padding: '0.46rem 0.65rem', borderRadius: '7px',
                                            border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)',
                                            color: '#ef4444', cursor: 'pointer',
                                        }}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
