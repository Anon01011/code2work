import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { Eye, Trash2, Search, Layers, Edit3, LayoutTemplate, Sliders, Sparkles } from 'lucide-react';

// ── SEO Edit Modal ────────────────────────────────────────────────────────────
function SeoModal({ page, onClose }) {
    const { data, setData, patch, processing, errors } = useForm({
        meta_title: page.meta_title ?? '',
        meta_description: page.meta_description ?? '',
        meta_keywords: page.meta_keywords ?? '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        patch(`/admin/pages/${page.route_key}/seo`, {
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
    const [seoPage, setSeoPage] = useState(null);     // page being SEO-edited
    const [searchTerm, setSearchTerm] = useState('');
    const [groupFilter, setGroupFilter] = useState('all');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const handleDelete = (id, title) => {
        askConfirm({
            title: 'Move Page to Trash',
            message: `Are you sure you want to move "${title}" to the trash?`,
            confirmLabel: 'Move to Trash',
            tone: 'warning',
            onConfirm: () => router.delete(`/admin/pages/${id}`),
        });
    };

    const handleRestore = (id, title) => {
        askConfirm({
            title: 'Restore Page',
            message: `Restore "${title}" back to active pages?`,
            confirmLabel: 'Restore Page',
            tone: 'success',
            onConfirm: () => router.post(`/admin/pages/${id}/restore`),
        });
    };

    const handleForceDelete = (id, title) => {
        askConfirm({
            title: 'Permanently Delete Page',
            message: `WARNING: Permanently destroy "${title}"? This action cannot be undone.`,
            confirmLabel: 'Destroy Permanently',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/pages/${id}/force-delete`),
        });
    };

    const isCorePage = (slug) => {
        return ['home', 'about', 'blog', 'events', 'contact', 'pricing-scholarships', 'programs', 'learning-experience', 'career-support', 'learning-resources', 'auth-login', 'auth-register', 'terms-and-conditions', 'privacy-policy', 'refund-policy', 'cookie-policy'].includes(slug);
    };

    const getGroup = (slug) => {
        if (['terms-and-conditions', 'privacy-policy', 'refund-policy', 'cookie-policy'].includes(slug)) return 'legal';
        if (slug.startsWith('programs')) return 'programs';
        if (slug.startsWith('learning-experience')) return 'experience';
        if (slug.startsWith('career-support')) return 'career';
        if (slug.startsWith('learning-resources')) return 'resources';
        return 'core';
    };

    const headerPage = pages.find(p => p.slug === 'header');
    const footerPage = pages.find(p => p.slug === 'footer');
    const authLoginPage = pages.find(p => p.slug === 'auth-login');
    const authRegisterPage = pages.find(p => p.slug === 'auth-register');
    const isSystemLayoutPage = (slug) => ['header', 'footer', 'auth-login', 'auth-register'].includes(slug);

    const activePagesFiltered = pages
        .filter(p => !isSystemLayoutPage(p.slug))
        .filter(p => groupFilter === 'all' || getGroup(p.slug) === groupFilter)
        .filter(p => !searchTerm.trim() || `${p.title} ${p.slug}`.toLowerCase().includes(searchTerm.toLowerCase()));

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

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-title-row">
                <div>
                    <h2>Pages Content Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        WordPress-like layout blocks builder. Create dynamic pages and customize your Header, Footer &amp; content blocks.
                    </div>
                </div>
                <Link href="/admin/pages/create" className="btn btn-primary">
                    + Add New Page
                </Link>
            </div>

            {/* Global Header, Footer & Auth UI Templates */}
            {(headerPage || footerPage || authLoginPage || authRegisterPage) && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                    {headerPage && (
                        <div className="card" style={{ padding: '1.1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                            <div>
                                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <LayoutTemplate size={13} /> Global Header Editor
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: '0.15rem' }}>
                                    {headerPage.blocks_count > 0 ? `Custom Builder Active (${headerPage.blocks_count} block${headerPage.blocks_count === 1 ? '' : 's'})` : 'Using Default Simple Header'}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                                <Link href="/admin/menus" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Sliders size={12} /> Menus
                                </Link>
                                <a href={`/admin/pages/${headerPage.route_key}/edit`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Edit3 size={12} /> Edit Header ↗
                                </a>
                            </div>
                        </div>
                    )}
                    {footerPage && (
                        <div className="card" style={{ padding: '1.1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                            <div>
                                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <LayoutTemplate size={13} /> Global Footer Editor
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: '0.15rem' }}>
                                    {footerPage.blocks_count > 0 ? `Custom Builder Active (${footerPage.blocks_count} block${footerPage.blocks_count === 1 ? '' : 's'})` : 'Using Default Academy Footer'}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                                <Link href="/admin/settings" className="btn btn-secondary btn-small">
                                    Settings
                                </Link>
                                <a href={`/admin/pages/${footerPage.route_key}/edit`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Edit3 size={12} /> Edit Footer ↗
                                </a>
                            </div>
                        </div>
                    )}
                    {authLoginPage && (
                        <div className="card" style={{ padding: '1.1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                            <div>
                                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <Sparkles size={13} /> Student Login UI
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: '0.15rem' }}>
                                    Background, Overlay &amp; Theme Animations
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                                <a href={`/admin/pages/${authLoginPage.route_key}/edit`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Edit3 size={12} /> Customize Login UI ↗
                                </a>
                            </div>
                        </div>
                    )}
                    {authRegisterPage && (
                        <div className="card" style={{ padding: '1.1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                            <div>
                                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <Sparkles size={13} /> Student Register UI
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: '0.15rem' }}>
                                    Background, Copy &amp; Motion Effects
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                                <a href={`/admin/pages/${authRegisterPage.route_key}/edit`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Edit3 size={12} /> Customize Register UI ↗
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className="tabs-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className={`tab-btn ${currentTab === 'active' ? 'active' : ''}`}
                        onClick={() => setCurrentTab('active')}
                    >
                        Active Pages ({pages.filter(p => !isSystemLayoutPage(p.slug)).length})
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

                {currentTab === 'active' && (
                    <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center', flex: '1 1 320px', justifyContent: 'flex-end', maxWidth: '100%' }}>
                        <input
                            type="text"
                            className="form-control"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Filter pages or slugs..."
                            style={{ flex: '1 1 190px', minWidth: '150px', maxWidth: '240px', padding: '0.45rem 0.75rem', fontSize: '0.84rem' }}
                        />
                        <select
                            className="form-control"
                            value={groupFilter}
                            onChange={e => setGroupFilter(e.target.value)}
                            style={{ flex: '1 1 175px', minWidth: '150px', maxWidth: '210px', padding: '0.45rem 0.75rem', fontSize: '0.84rem' }}
                        >
                            <option value="all">All Sitemap Groups</option>
                            <option value="core">Core &amp; Academy</option>
                            <option value="legal">Legal &amp; Compliance</option>
                            <option value="programs">Programs</option>
                            <option value="experience">Learning Experience</option>
                            <option value="career">Career Support</option>
                            <option value="resources">Learning Resources</option>
                        </select>
                    </div>
                )}
            </div>

            {currentTab === 'active' ? (
                <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Page Title</th>
                                <th>Slug / Route</th>
                                <th>Sections</th>
                                <th>Status</th>
                                <th>Last Updated</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activePagesFiltered.length > 0 ? (
                                activePagesFiltered.map((p) => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.94rem' }}>
                                            {p.title}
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
                                            <code style={{ display: 'inline-block', color: 'var(--accent-gold)', background: 'var(--accent-gold-subtle)', padding: '0.2rem 0.55rem', borderRadius: '4px', fontSize: '0.79rem', wordBreak: 'break-word' }}>
                                                {p.slug === 'home' ? '/' : `/${p.slug}`}
                                            </code>
                                        </td>
                                        <td style={{ whiteSpace: 'nowrap' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem', padding: '0.22rem 0.65rem', borderRadius: '20px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                                                <Layers size={12} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                                                {p.blocks_count ?? 0} Sections
                                            </span>
                                        </td>
                                        <td style={{ whiteSpace: 'nowrap' }}>
                                            <span className={`badge ${p.status === 'draft' ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>
                                                {p.status || 'published'}
                                            </span>
                                            {isCorePage(p.slug) && (
                                                <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>Core Route</span>
                                            )}
                                        </td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                            {new Date(p.updated_at).toLocaleString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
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
                                                    href={`/admin/pages/${p.route_key}/edit`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn btn-primary btn-small"
                                                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                                                >
                                                    <Edit3 size={12} /> Page Builder ↗
                                                </a>
                                                {!isCorePage(p.slug) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(p.route_key, p.title)}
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
                                    <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No matching active pages found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto', width: '100%', WebkitOverflowScrolling: 'touch' }}>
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
                                                        onClick={() => handleRestore(p.route_key, p.title)}
                                                        className="btn btn-secondary btn-small"
                                                        style={{ cursor: 'pointer' }}
                                                    >
                                                        Restore Page
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleForceDelete(p.route_key, p.title)}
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
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
