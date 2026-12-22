import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import { ArrowLeft, Edit3, FolderKanban, Plus, Save, Trash2, X } from 'lucide-react';

export default function BlogCategories({ categories = [] }) {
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
            form.put(`/admin/blog/categories/${editingId}`, {
                preserveScroll: true,
                onSuccess: () => resetForm(),
            });
        } else {
            form.post('/admin/blog/categories', {
                preserveScroll: true,
                onSuccess: () => resetForm(),
            });
        }
    };

    const handleDelete = (cat) => {
        askConfirm({
            title: 'Delete Blog Category',
            message: `Delete blog category "${cat.name}"? Existing articles remain intact and keep their category label.`,
            confirmLabel: 'Delete Category',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/blog/categories/${cat.route_key}`, { preserveScroll: true }),
        });
    };

    const inputStyle = {
        width: '100%', padding: '0.62rem 0.8rem', borderRadius: '8px',
        border: '1px solid var(--border-color)', background: 'var(--bg-primary)',
        color: 'var(--text-primary)', fontSize: '0.88rem',
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Blog Categories — Admin', settings)} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <AdminBackButton href="/admin/blog" label="Back to Blog Posts" isDirty={form.isDirty} style={{ marginBottom: 0 }} />
                <Link
                    href="/admin/blog/create"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.55rem 0.95rem', borderRadius: '8px',
                        background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                        fontWeight: 700, fontSize: '0.82rem', textDecoration: 'none',
                    }}
                >
                    <Plus size={15} /> New Blog Post
                </Link>
            </div>

            <div style={{ marginBottom: '1.4rem' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>Blog Categories</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '0.25rem 0 0' }}>
                    Manage article topics shown in the Blog Editor dropdown and public blog filter pills.
                </p>
            </div>

            <div className="c2w-admin-split">
                <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem', display: 'grid', gap: '0.95rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
                            {editingId ? 'Edit Category' : 'Add Blog Category'}
                        </h2>
                        {editingId && (
                            <button type="button" onClick={resetForm} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                            Category Name *
                        </label>
                        <input
                            type="text"
                            style={inputStyle}
                            value={form.data.name}
                            onChange={e => form.setData('name', e.target.value)}
                            placeholder="e.g., System Design"
                            required
                        />
                        {form.errors.name && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{form.errors.name}</div>}
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                            Description
                        </label>
                        <textarea
                            style={{ ...inputStyle, minHeight: '84px', resize: 'vertical' }}
                            value={form.data.description}
                            onChange={e => form.setData('description', e.target.value)}
                            placeholder="Brief summary of articles in this topic..."
                        />
                        {form.errors.description && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{form.errors.description}</div>}
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={Boolean(form.data.is_active)}
                            onChange={e => form.setData('is_active', e.target.checked)}
                        />
                        Active in Blog Editor & Public Filter
                    </label>

                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                        <button
                            type="submit"
                            disabled={form.processing}
                            style={{
                                flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                padding: '0.68rem 1rem', borderRadius: '8px', border: 'none',
                                background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer',
                            }}
                        >
                            <Save size={15} />
                            {form.processing ? 'Saving...' : (editingId ? 'Save Changes' : 'Create Category')}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                style={{
                                    padding: '0.68rem 1rem', borderRadius: '8px',
                                    border: '1px solid var(--border-color)', background: 'transparent',
                                    color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', overflow: 'hidden' }}>
                    {categories.length === 0 ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <FolderKanban size={36} style={{ opacity: 0.4, marginBottom: '0.7rem' }} />
                            <div style={{ fontWeight: 700 }}>No blog categories created yet.</div>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto', width: '100%' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Posts</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map(cat => (
                                    <tr key={cat.id}>
                                        <td>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{cat.name}</div>
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>/{cat.slug}</div>
                                            {cat.description && (
                                                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{cat.description}</div>
                                            )}
                                        </td>
                                        <td style={{ fontWeight: 700 }}>{cat.posts_count ?? 0}</td>
                                        <td>
                                            <span className={`badge ${cat.is_active ? 'badge-success' : 'badge-warning'}`}>
                                                {cat.is_active ? 'Active' : 'Hidden'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button type="button" onClick={() => startEdit(cat)} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    <Edit3 size={13} /> Edit
                                                </button>
                                                <button type="button" onClick={() => handleDelete(cat)} className="btn btn-danger btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    <Trash2 size={13} /> Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                    )}
                </div>
            </div>
            {confirmModal}
        </AdminLayout>
    );
}
