import React, { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import MediaPickerModal from '@/Components/MediaPickerModal';
import { getSiteName, pageTitle } from '@/lib/branding';
import {
    ArrowLeft, BookOpen, Calculator, ExternalLink, FolderKanban, Image as ImageIcon, FolderPlus,
    Plus, Sparkles, Tag, Trash2, Upload, X
} from 'lucide-react';

function slugifyText(value) {
    return (value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export default function BlogForm({ post = null, isEdit = false, categories = [] }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const [categoryList, setCategoryList] = useState(categories);
    const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
    const [catModalOpen, setCatModalOpen] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [newCatDesc, setNewCatDesc] = useState('');
    const [catSaving, setCatSaving] = useState(false);
    const [catError, setCatError] = useState('');

    const [slugEditedManually, setSlugEditedManually] = useState(Boolean(post?.slug));
    const [filePreviewUrl, setFilePreviewUrl] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});

    const initialCategory = categories.find(
        c => (post?.blog_category_id && c.id === post.blog_category_id)
            || (post?.category && c.name.toLowerCase() === post.category.toLowerCase())
    );

    const [form, setForm] = useState({
        title: post?.title || '',
        slug: post?.slug || '',
        blog_category_id: initialCategory ? String(initialCategory.id) : (categories[0] ? String(categories[0].id) : ''),
        category: post?.category || initialCategory?.name || categories[0]?.name || 'Engineering',
        tags: post?.tags || '',
        excerpt: post?.excerpt || '',
        content: post?.content || '',
        author_name: post?.author_name || `${siteName} Editorial`,
        author_role: post?.author_role || 'Engineering Faculty',
        cover_image: post?.cover_image || '',
        cover_image_file: null,
        read_time: post?.read_time || 5,
        is_featured: Boolean(post?.is_featured),
        status: post?.status || 'published',
        published_at: post?.published_at ? String(post.published_at).slice(0, 10) : '',
        meta_title: post?.meta_title || '',
        meta_description: post?.meta_description || '',
    });

    useEffect(() => {
        return () => {
            if (filePreviewUrl) {
                URL.revokeObjectURL(filePreviewUrl);
            }
        };
    }, [filePreviewUrl]);

    const updateField = (key, value) => {
        setForm(prev => {
            const next = { ...prev, [key]: value };
            if (key === 'title' && !slugEditedManually) {
                next.slug = slugifyText(value);
            }
            return next;
        });
    };

    const handleCategorySelect = (value) => {
        const matched = categoryList.find(c => String(c.id) === String(value));
        setForm(prev => ({
            ...prev,
            blog_category_id: value,
            category: matched ? matched.name : prev.category,
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl);
        }
        setFilePreviewUrl(URL.createObjectURL(file));
        setForm(prev => ({
            ...prev,
            cover_image_file: file,
        }));
    };

    const clearCoverImage = () => {
        if (filePreviewUrl) {
            URL.revokeObjectURL(filePreviewUrl);
        }
        setFilePreviewUrl(null);
        setForm(prev => ({
            ...prev,
            cover_image: '',
            cover_image_file: null,
        }));
    };

    const handleAutoReadTime = () => {
        const words = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;
        const minutes = Math.max(1, Math.min(60, Math.ceil(words / 200)));
        updateField('read_time', minutes);
    };

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        if (!newCatName.trim()) {
            setCatError('Please enter a category name.');
            return;
        }
        setCatSaving(true);
        setCatError('');
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await window.axios.post('/admin/blog/categories', {
                name: newCatName.trim(),
                description: newCatDesc.trim() || null,
                is_active: true,
            }, {
                headers: {
                    Accept: 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
            });

            const created = res.data?.category;
            if (created) {
                setCategoryList(prev => {
                    const updated = [...prev, created];
                    updated.sort((a, b) => a.name.localeCompare(b.name));
                    return updated;
                });
                setForm(prev => ({
                    ...prev,
                    blog_category_id: String(created.id),
                    category: created.name,
                }));
            }
            setNewCatName('');
            setNewCatDesc('');
            setCatModalOpen(false);
        } catch (err) {
            const msg = err.response?.data?.errors?.name?.[0]
                || err.response?.data?.message
                || 'Unable to create category. Please check inputs.';
            setCatError(msg);
        } finally {
            setCatSaving(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const payload = {
            title: form.title,
            slug: form.slug || '',
            blog_category_id: form.blog_category_id || '',
            category: form.category || '',
            tags: form.tags || '',
            excerpt: form.excerpt,
            content: form.content,
            author_name: form.author_name,
            author_role: form.author_role || '',
            cover_image: form.cover_image || '',
            read_time: form.read_time,
            is_featured: form.is_featured ? 1 : 0,
            status: form.status,
            published_at: form.published_at || '',
            meta_title: form.meta_title || '',
            meta_description: form.meta_description || '',
        };

        if (form.cover_image_file instanceof File) {
            payload.cover_image_file = form.cover_image_file;
        }

        const targetUrl = isEdit ? `/admin/blog/${post.id}` : '/admin/blog';
        if (isEdit) {
            payload._method = 'put';
        }

        router.post(targetUrl, payload, {
            forceFormData: true,
            onError: (errs) => {
                setErrors(errs || {});
                setProcessing(false);
            },
            onFinish: () => {
                setProcessing(false);
            },
        });
    };

    const previewSrc = filePreviewUrl || form.cover_image;
    const wordCount = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;

    return (
        <AdminLayout>
            <Head title={pageTitle(isEdit ? `Edit Post: ${post.title}` : 'New Blog Post', settings)} />

            <div className="admin-header">
                <div style={{ flex: '1 1 360px', minWidth: 0 }}>
                    <Link href="/admin/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none', marginBottom: '0.4rem' }}>
                        <ArrowLeft size={14} /> Back to Blog Posts
                    </Link>
                    <h2 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)', lineHeight: 1.25 }}>
                        {isEdit ? `Edit Post: ${post.title}` : 'Create Blog Post'}
                    </h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.35rem' }}>
                        Write articles, pick or create a category inline, upload cover artwork, and publish to the {siteName} blog.
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', flexShrink: 0 }}>
                    {isEdit && post?.slug && (
                        <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap',
                                padding: '0.58rem 0.95rem', borderRadius: '8px',
                                border: '1px solid var(--border-color)', background: 'var(--bg-card)',
                                color: 'var(--text-primary)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none',
                            }}
                        >
                            <ExternalLink size={14} style={{ color: 'var(--accent-gold)' }} /> Preview Article
                        </a>
                    )}
                    <Link
                        href="/admin/blog/categories"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap',
                            padding: '0.58rem 0.95rem', borderRadius: '8px',
                            border: '1px solid var(--accent-gold)', background: 'transparent',
                            color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none',
                        }}
                    >
                        <FolderKanban size={14} /> Manage Categories
                    </Link>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="blog-editor-grid c2w-editor-split">
                {/* Main Editorial Column */}
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    <div className="card">
                        <div className="form-group">
                            <label className="form-label">Article Title *</label>
                            <input
                                type="text"
                                className="form-control"
                                value={form.title}
                                onChange={e => updateField('title', e.target.value)}
                                placeholder="e.g., How to Architect Scalable REST APIs with Laravel & React"
                                required
                            />
                            {errors.title && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.3rem' }}>{errors.title}</div>}
                        </div>

                        <div className="form-group">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                                <label className="form-label" style={{ marginBottom: 0 }}>URL Slug</label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSlugEditedManually(false);
                                        updateField('slug', slugifyText(form.title));
                                    }}
                                    style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                                >
                                    Auto-generate from Title
                                </button>
                            </div>
                            <input
                                type="text"
                                className="form-control"
                                value={form.slug}
                                onChange={e => {
                                    setSlugEditedManually(true);
                                    updateField('slug', slugifyText(e.target.value));
                                }}
                                placeholder="auto-generated-from-title"
                            />
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                Public URL: <code>/blog/{form.slug || 'article-slug'}</code>
                            </div>
                            {errors.slug && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.3rem' }}>{errors.slug}</div>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Summary / Excerpt *</label>
                            <textarea
                                className="form-control"
                                rows={3}
                                value={form.excerpt}
                                onChange={e => updateField('excerpt', e.target.value)}
                                placeholder="Short summary displayed on the blog index cards and social meta tags..."
                                required
                            />
                            {errors.excerpt && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.3rem' }}>{errors.excerpt}</div>}
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                                <label className="form-label" style={{ marginBottom: 0 }}>Article Content *</label>
                                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                    {wordCount} words · Supports <code>## Heading</code>, <code>### Subheading</code>, bullet lists (<code>- item</code>), numbered lists, and <code>&gt; quote</code>
                                </span>
                            </div>
                            <textarea
                                className="form-control"
                                style={{ minHeight: '340px', lineHeight: 1.7, fontFamily: 'inherit' }}
                                value={form.content}
                                onChange={e => updateField('content', e.target.value)}
                                placeholder={"## Why Architecture Matters\nWrite clear paragraphs...\n\n- Bullet point 1\n- Bullet point 2"}
                                required
                            />
                            {errors.content && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.3rem' }}>{errors.content}</div>}
                        </div>
                    </div>

                    <div className="card">
                        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <BookOpen size={16} style={{ color: 'var(--accent-gold)' }} /> SEO & Search Appearance
                        </h3>
                        <div className="grid-2">
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">SEO Meta Title</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={form.meta_title}
                                    onChange={e => updateField('meta_title', e.target.value)}
                                    placeholder={form.title || 'Custom <title> tag'}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">SEO Meta Description</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={form.meta_description}
                                    onChange={e => updateField('meta_description', e.target.value)}
                                    placeholder="Custom meta description for Google search"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Publishing & Media Sidebar */}
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                    <div className="card">
                        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 800 }}>Publishing & Category</h3>

                        <div className="form-group">
                            <label className="form-label">Category *</label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <select
                                    className="form-control"
                                    value={form.blog_category_id}
                                    onChange={e => handleCategorySelect(e.target.value)}
                                    required={categoryList.length > 0}
                                >
                                    <option value="">-- Select Category --</option>
                                    {categoryList.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}{!c.is_active ? ' (Hidden)' : ''}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCatError('');
                                        setCatModalOpen(true);
                                    }}
                                    title="Quick-create a new blog category"
                                    style={{
                                        padding: '0 0.85rem',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border-color)',
                                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                                        color: 'var(--btn-primary-text, #ffffff)',
                                        fontWeight: 800,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                    }}
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                            {(errors.blog_category_id || errors.category) && (
                                <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.3rem' }}>
                                    {errors.blog_category_id || errors.category}
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Status</label>
                            <select
                                className="form-control"
                                value={form.status}
                                onChange={e => updateField('status', e.target.value)}
                            >
                                <option value="published">Published</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Publish Date</label>
                            <input
                                type="date"
                                className="form-control"
                                value={form.published_at}
                                onChange={e => updateField('published_at', e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Read Time (min) *</span>
                                <button
                                    type="button"
                                    onClick={handleAutoReadTime}
                                    style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                                >
                                    <Calculator size={12} /> Estimate
                                </button>
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="60"
                                className="form-control"
                                value={form.read_time}
                                onChange={e => updateField('read_time', parseInt(e.target.value || '5', 10))}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                <Tag size={13} /> Tags (comma separated)
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                value={form.tags}
                                onChange={e => updateField('tags', e.target.value)}
                                placeholder="React, SQL, Architecture"
                            />
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                            <input
                                type="checkbox"
                                checked={form.is_featured}
                                onChange={e => updateField('is_featured', e.target.checked)}
                            />
                            <Sparkles size={15} style={{ color: 'var(--accent-gold)' }} />
                            Feature article at top of Blog index
                        </label>
                    </div>

                    {/* Cover Image Upload & Media Library Card */}
                    <div className="card">
                        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <ImageIcon size={16} style={{ color: 'var(--accent-gold)' }} /> Cover Image
                        </h3>

                        {previewSrc ? (
                            <div style={{ position: 'relative', marginBottom: '0.9rem', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                <img
                                    src={previewSrc}
                                    alt="Article cover preview"
                                    style={{ width: '100%', height: '170px', objectFit: 'cover', display: 'block' }}
                                />
                                <button
                                    type="button"
                                    onClick={clearCoverImage}
                                    title="Remove cover image"
                                    style={{
                                        position: 'absolute', top: '0.5rem', right: '0.5rem',
                                        background: 'rgba(0,0,0,0.72)', color: '#fff',
                                        border: 'none', borderRadius: '6px', padding: '0.3rem 0.5rem',
                                        fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                                        display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                    }}
                                >
                                    <Trash2 size={12} /> Remove
                                </button>
                            </div>
                        ) : (
                            <div style={{
                                padding: '1.5rem 1rem', borderRadius: '10px', border: '1px dashed var(--border-color)',
                                textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '0.9rem',
                            }}>
                                No cover image selected. Upload one below or choose from your Media Library.
                            </div>
                        )}

                        <div style={{ display: 'grid', gap: '0.6rem', marginBottom: '0.85rem' }}>
                            <label
                                style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem',
                                    padding: '0.6rem 0.9rem', borderRadius: '8px', cursor: 'pointer',
                                    background: 'var(--btn-primary-bg, var(--accent-gold))',
                                    color: 'var(--btn-primary-text, #ffffff)',
                                    fontWeight: 700, fontSize: '0.82rem',
                                }}
                            >
                                <Upload size={14} />
                                {form.cover_image_file ? form.cover_image_file.name : 'Upload Cover Image (JPG/PNG/WebP)'}
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/gif,image/webp"
                                    style={{ display: 'none' }}
                                    onChange={handleFileChange}
                                />
                            </label>

                            <button
                                type="button"
                                onClick={() => setMediaPickerOpen(true)}
                                className="btn btn-secondary"
                                style={{ width: '100%', justifyContent: 'center' }}
                            >
                                Choose from Media Library
                            </button>
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label" style={{ fontSize: '0.78rem' }}>Or paste Cover Image URL</label>
                            <input
                                type="text"
                                className="form-control"
                                value={form.cover_image}
                                onChange={e => {
                                    if (filePreviewUrl) {
                                        URL.revokeObjectURL(filePreviewUrl);
                                        setFilePreviewUrl(null);
                                    }
                                    setForm(prev => ({
                                        ...prev,
                                        cover_image: e.target.value,
                                        cover_image_file: null,
                                    }));
                                }}
                                placeholder="https://... or /uploads/..."
                            />
                            {(errors.cover_image || errors.cover_image_file) && (
                                <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.3rem' }}>
                                    {errors.cover_image_file || errors.cover_image}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Author Card */}
                    <div className="card">
                        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 800 }}>Author Details</h3>
                        <div className="form-group">
                            <label className="form-label">Author Name *</label>
                            <input
                                type="text"
                                className="form-control"
                                value={form.author_name}
                                onChange={e => updateField('author_name', e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Author Role</label>
                            <input
                                type="text"
                                className="form-control"
                                value={form.author_role}
                                onChange={e => updateField('author_role', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        <button type="submit" disabled={processing} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                            {processing ? 'Saving Post...' : (isEdit ? 'Update Blog Post' : 'Publish Blog Post')}
                        </button>
                        <Link href="/admin/blog" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                            Cancel
                        </Link>
                    </div>
                </div>
            </form>

            {/* Quick-Create Category Modal */}
            {catModalOpen && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 1200,
                    background: 'rgba(15, 23, 42, 0.72)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
                }}>
                    <div style={{
                        width: '100%', maxWidth: '430px', background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.4rem',
                        boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                <FolderPlus size={18} style={{ color: 'var(--accent-gold)' }} /> New Blog Category
                            </h3>
                            <button type="button" onClick={() => setCatModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <X size={18} />
                            </button>
                        </div>

                        {catError && (
                            <div style={{ padding: '0.6rem 0.85rem', borderRadius: '8px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', color: '#ef4444', fontSize: '0.82rem', marginBottom: '0.9rem' }}>
                                {catError}
                            </div>
                        )}

                        <form onSubmit={handleCreateCategory} style={{ display: 'grid', gap: '0.85rem' }}>
                            <div>
                                <label className="form-label">Category Name *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={newCatName}
                                    onChange={e => setNewCatName(e.target.value)}
                                    placeholder="e.g., AI & Machine Learning"
                                    autoFocus
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label">Description (optional)</label>
                                <textarea
                                    className="form-control"
                                    rows={2}
                                    value={newCatDesc}
                                    onChange={e => setNewCatDesc(e.target.value)}
                                    placeholder="Topics covered under this category..."
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setCatModalOpen(false)}>Cancel</button>
                                <button type="submit" disabled={catSaving} className="btn btn-primary">
                                    {catSaving ? 'Creating...' : 'Create Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <MediaPickerModal
                isOpen={mediaPickerOpen}
                onClose={() => setMediaPickerOpen(false)}
                currentUrl={form.cover_image}
                onSelectImage={(url) => {
                    if (filePreviewUrl) {
                        URL.revokeObjectURL(filePreviewUrl);
                        setFilePreviewUrl(null);
                    }
                    setForm(prev => ({
                        ...prev,
                        cover_image: url,
                        cover_image_file: null,
                    }));
                }}
            />
        </AdminLayout>
    );
}
