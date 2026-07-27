import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Eye, Trash2 } from 'lucide-react';

export default function PagesList({ pages, trashedPages }) {
    const [currentTab, setCurrentTab] = useState('active'); // 'active' | 'trash'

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

    return (
        <AdminLayout>
            <Head title="Pages Content Manager" />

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
                    Active Pages ({pages.length})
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
                            {pages.filter(p => p.slug !== 'header' && p.slug !== 'footer').length > 0 ? (
                                pages.filter(p => p.slug !== 'header' && p.slug !== 'footer').map((p) => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: '600', color: 'var(--accent-gold-light)', fontSize: '0.95rem' }}>
                                            {p.title}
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
