import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { pageTitle } from '@/lib/branding';
import { BookOpen, Clock, Download, Edit3, ExternalLink, FileText, Link2, Plus, Trash2, Upload } from 'lucide-react';

const TOPICS = ['Python', 'JavaScript', 'React', 'Java', 'SQL', 'Data Science'];
const TYPES = ['guide', 'video', 'cheatsheet', 'lab', 'slides'];
const DELIVERY_MODES = [
    { key: 'url', label: 'URL / Link', icon: Link2 },
    { key: 'downloadable', label: 'Downloadable File', icon: Download },
    { key: 'reading', label: 'Reading Guide', icon: BookOpen },
];

export default function Materials({ materials = [], courses = [], selectedCourseId = null, selectedCourseKey = null }) {
    const { settings } = usePage().props;
    const [editingId, setEditingId] = useState(null);
    const [existingFileInfo, setExistingFileInfo] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    const [isDirty, setIsDirty] = useState(false);

    const defaultCourseId = selectedCourseId || courses[0]?.id || '';
    const resolvedCourseKey = selectedCourseKey || courses.find(c => c.id === selectedCourseId)?.route_key || '';

    const [formData, setFormData] = useState({
        course_id: defaultCourseId,
        title: '',
        topic: 'Python',
        type: 'guide',
        delivery_mode: 'url',
        resource_url: '',
        reading_content: '',
        file: null,
        duration_minutes: 25,
        description: '',
    });

    const setField = (key, val) => {
        setIsDirty(true);
        setFormData(prev => ({ ...prev, [key]: val }));
    };

    const startEdit = (mat) => {
        setEditingId(mat.route_key);
        setIsDirty(false);
        setErrors({});
        setExistingFileInfo(mat.has_file ? { route_key: mat.route_key, name: mat.file_name, size: mat.file_size } : null);
        setFormData({
            course_id: mat.course_id || defaultCourseId,
            title: mat.title || '',
            topic: mat.topic || 'Python',
            type: mat.type || 'guide',
            delivery_mode: mat.delivery_mode || 'url',
            resource_url: mat.resource_url || '',
            reading_content: mat.reading_content || '',
            file: null,
            duration_minutes: mat.duration_minutes || 25,
            description: mat.description || '',
        });
    };

    const resetForm = () => {
        setEditingId(null);
        setIsDirty(false);
        setExistingFileInfo(null);
        setErrors({});
        setFormData({
            course_id: defaultCourseId,
            title: '',
            topic: 'Python',
            type: 'guide',
            delivery_mode: 'url',
            resource_url: '',
            reading_content: '',
            file: null,
            duration_minutes: 25,
            description: '',
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const payload = { ...formData };
        if (editingId) {
            payload._method = 'put';
        }

        const endpoint = editingId ? `/admin/lms/materials/${editingId}` : '/admin/lms/materials';
        router.post(endpoint, payload, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errs) => setErrors(errs),
            onSuccess: () => resetForm(),
            onFinish: () => setProcessing(false),
        });
    };

    const formatBytes = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Course Materials Manager — Admin', settings)} />

            <AdminBackButton
                href={resolvedCourseKey ? `/admin/lms/courses/${resolvedCourseKey}` : '/admin'}
                label={resolvedCourseKey ? 'Back to Course Hub' : 'Back to Dashboard'}
                isDirty={isDirty}
            />

            <div className="admin-page-header" style={{ marginBottom: '1.75rem' }}>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0 }}>Course Learning Materials</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                    Publish external links, private downloadable files, or in-portal reading guides scoped to specific courses. Only enrolled students can access them.
                </p>
                {selectedCourseId && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.65rem', padding: '0.45rem 0.85rem', borderRadius: '8px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', fontSize: '0.8rem', fontWeight: 700 }}>
                        <span>Showing materials for: {courses.find(c => c.id === selectedCourseId)?.title || `Course`}</span>
                        {resolvedCourseKey && (
                            <Link href={`/admin/lms/courses/${resolvedCourseKey}`} style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>Course Hub</Link>
                        )}
                        <Link href="/admin/lms/materials" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>Show All</Link>
                    </div>
                )}
            </div>

            <div className="c2w-admin-split">
                <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Plus size={17} style={{ color: 'var(--accent-gold)' }} />
                        {editingId ? 'Edit Material' : 'Add Course Material'}
                    </h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        <div>
                            <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Assigned Course *</label>
                            <select required className="form-control" value={formData.course_id} onChange={e => setField('course_id', e.target.value)}>
                                <option value="">Select course...</option>
                                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                            </select>
                            {errors.course_id && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.course_id}</div>}
                        </div>

                        <div>
                            <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Material Title *</label>
                            <input type="text" required className="form-control" value={formData.title} onChange={e => setField('title', e.target.value)} placeholder="e.g. Async JavaScript Workbook" />
                            {errors.title && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.title}</div>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 85px', gap: '0.5rem' }}>
                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Topic *</label>
                                <select className="form-control" value={formData.topic} onChange={e => setField('topic', e.target.value)}>
                                    {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Format *</label>
                                <select className="form-control" value={formData.type} onChange={e => setField('type', e.target.value)}>
                                    {TYPES.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Mins *</label>
                                <input type="number" min="1" required className="form-control" value={formData.duration_minutes} onChange={e => setField('duration_minutes', parseInt(e.target.value, 10) || 1)} />
                            </div>
                        </div>

                        {/* Delivery Mode Selector */}
                        <div>
                            <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>Delivery Method *</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                                {DELIVERY_MODES.map(mode => {
                                    const Icon = mode.icon;
                                    const active = formData.delivery_mode === mode.key;
                                    return (
                                        <button
                                            key={mode.key}
                                            type="button"
                                            onClick={() => setField('delivery_mode', mode.key)}
                                            style={{
                                                padding: '0.5rem 0.4rem', borderRadius: '8px', cursor: 'pointer',
                                                border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-color)'}`,
                                                background: active ? 'var(--accent-gold-subtle)' : 'var(--bg-primary)',
                                                color: active ? 'var(--accent-gold)' : 'var(--text-secondary)',
                                                fontSize: '0.72rem', fontWeight: 700,
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
                                            }}
                                        >
                                            <Icon size={14} />
                                            <span>{mode.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Conditional Field: URL */}
                        {formData.delivery_mode === 'url' && (
                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Resource URL / Track Path *</label>
                                <input
                                    type="text"
                                    required
                                    className="form-control"
                                    value={formData.resource_url}
                                    onChange={e => setField('resource_url', e.target.value)}
                                    placeholder="/learning-resources/python or https://..."
                                />
                                {errors.resource_url && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.resource_url}</div>}
                            </div>
                        )}

                        {/* Conditional Field: Downloadable File Upload */}
                        {formData.delivery_mode === 'downloadable' && (
                            <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px dashed var(--accent-soft-border)' }}>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.4rem' }}>
                                    <Upload size={14} style={{ color: 'var(--accent-gold)' }} />
                                    {existingFileInfo ? 'Replace Private File (Optional)' : 'Upload Course Asset *'}
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.zip,.json,.ipynb"
                                    required={!existingFileInfo}
                                    className="form-control"
                                    onChange={e => setField('file', e.target.files?.[0] || null)}
                                    style={{ fontSize: '0.8rem', padding: '0.4rem' }}
                                />
                                <div style={{ fontSize: '0.71rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                                    Allowed: PDF, DOCX, PPTX, XLSX, CSV, TXT, MD, ZIP, JSON, IPYNB (max 15 MB, stored in private vault).
                                </div>
                                {existingFileInfo && (
                                    <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--accent-gold)' }}>
                                        <span>Attached: <strong>{existingFileInfo.name}</strong> {existingFileInfo.size ? `(${formatBytes(existingFileInfo.size)})` : ''}</span>
                                        <a href={`/admin/lms/materials/${existingFileInfo.route_key}/download`} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>Download</a>
                                    </div>
                                )}
                                {errors.file && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.file}</div>}
                            </div>
                        )}

                        {/* Conditional Field: Reading Content */}
                        {formData.delivery_mode === 'reading' && (
                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>In-Portal Reading Content *</label>
                                <textarea
                                    rows={6}
                                    required
                                    className="form-control"
                                    value={formData.reading_content}
                                    onChange={e => setField('reading_content', e.target.value)}
                                    placeholder="Write the full structured lesson guide, syntax examples, and key takeaways for enrolled students..."
                                    style={{ fontSize: '0.83rem', lineHeight: 1.55 }}
                                />
                                {errors.reading_content && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.reading_content}</div>}
                            </div>
                        )}

                        <div>
                            <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Short Summary *</label>
                            <textarea rows={2} required className="form-control" value={formData.description} onChange={e => setField('description', e.target.value)} />
                            {errors.description && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.description}</div>}
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button type="submit" disabled={processing} className="btn btn-primary" style={{ flex: 1 }}>
                                {processing ? 'Saving...' : (editingId ? 'Save Material' : 'Create Material')}
                            </button>
                            {editingId && <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>}
                        </div>
                    </div>
                </form>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1rem' }}>
                    {materials.map(mat => (
                        <div key={mat.id} className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.55rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)' }}>
                                    {mat.topic} • {mat.type.toUpperCase()}
                                </span>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.18rem 0.5rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', textTransform: 'uppercase' }}>
                                    {mat.delivery_mode || 'url'}
                                </span>
                            </div>

                            <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>{mat.title}</h3>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'flex', justifyContent: 'space-between' }}>
                                <span>{mat.course?.title || 'Unassigned'}</span>
                                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><Clock size={12} /> {mat.duration_minutes}m</span>
                            </div>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0, flex: 1 }}>{mat.description}</p>

                            {mat.delivery_mode === 'downloadable' && mat.has_file && (
                                <a href={`/admin/lms/materials/${mat.route_key}/download`} style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}>
                                    <Download size={13} /> {mat.file_name} {mat.file_size ? `(${formatBytes(mat.file_size)})` : ''}
                                </a>
                            )}
                            {mat.delivery_mode === 'url' && mat.resource_url && (
                                <a href={mat.resource_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}>
                                    <ExternalLink size={13} /> {mat.resource_url}
                                </a>
                            )}
                            {mat.delivery_mode === 'reading' && (
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <FileText size={13} style={{ color: 'var(--accent-gold)' }} /> In-portal reading guide attached
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-color)' }}>
                                <button type="button" onClick={() => startEdit(mat)} className="btn btn-secondary btn-small"><Edit3 size={13} /> Edit</button>
                                <button type="button" onClick={() => confirm(`Delete "${mat.title}"?`) && router.delete(`/admin/lms/materials/${mat.route_key}`, { preserveScroll: true })} className="btn btn-danger btn-small"><Trash2 size={13} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
