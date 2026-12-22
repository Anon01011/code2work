import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import {
    BookOpen, Briefcase, Edit3, ExternalLink, GraduationCap,
    Mail, Phone, Plus, Search, Trash2, UserCheck, Users
} from 'lucide-react';

export default function Instructors({ instructors = [], filters = {}, stats = {} }) {
    const { settings } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const applyFilter = (nextStatus = statusFilter) => {
        router.get('/admin/lms/instructors', {
            search: search.trim(),
            status: nextStatus,
        }, { preserveState: true, replace: true });
    };

    const handleDelete = (inst) => {
        askConfirm({
            title: 'Remove Instructor',
            message: `Remove instructor "${inst.name}"? Assigned courses will remain intact with their instructor slot unassigned.`,
            confirmLabel: 'Remove Instructor',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/instructors/${inst.route_key}`, { preserveScroll: true }),
        });
    };

    const safeHttpUrl = (val) => (typeof val === 'string' && /^https?:\/\//i.test(val.trim())) ? val.trim() : null;

    return (
        <AdminLayout>
            <Head title={pageTitle('Instructors & Faculty — Admin', settings)} />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0 }}>Instructors &amp; Faculty</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                        Create faculty profiles, manage specialties, and assign lead instructors to LMS courses.
                    </p>
                </div>
                <Link
                    href="/admin/lms/instructors/create"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                        padding: '0.68rem 1.1rem', borderRadius: '8px',
                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                        color: 'var(--btn-primary-text, #ffffff)',
                        fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none',
                    }}
                >
                    <Plus size={16} /> Add Instructor
                </Link>
            </div>

            {/* Summary Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.9rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Faculty</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{stats.total ?? instructors.length}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active Instructors</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: '#10b981', marginTop: '0.25rem' }}>{stats.active ?? 0}</div>
                </div>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Course Assignments</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.25rem' }}>{stats.assignedCourses ?? 0}</div>
                </div>
            </div>

            {/* Search & Status Filters */}
            <form
                onSubmit={(e) => { e.preventDefault(); applyFilter(statusFilter); }}
                style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}
            >
                <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '420px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name, title, email, or specialty..."
                        style={{
                            width: '100%', padding: '0.62rem 0.85rem 0.62rem 2.3rem',
                            borderRadius: '8px', border: '1px solid var(--border-color)',
                            background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.86rem',
                        }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {['all', 'active', 'inactive'].map(st => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => { setStatusFilter(st); applyFilter(st); }}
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
                <button
                    type="submit"
                    style={{
                        padding: '0.58rem 0.95rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                        background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                    }}
                >
                    Search
                </button>
            </form>

            {/* Instructors Grid */}
            {instructors.length === 0 ? (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '3rem', textAlign: 'center' }}>
                    <UserCheck size={34} style={{ color: 'var(--accent-gold)', marginBottom: '0.75rem' }} />
                    <h3 style={{ margin: '0 0 0.4rem', fontWeight: 800 }}>No Instructors Found</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.2rem' }}>
                        Add your first faculty instructor to assign them to published or draft LMS courses.
                    </p>
                    <Link
                        href="/admin/lms/instructors/create"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.62rem 1rem', borderRadius: '8px',
                            background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                            fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none',
                        }}
                    >
                        <Plus size={15} /> Create Instructor
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '1.15rem' }}>
                    {instructors.map(inst => {
                        const initials = (inst.name || 'IN').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
                        const lnUrl = safeHttpUrl(inst.linkedin_url);
                        const ghUrl = safeHttpUrl(inst.github_url);
                        return (
                            <div key={inst.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', minWidth: 0 }}>
                                        {inst.avatar_url ? (
                                            <img src={inst.avatar_url} alt={inst.name} style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                                        ) : (
                                            <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', border: '1px solid var(--accent-soft-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', flexShrink: 0 }}>
                                                {initials}
                                            </div>
                                        )}
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inst.name}</div>
                                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)' }}>{inst.title}</div>
                                            {inst.company && <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{inst.company}</div>}
                                        </div>
                                    </div>
                                    <span style={{
                                        padding: '0.2rem 0.55rem', borderRadius: '20px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', flexShrink: 0,
                                        background: inst.is_active ? 'rgba(16,185,129,0.12)' : 'rgba(148,163,184,0.16)',
                                        color: inst.is_active ? '#10b981' : 'var(--text-secondary)',
                                    }}>
                                        {inst.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                {inst.specialties && (
                                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                        <strong style={{ color: 'var(--text-primary)' }}>Specialties:</strong> {inst.specialties}
                                    </div>
                                )}

                                {(inst.email || inst.phone) && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                        {inst.email && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={12} /> {inst.email}</span>}
                                        {inst.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Phone size={12} /> {inst.phone}</span>}
                                    </div>
                                )}

                                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.7rem' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                                        Assigned Courses ({inst.courses_count ?? inst.courses?.length ?? 0})
                                    </div>
                                    {inst.courses && inst.courses.length > 0 ? (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                                            {inst.courses.map(c => (
                                                <Link
                                                    key={c.id}
                                                    href={`/admin/lms/courses/${c.route_key}`}
                                                    style={{
                                                        fontSize: '0.72rem', fontWeight: 600, padding: '0.22rem 0.55rem',
                                                        borderRadius: '6px', background: 'var(--bg-secondary)',
                                                        border: '1px solid var(--border-color)', color: 'var(--text-primary)',
                                                        textDecoration: 'none',
                                                    }}
                                                >
                                                    {c.title}
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>No courses assigned yet</span>
                                    )}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                                    <div style={{ display: 'flex', gap: '0.55rem' }}>
                                        {lnUrl && <a href={lnUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.74rem', color: 'var(--accent-gold)', textDecoration: 'none', fontWeight: 700 }}>LinkedIn ↗</a>}
                                        {ghUrl && <a href={ghUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 700 }}>GitHub ↗</a>}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                                        <Link
                                            href={`/admin/lms/instructors/${inst.route_key}/edit`}
                                            style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                                padding: '0.42rem 0.72rem', borderRadius: '6px',
                                                border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
                                                color: 'var(--text-primary)', fontSize: '0.76rem', fontWeight: 700, textDecoration: 'none',
                                            }}
                                        >
                                            <Edit3 size={13} /> Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(inst)}
                                            style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                                padding: '0.42rem 0.65rem', borderRadius: '6px',
                                                border: '1px solid rgba(239,68,68,0.28)', background: 'rgba(239,68,68,0.08)',
                                                color: '#ef4444', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                                            }}
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
