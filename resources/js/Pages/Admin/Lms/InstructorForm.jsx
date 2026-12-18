import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import MediaPickerModal from '@/Components/MediaPickerModal';
import { pageTitle } from '@/lib/branding';
import { ArrowLeft, Image, Save, UserCheck } from 'lucide-react';

export default function InstructorForm({ instructor = null }) {
    const { settings } = usePage().props;
    const isEdit = Boolean(instructor?.id);
    const [mediaOpen, setMediaOpen] = useState(false);

    const form = useForm({
        name: instructor?.name || '',
        email: instructor?.email || '',
        phone: instructor?.phone || '',
        title: instructor?.title || '',
        company: instructor?.company || '',
        specialties: instructor?.specialties || '',
        bio: instructor?.bio || '',
        avatar_url: instructor?.avatar_url || '',
        linkedin_url: instructor?.linkedin_url || '',
        github_url: instructor?.github_url || '',
        is_active: instructor?.is_active ?? true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            form.put(`/admin/lms/instructors/${instructor.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/lms/instructors', { preserveScroll: true });
        }
    };

    const inputStyle = {
        width: '100%', padding: '0.62rem 0.8rem', borderRadius: '8px',
        border: '1px solid var(--border-color)', background: 'var(--bg-primary)',
        color: 'var(--text-primary)', fontSize: '0.88rem',
    };
    const labelStyle = {
        display: 'block', fontSize: '0.75rem', fontWeight: 700,
        color: 'var(--text-secondary)', marginBottom: '0.35rem', textTransform: 'uppercase',
    };

    return (
        <AdminLayout>
            <Head title={pageTitle(isEdit ? `Edit ${instructor.name} — Admin` : 'Add Instructor — Admin', settings)} />

            <div style={{ marginBottom: '1.25rem' }}>
                <Link href="/admin/lms/instructors" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-gold)', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}>
                    <ArrowLeft size={15} /> Back to Instructors Directory
                </Link>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>
                        {isEdit ? `Edit Instructor: ${instructor.name}` : 'Add New Instructor'}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '0.25rem 0 0' }}>
                        Manage faculty bio, contact profile, specialties, and active roster availability.
                    </p>
                </div>
            </div>

            <div className={isEdit ? 'c2w-editor-split' : undefined} style={{ display: 'grid', gridTemplateColumns: isEdit ? 'minmax(320px, 2fr) minmax(260px, 1fr)' : '1fr', gap: '1.5rem', alignItems: 'start', maxWidth: isEdit ? '1200px' : '820px' }}>
                <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.6rem', display: 'grid', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Full Name *</label>
                            <input type="text" required value={form.data.name} onChange={e => form.setData('name', e.target.value)} style={inputStyle} placeholder="e.g., Rohan Kulkarni" />
                            {form.errors.name && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.name}</p>}
                        </div>
                        <div>
                            <label style={labelStyle}>Role / Faculty Title *</label>
                            <input type="text" required value={form.data.title} onChange={e => form.setData('title', e.target.value)} style={inputStyle} placeholder="e.g., Principal Full Stack Architect" />
                            {form.errors.title && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.title}</p>}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Email (Admin Only)</label>
                            <input type="email" value={form.data.email} onChange={e => form.setData('email', e.target.value)} style={inputStyle} placeholder="instructor@example.com" />
                            {form.errors.email && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.email}</p>}
                        </div>
                        <div>
                            <label style={labelStyle}>Phone (Admin Only)</label>
                            <input type="text" value={form.data.phone} onChange={e => form.setData('phone', e.target.value)} style={inputStyle} placeholder="+1 (415) 555-0211" />
                            {form.errors.phone && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.phone}</p>}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Company / Background</label>
                            <input type="text" value={form.data.company} onChange={e => form.setData('company', e.target.value)} style={inputStyle} placeholder="e.g., ex-Stripe • 11 Yrs Exp" />
                        </div>
                        <div>
                            <label style={labelStyle}>Specialties</label>
                            <input type="text" value={form.data.specialties} onChange={e => form.setData('specialties', e.target.value)} style={inputStyle} placeholder="React, Node.js, Spring Boot, SQL" />
                        </div>
                    </div>

                    <div>
                        <label style={labelStyle}>Avatar Image URL</label>
                        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                            <input type="text" value={form.data.avatar_url} onChange={e => form.setData('avatar_url', e.target.value)} style={inputStyle} placeholder="/storage/uploads/... or https://..." />
                            <button
                                type="button"
                                onClick={() => setMediaOpen(true)}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap',
                                    padding: '0.62rem 0.9rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                    background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
                                }}
                            >
                                <Image size={15} /> Choose
                            </button>
                        </div>
                        {form.errors.avatar_url && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.avatar_url}</p>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>LinkedIn Profile URL</label>
                            <input type="url" value={form.data.linkedin_url} onChange={e => form.setData('linkedin_url', e.target.value)} style={inputStyle} placeholder="https://linkedin.com/in/..." />
                            {form.errors.linkedin_url && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.linkedin_url}</p>}
                        </div>
                        <div>
                            <label style={labelStyle}>GitHub Profile URL</label>
                            <input type="url" value={form.data.github_url} onChange={e => form.setData('github_url', e.target.value)} style={inputStyle} placeholder="https://github.com/..." />
                            {form.errors.github_url && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.github_url}</p>}
                        </div>
                    </div>

                    <div>
                        <label style={labelStyle}>Instructor Bio</label>
                        <textarea rows={4} value={form.data.bio} onChange={e => form.setData('bio', e.target.value)} style={inputStyle} placeholder="Describe teaching experience, engineering domains, and mentorship approach..." />
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        <input
                            type="checkbox"
                            checked={Boolean(form.data.is_active)}
                            onChange={e => form.setData('is_active', e.target.checked)}
                        />
                        Active Faculty Member (visible on public Mentors sections and assignable to new courses)
                    </label>

                    <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '0.4rem' }}>
                        <button
                            type="submit"
                            disabled={form.processing}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                                padding: '0.72rem 1.35rem', borderRadius: '8px', border: 'none',
                                background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
                            }}
                        >
                            <Save size={15} /> {isEdit ? 'Save Instructor Changes' : 'Create Instructor'}
                        </button>
                        <Link
                            href="/admin/lms/instructors"
                            style={{
                                display: 'inline-flex', alignItems: 'center', padding: '0.72rem 1.15rem',
                                borderRadius: '8px', border: '1px solid var(--border-color)',
                                color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 700, fontSize: '0.86rem',
                            }}
                        >
                            Cancel
                        </Link>
                    </div>
                </form>

                {isEdit && (
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                            <UserCheck size={16} style={{ color: 'var(--accent-gold)' }} />
                            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800 }}>Assigned Courses ({instructor.courses?.length || 0})</h3>
                        </div>
                        {instructor.courses && instructor.courses.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                {instructor.courses.map(c => (
                                    <Link
                                        key={c.id}
                                        href={`/admin/lms/courses/${c.id}`}
                                        style={{
                                            display: 'block', padding: '0.75rem 0.9rem', borderRadius: '8px',
                                            border: '1px solid var(--border-color)', background: 'var(--bg-primary)',
                                            textDecoration: 'none',
                                        }}
                                    >
                                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.86rem' }}>{c.title}</div>
                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{c.category} • {c.status}</div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                No courses assigned yet. Assign this instructor inside any Course Editor or Course Hub.
                            </p>
                        )}
                    </div>
                )}
            </div>

            <MediaPickerModal
                isOpen={mediaOpen}
                onClose={() => setMediaOpen(false)}
                currentUrl={form.data.avatar_url}
                onSelectImage={(url) => form.setData('avatar_url', url)}
            />
        </AdminLayout>
    );
}
