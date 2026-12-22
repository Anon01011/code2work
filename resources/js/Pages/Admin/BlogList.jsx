import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import {
    BookOpen, Clock, Eye, FolderKanban, Plus, Search, Sparkles, Trash2, X
} from 'lucide-react';

export default function BlogList({ posts = [], categories = [], stats = {}, filters = {} }) {
    const { settings } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [category, setCategory] = useState(filters?.category || '');
    const [status, setStatus] = useState(filters?.status || '');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const applyFilters = (overrides = {}) => {
        const next = {
            search,
            category,
            status,
            ...overrides,
        };
        router.get('/admin/blog', next, { preserveState: true, replace: true });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters();
    };

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        setStatus('');
        router.get('/admin/blog', {}, { preserveState: true, replace: true });
    };

    const handleDelete = (id, title) => {
        askConfirm({
            title: 'Delete Blog Post',
            message: `Delete blog post "${title}"? This action cannot be undone.`,
            confirmLabel: 'Delete Post',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/blog/${id}`, { preserveScroll: true }),
        });
    };

    const hasFilters = Boolean(filters?.search || filters?.category || filters?.status);

    return (
        <AdminLayout>
            <Head title={pageTitle('Blog Posts Manager', settings)} />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-title-row">
                <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                    <h2 style={{ margin: 0 }}>Blog Posts Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                        Publish engineering tutorials, manage categories, upload cover artwork, and spotlight featured reads.
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', flexShrink: 0, alignItems: 'center' }}>
                    <Link
                        href="/admin/blog/categories"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap',
                            padding: '0.6rem 0.95rem', borderRadius: '8px',
                            border: '1px solid var(--accent-gold)', background: 'transparent',
                            color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none',
                        }}
                    >
                        <FolderKanban size={15} /> Manage Categories ({stats.categories ?? categories.length})
                    </Link>
                    <Link
                        href="/admin/blog/create"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap',
                            padding: '0.6rem 1rem', borderRadius: '8px', border: 'none',
                            background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                            fontSize: '0.82rem', fontWeight: 800, textDecoration: 'none',
                        }}
                    >
                        <Plus size={15} /> New Blog Post
                    </Link>
                </div>
            </div>

            {/* Summary KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.9rem', marginBottom: '1.25rem' }}>
                {[
                    { label: 'Total Articles', value: stats.total ?? posts.length },
                    { label: 'Published', value: stats.published ?? posts.filter(p => p.status === 'published').length },
                    { label: 'Drafts', value: stats.drafts ?? posts.filter(p => p.status === 'draft').length },
                    { label: 'Featured', value: stats.featured ?? posts.filter(p => p.is_featured).length },
                    { label: 'Categories', value: stats.categories ?? categories.length },
                ].map(item => (
                    <div key={item.label} className="card" style={{ padding: '0.95rem 1.1rem', marginBottom: 0 }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {item.label}
                        </div>
                        <div style={{ fontSize: '1.55rem', fontWeight: 900, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                            {item.value}
                        </div>
                    </div>
                ))}
            </div>

            {/* Filter Toolbar */}
            <form onSubmit={handleSearchSubmit} className="card" style={{ padding: '1rem', marginBottom: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ flex: '1 1 240px', position: 'relative' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        className="form-control"
                        style={{ paddingLeft: '2.3rem' }}
                        placeholder="Search by title, author, or tag..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: '185px' }}
                    value={category}
                    onChange={e => {
                        setCategory(e.target.value);
                        applyFilters({ category: e.target.value });
                    }}
                >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                </select>
                <select
                    className="form-control"
                    style={{ width: 'auto', minWidth: '150px' }}
                    value={status}
                    onChange={e => {
                        setStatus(e.target.value);
                        applyFilters({ status: e.target.value });
                    }}
                >
                    <option value="">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                </select>
                <button type="submit" className="btn btn-primary">Filter</button>
                {hasFilters && (
                    <button type="button" onClick={clearFilters} className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <X size={14} /> Reset
                    </button>
                )}
            </form>

            {/* Articles Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {posts.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Article</th>
                                    <th>Category</th>
                                    <th>Author & Read Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {posts.map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                                {p.cover_image ? (
                                                    <img
                                                        src={p.cover_image}
                                                        alt={p.title}
                                                        style={{ width: '64px', height: '46px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border-color)' }}
                                                    />
                                                ) : (
                                                    <div style={{
                                                        width: '64px', height: '46px', borderRadius: '8px', flexShrink: 0,
                                                        border: '1px dashed var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        color: 'var(--text-secondary)',
                                                    }}>
                                                        <BookOpen size={16} />
                                                    </div>
                                                )}
                                                <div style={{ minWidth: 0 }}>
                                                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                                        <span>{p.title}</span>
                                                        {p.is_featured && (
                                                            <span style={{
                                                                display: 'inline-flex', alignItems: 'center', gap: '0.2rem',
                                                                padding: '0.12rem 0.45rem', borderRadius: '999px',
                                                                fontSize: '0.68rem', fontWeight: 800,
                                                                background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                                                            }}>
                                                                <Sparkles size={10} /> Featured
                                                            </span>
                                                        )}
                                                    </div>
                                                    {p.tags && (
                                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                                            {p.tags}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{
                                                display: 'inline-block', padding: '0.22rem 0.6rem', borderRadius: '999px',
                                                fontSize: '0.75rem', fontWeight: 700, background: 'var(--bg-primary)',
                                                border: '1px solid var(--border-color)', color: 'var(--text-primary)',
                                            }}>
                                                {p.blog_category?.name || p.category}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.86rem' }}>{p.author_name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Clock size={11} /> {p.read_time} min
                                                {p.published_at ? ` · ${new Date(p.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${p.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                {p.status === 'published' && (
                                                    <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Eye size={13} /> View
                                                    </a>
                                                )}
                                                <Link href={`/admin/blog/${p.route_key}/edit`} className="btn btn-secondary btn-small">Edit</Link>
                                                <button type="button" onClick={() => handleDelete(p.route_key, p.title)} className="btn btn-danger btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    <Trash2 size={13} /> Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        {hasFilters
                            ? 'No blog posts match your active filters.'
                            : 'No blog posts yet. Click "+ New Blog Post" to publish one.'}
                    </div>
                )}
            </div>
            {confirmModal}
        </AdminLayout>
    );
}
