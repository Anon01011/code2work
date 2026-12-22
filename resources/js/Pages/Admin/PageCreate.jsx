import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';

export default function PageCreate() {
    const { data, setData, post, processing, errors, isDirty } = useForm({
        title: '',
        slug: '',
        meta_title: '',
        meta_description: '',
        meta_keywords: '',
    });

    const handleTitleChange = (val) => {
        setData(prev => ({
            ...prev,
            title: val,
            // Auto generate slug suggestion
            slug: prev.slug === '' || prev.slug === slugify(prev.title) ? slugify(val) : prev.slug
        }));
    };

    const slugify = (text) => {
        return text
            .toString()
            .toLowerCase()
            .replace(/\s+/g, '-')           // Replace spaces with -
            .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
            .replace(/\-\-+/g, '-')         // Replace multiple - with single -
            .replace(/^-+/, '')             // Trim - from start
            .replace(/-+$/, '');            // Trim - from end
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/pages');
    };

    return (
        <AdminLayout>
            <Head title="Create New Page" />

            <div className="admin-header">
                <div>
                    <AdminBackButton href="/admin/pages" label="Back to Pages" isDirty={isDirty} />
                    <h2>Create Dynamic CMS Page</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Specify a page title and custom URL slug. You will design the block layouts in the next step.
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: 'var(--accent-gold)', fontFamily: 'var(--font-title)' }}>
                    Page Setup Coordinates
                </h3>

                <div className="form-group">
                    <label className="form-label">Page Title</label>
                    <input 
                        type="text" 
                        className="form-control"
                        value={data.title}
                        onChange={e => handleTitleChange(e.target.value)}
                        placeholder="e.g. Services Portfolio"
                        required
                    />
                    {errors.title && <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.title}</div>}
                </div>

                <div className="form-group">
                    <label className="form-label">URL Slug / Path</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>domain.com/</span>
                        <input 
                            type="text" 
                            className="form-control"
                            value={data.slug}
                            onChange={e => setData('slug', slugify(e.target.value))}
                            placeholder="services"
                            required
                        />
                    </div>
                    <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.25rem' }}>
                        Must be unique. Allowed characters: lowercase letters, numbers, and dashes.
                    </small>
                    {errors.slug && <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.slug}</div>}
                </div>

                <hr style={{ borderColor: 'var(--border-color)', margin: '2rem 0' }} />

                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--accent-gold)' }}>Initial SEO (Optional)</h3>

                <div className="form-group">
                    <label className="form-label">Meta Title</label>
                    <input 
                        type="text" 
                        className="form-control"
                        value={data.meta_title}
                        onChange={e => setData('meta_title', e.target.value)}
                        placeholder="Title for Google search results"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Meta Description</label>
                    <textarea 
                        className="form-control"
                        value={data.meta_description}
                        onChange={e => setData('meta_description', e.target.value)}
                        placeholder="Short summary describing the page content"
                    ></textarea>
                </div>

                <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                    <button 
                        type="submit" 
                        className="btn btn-primary" 
                        disabled={processing}
                        style={{ cursor: 'pointer' }}
                    >
                        {processing ? 'Creating...' : 'Create & Open Visual Builder'}
                    </button>
                    <Link href="/admin/pages" className="btn btn-secondary">
                        Cancel
                    </Link>
                </div>
            </form>
        </AdminLayout>
    );
}
