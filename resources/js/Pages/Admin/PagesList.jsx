import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Eye, Trash2, Search } from 'lucide-react';

// ── SEO Edit Modal ────────────────────────────────────────────────────────────
function SeoModal({ page, onClose }) {
    const { data, setData, patch, processing, errors } = useForm({
        meta_title:       page.meta_title       ?? '',
        meta_description: page.meta_description ?? '',
        meta_keywords:    page.meta_keywords    ?? '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        patch(`/admin/pages/${page.id}/seo`, {
            onSuccess: () => onClose(),
        });
    };

    const charCount = (val, max) => {
        const len = (val ?? '').length;
        const color = len > max ? 'var(--error)' : len > max * 0.85 ? '#e5a550' : 'var(--text-secondary)';
        return <span style={{ fontSize: '0.75rem', color }}>{len}/{max}</span>;
    };

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={onClose}
                style={{
                    position: 'fixed', inset: 0,
                    background: 'rgba(0,0,0,0.65)',
                    backdropFilter: 'blur(4px)',
                    zIndex: 1000,
                }}
            />

            {/* Modal Panel */}
            <div style={{
                position: 'fixed',
                top: '50%', left: '50%',
                transform: 'translate(-50%,-50%)',
                width: 'min(96vw, 560px)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '2rem',
                zIndex: 1001,
                boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
            }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                            <Search size={16} style={{ color: 'var(--accent-gold)' }} />
                            <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-gold)', fontFamily: 'var(--font-title)', margin: 0 }}>
                                Edit SEO Settings
                            </h3>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            Page: <strong style={{ color: 'var(--text-primary)' }}>{page.title}</strong>
                            &ensp;&middot;&ensp;
                            <code style={{ color: 'var(--accent-gold)', fontSize: '0.8rem' }}>
                                {page.slug === 'home' ? '/' : `/${page.slug}`}
                            </code>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            background: 'none', border: 'none', color: 'var(--text-secondary)',
                            cursor: 'pointer', fontSize: '1.4rem', lineHeight: 1, padding: '0.1rem 0.4rem',
                        }}
                        aria-label="Close SEO modal"
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Meta Title */}
                    <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label className="form-label" style={{ margin: 0 }}>Meta Title</label>
                            {charCount(data.meta_title, 70)}
                        </div>
                        <input
                            type="text"
                            className="form-control"
                            value={data.meta_title}
                            onChange={e => setData('meta_title', e.target.value)}
                            placeholder="Title shown in Google search results"
                            maxLength={255}
                        />
                        <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                            Recommended: 50–70 characters
                        </small>
                        {errors.meta_title && (
                            <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.2rem' }}>{errors.meta_title}</div>
                        )}
                    </div>

                    {/* Meta Description */}
                    <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label className="form-label" style={{ margin: 0 }}>Meta Description</label>
                            {charCount(data.meta_description, 160)}
                        </div>
                        <textarea
                            className="form-control"
                            rows={3}
                            value={data.meta_description}
                            onChange={e => setData('meta_description', e.target.value)}
                            placeholder="Short description shown below the title in search results"
                            maxLength={1000}
                        />
                        <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                            Recommended: 120–160 characters
                        </small>
                        {errors.meta_description && (
                            <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.2rem' }}>{errors.meta_description}</div>
                        )}
                    </div>

                    {/* Meta Keywords */}
                    <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                        <label className="form-label">Meta Keywords</label>
                        <input
                            type="text"
                            className="form-control"
                            value={data.meta_keywords}
                            onChange={e => setData('meta_keywords', e.target.value)}
                            placeholder="keyword1, keyword2, keyword3"
                            maxLength={500}
                        />
                        <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                            Comma-separated. Optional – most search engines ignore this field.
                        </small>
                        {errors.meta_keywords && (
                            <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.2rem' }}>{errors.meta_keywords}</div>
                        )}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={processing}
                            style={{ cursor: processing ? 'not-allowed' : 'pointer', flex: 1 }}
                        >
                            {processing ? 'Saving…' : 'Save SEO Settings'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn btn-secondary"
                            style={{ cursor: 'pointer' }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

export default function PagesList({ pages, trashedPages }) {
    const [currentTab, setCurrentTab] = useState('active'); // 'active' | 'trash'
    const [seoPage, setSeoPage]       = useState(null);     // page being SEO-edited

    const handleDelete = (id, title) => {
        if (confirm(`Are you sure you want to move the page "${title}" to the trash?`)) {
            router.delete(`/admin/pages/${id}`);
        }
    };

    const handleRestore = (id, title) => {
        if (confirm(`Do you want to restore the page "${title}"?`)) {
            router.post(`/admin/pages/${id}/restore`);
        }
    };

    const handleForceDelete = (id, title) => {
        if (confirm(`WARNING: Are you sure you want to permanently destroy the page "${title}"? This action cannot be undone.`)) {
            router.delete(`/admin/pages/${id}/force-delete`);
        }
    };

    const isCorePage = (slug) => {
        return ['home', 'about', 'events', 'contact'].includes(slug);
    };

    const activePagesFiltered = pages.filter(p => p.slug !== 'header' && p.slug !== 'footer');

    return (
        <AdminLayout>
            <Head title="Pages Content Manager" />

            {/* SEO Modal */}
            {seoPage && (
                <SeoModal
                    page={seoPage}
                    onClose={() => setSeoPage(null)}
                />
            )}

            <div className="admin-title-row">
                <div>
                    <h2>Pages Content Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        WordPress-like layout blocks builder. Modify pages, custom text, and SEO.
                    </div>
                </div>
                <Link href="/admin/pages/create" className="btn btn-primary">
                    + Add New Page
                </Link>
            </div>

            {/* Trash Tab Controller */}
            <div className="tabs-container">
                <button 
                    type="button" 
                    className={`tab-btn ${currentTab === 'active' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('active')}
                >
                    Active Pages ({activePagesFiltered.length})
                </button>
                <button 
                    type="button" 
                    className={`tab-btn ${currentTab === 'trash' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('trash')}
                    style={{ color: trashedPages.length > 0 ? 'var(--error)' : 'var(--text-secondary)' }}
                >
                    Trash Can ({trashedPages.length})
                </button>
            </div>

            {currentTab === 'active' ? (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Page Title</th>
                                <th>Slug / Route</th>
                                <th>Type</th>
                                <th>Last Updated</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activePagesFiltered.length > 0 ? (
                                activePagesFiltered.map((p) => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: '600', color: 'var(--accent-gold-light)', fontSize: '0.95rem' }}>
                                            {p.title}
                                            {/* SEO missing indicator */}
                                            {!p.meta_title && !p.meta_description && (
                                                <span
                                                    title="No SEO data set"
                                                    style={{
                                                        display: 'inline-block', marginLeft: '0.45rem',
                                                        width: '7px', height: '7px', borderRadius: '50%',
                                                        background: '#e57373', verticalAlign: 'middle',
                                                    }}
                                                />
                                            )}
                                        </td>
                                        <td>
                                            <code style={{ color: 'var(--accent-gold)', background: 'rgba(197, 168, 128, 0.08)', padding: '0.2rem 0.5rem', borderRadius: '2px' }}>
                                                {p.slug === 'home' ? '/' : `/${p.slug}`}
                                            </code>
                                        </td>
                                        <td>
                                            {isCorePage(p.slug) ? (
                                                <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>System Core</span>
                                            ) : (
                                                <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>Custom</span>
                                            )}
                                        </td>
                                        <td>
                                            {new Date(p.updated_at).toLocaleString('en-US', { 
                                                month: 'short', 
                                                day: 'numeric', 
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <a
                                                    href={p.slug === 'home' ? '/' : `/${p.slug}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn btn-secondary btn-small"
                                                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                                    title="View Public Page"
                                                >
                                                    <Eye size={13} /> View
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => setSeoPage(p)}
                                                    className="btn btn-secondary btn-small"
                                                    style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                                    title="Edit SEO Meta Tags"
                                                >
                                                    <Search size={13} /> SEO
                                                </button>
                                                <a
                                                    href={`/admin/pages/${p.id}/edit`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn btn-secondary btn-small"
                                                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
                                                >
                                                    Edit Visuals ↗
                                                </a>
                                                {!isCorePage(p.slug) && (
                                                    <button 
                                                        type="button" 
                                                        onClick={() => handleDelete(p.id, p.title)} 
                                                        className="btn btn-danger btn-small"
                                                        style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                                        title="Move to Trash"
                                                    >
                                                        <Trash2 size={13} /> Trash
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No active pages found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Page Title</th>
                                <th>Slug / Route</th>
                                <th>Deleted Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {trashedPages.length > 0 ? (
                                trashedPages.map((p) => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: '600', color: '#df9191', fontSize: '0.95rem' }}>
                                            {p.title}
                                        </td>
                                        <td>
                                            <code style={{ color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', padding: '0.2rem 0.5rem', borderRadius: '2px' }}>
                                                /{p.slug}
                                            </code>
                                        </td>
                                        <td>
                                            {new Date(p.deleted_at).toLocaleString('en-US', { 
                                                month: 'short', 
                                                day: 'numeric', 
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button 
                                                    type="button" 
                                                    onClick={() => handleRestore(p.id, p.title)} 
                                                    className="btn btn-secondary btn-small"
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    Restore Page
                                                </button>
                                                <button 
                                                    type="button" 
                                                    onClick={() => handleForceDelete(p.id, p.title)} 
                                                    className="btn btn-danger btn-small"
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    Delete Permanently
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        The trash can is empty.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </AdminLayout>
    );
}
