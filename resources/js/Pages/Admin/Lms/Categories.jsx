import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import { ArrowLeft, Edit3, FolderKanban, Plus, Save, Trash2, X } from 'lucide-react';

export default function Categories({ categories = [] }) {
    const { settings } = usePage().props;
    const [editingId, setEditingId] = useState(null);
    const { askConfirm, confirmModal } = useConfirmDialog();

    const form = useForm({
        name: '',
        description: '',
        is_active: true,
    });

    const startEdit = (cat) => {
        setEditingId(cat.route_key);
        form.clearErrors();
        form.setData({
            name: cat.name || '',
            description: cat.description || '',
            is_active: Boolean(cat.is_active),
        });
    };

    const resetForm = () => {
        setEditingId(null);
        form.clearErrors();
        form.setData({
            name: '',
            description: '',
            is_active: true,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingId) {
            form.put(`/admin/lms/categories/${editingId}`, {
                preserveScroll: true,
                onSuccess: () => resetForm(),
            });
        } else {
            form.post('/admin/lms/categories', {
                preserveScroll: true,
                onSuccess: () => resetForm(),
            });
        }
    };

    const handleDelete = (cat) => {
        askConfirm({
            title: 'Delete Course Category',
            message: `Delete category "${cat.name}"? Existing courses remain intact and keep their category text.`,
            confirmLabel: 'Delete Category',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/categories/${cat.route_key}`, { preserveScroll: true }),
        });
    };

    const inputStyle = {
        width: '100%', padding: '0.62rem 0.8rem', borderRadius: '8px',
        border: '1px solid var(--border-color)', background: 'var(--bg-primary)',
        color: 'var(--text-primary)', fontSize: '0.88rem',
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Course Categories — Admin', settings)} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <AdminBackButton href="/admin/lms/courses" label="Back to Courses Directory" isDirty={form.isDirty} style={{ marginBottom: 0 }} />
                <Link
                    href="/admin/lms/courses/create"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.55rem 0.95rem', borderRadius: '8px',
                        background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                        fontWeight: 700, fontSize: '0.82rem', textDecoration: 'none',
                    }}
                >
                    <Plus size={15} /> Create Course
                </Link>
            </div>

            <div style={{ marginBottom: '1.4rem' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>Course Categories</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '0.25rem 0 0' }}>
                    Organize courses into clean tracks and manage dropdown options available in the Course Editor.
                </p>
            </div>

            <div className="c2w-admin-split">
                <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem', display: 'grid', gap: '0.95rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
                            {editingId ? 'Edit Category' : 'Add Course Category'}
                        </h2>
                        {editingId && (
                            <button type="button" onClick={resetForm} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Category Name *</label>
                        <input type="text" required value={form.data.name} onChange={e => form.setData('name', e.target.value)} style={inputStyle} placeholder="e.g., Cloud & DevOps" />
                        {form.errors.name && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.name}</p>}
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>Description</label>
                        <textarea rows={3} value={form.data.description} onChange={e => form.setData('description', e.target.value)} style={inputStyle} placeholder="Short summary of courses under this category..." />
                        {form.errors.description && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.description}</p>}
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer' }}>
                        <input type="checkbox" checked={Boolean(form.data.is_active)} onChange={e => form.setData('is_active', e.target.checked)} />
                        Active (available in Course Editor dropdown)
                    </label>

                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                        <button
                            type="submit"
                            disabled={form.processing}
                            style={{
                                flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                padding: '0.7rem 1rem', borderRadius: '8px', border: 'none',
                                background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
                            }}
                        >
                            <Save size={15} /> {editingId ? 'Update Category' : 'Create Category'}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                style={{ padding: '0.7rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', fontWeight: 700, cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem' }}>
                    <h2 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <FolderKanban size={17} style={{ color: 'var(--accent-gold)' }} /> All Categories ({categories.length})
                    </h2>

                    {categories.length === 0 ? (
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No categories created yet.</p>
                    ) : (
                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {categories.map(cat => (
                                <div key={cat.id} style={{ padding: '0.95rem 1.05rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                            <strong style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>{cat.name}</strong>
                                            <span style={{
                                                padding: '0.14rem 0.5rem', borderRadius: '20px', fontSize: '0.67rem', fontWeight: 700, textTransform: 'uppercase',
                                                background: cat.is_active ? 'rgba(16,185,129,0.12)' : 'rgba(148,163,184,0.16)',
                                                color: cat.is_active ? '#10b981' : 'var(--text-secondary)',
                                            }}>
                                                {cat.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', background: 'var(--accent-gold-subtle)', padding: '0.14rem 0.55rem', borderRadius: '20px' }}>
                                                {cat.courses_count ?? 0} courses
                                            </span>
                                        </div>
                                        {cat.description && <p style={{ margin: '0.3rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{cat.description}</p>}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                                        <button
                                            type="button"
                                            onClick={() => startEdit(cat)}
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.42rem 0.72rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.76rem', cursor: 'pointer' }}
                                        >
                                            <Edit3 size={13} /> Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(cat)}
                                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.42rem 0.65rem', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.28)', background: 'rgba(239,68,68,0.08)', color: '#ef4444', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            {confirmModal}
        </AdminLayout>
    );
}
