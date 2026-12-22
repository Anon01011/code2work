import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import { safeHttpUrl } from '@/utils/safeUrl';
import { BookOpen, ClipboardCheck, Download, Edit3, ExternalLink, FolderGit2, Link2, Plus, Trash2, Upload } from 'lucide-react';

const ASSIGNMENT_MODES = [
    { key: 'reading', label: 'Written Brief', icon: BookOpen },
    { key: 'url', label: 'Starter Link / URL', icon: Link2 },
    { key: 'downloadable', label: 'Downloadable Brief', icon: Download },
];

export default function Assignments({ assignments = [], submissions = [], projects = [], courses = [], selectedCourseId = null, selectedCourseKey = null }) {
    const { settings } = usePage().props;
    const [tab, setTab] = useState('assignments'); // assignments | submissions | projects
    const [editingId, setEditingId] = useState(null);
    const [existingFileInfo, setExistingFileInfo] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    const [gradeDrafts, setGradeDrafts] = useState({});
    const [projectDrafts, setProjectDrafts] = useState({});
    const [isDirty, setIsDirty] = useState(false);
    const { askConfirm, confirmModal } = useConfirmDialog();

    const defaultCourseId = selectedCourseId || courses[0]?.id || '';
    const resolvedCourseKey = selectedCourseKey || courses.find(c => c.id === selectedCourseId)?.route_key || '';

    const [formData, setFormData] = useState({
        course_id: defaultCourseId,
        title: '',
        module_name: '',
        delivery_mode: 'reading',
        description: '',
        resource_url: '',
        reading_content: '',
        file: null,
        due_date: '',
        max_score: 100,
    });

    const setField = (key, val) => {
        setIsDirty(true);
        setFormData(prev => ({ ...prev, [key]: val }));
    };

    const startEdit = (a) => {
        setEditingId(a.route_key);
        setIsDirty(false);
        setErrors({});
        setExistingFileInfo(a.has_file ? { route_key: a.route_key, name: a.file_name, size: a.file_size } : null);
        setFormData({
            course_id: a.course_id || defaultCourseId,
            title: a.title || '',
            module_name: a.module_name || '',
            delivery_mode: a.delivery_mode || 'reading',
            description: a.description || '',
            resource_url: a.resource_url || '',
            reading_content: a.reading_content || '',
            file: null,
            due_date: a.due_date ? String(a.due_date).slice(0, 10) : '',
            max_score: a.max_score || 100,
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
            module_name: '',
            delivery_mode: 'reading',
            description: '',
            resource_url: '',
            reading_content: '',
            file: null,
            due_date: '',
            max_score: 100,
        });
    };

    const handleSaveAssignment = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const payload = { ...formData };
        if (editingId) {
            payload._method = 'put';
        }

        const endpoint = editingId ? `/admin/lms/assignments/${editingId}` : '/admin/lms/assignments';
        router.post(endpoint, payload, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errs) => setErrors(errs),
            onSuccess: () => resetForm(),
            onFinish: () => setProcessing(false),
        });
    };

    const handleGradeSubmission = (sub) => {
        const draft = gradeDrafts[sub.id] || {};
        router.patch(`/admin/lms/submissions/${sub.route_key}/grade`, {
            score: draft.score ?? sub.score ?? sub.assignment?.max_score ?? 100,
            feedback: draft.feedback ?? sub.feedback ?? '',
        }, { preserveScroll: true });
    };

    const handleReviewProject = (proj) => {
        const draft = projectDrafts[proj.id] || {};
        router.patch(`/admin/lms/projects/${proj.route_key}/review`, {
            status: draft.status ?? proj.status,
            progress_percent: draft.progress_percent ?? proj.progress_percent,
            mentor_feedback: draft.mentor_feedback ?? proj.mentor_feedback ?? '',
        }, { preserveScroll: true });
    };

    const formatBytes = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Assignments & Grading — Admin', settings)} />

            <AdminBackButton
                href={resolvedCourseKey ? `/admin/lms/courses/${resolvedCourseKey}` : '/admin'}
                label={resolvedCourseKey ? 'Back to Course Hub' : 'Back to Dashboard'}
                isDirty={isDirty || Object.keys(gradeDrafts).length > 0 || Object.keys(projectDrafts).length > 0}
            />

            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0 }}>Assignments, Submissions &amp; Projects</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                        Create assignments with written specs, starter repo links, or private downloadable starter packs, and review student submissions.
                    </p>
                    {selectedCourseId && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.65rem', padding: '0.45rem 0.85rem', borderRadius: '8px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', fontSize: '0.8rem', fontWeight: 700 }}>
                            <span>Showing assignments for: {courses.find(c => c.id === selectedCourseId)?.title || `Course`}</span>
                            {resolvedCourseKey && (
                                <Link href={`/admin/lms/courses/${resolvedCourseKey}`} style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>Course Hub</Link>
                            )}
                            <Link href="/admin/lms/assignments" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>Show All</Link>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => setTab('assignments')} className={`btn btn-small ${tab === 'assignments' ? 'btn-primary' : 'btn-secondary'}`}>
                        Assignments ({assignments.length})
                    </button>
                    <button type="button" onClick={() => setTab('submissions')} className={`btn btn-small ${tab === 'submissions' ? 'btn-primary' : 'btn-secondary'}`}>
                        Submissions ({submissions.length})
                    </button>
                    <button type="button" onClick={() => setTab('projects')} className={`btn btn-small ${tab === 'projects' ? 'btn-primary' : 'btn-secondary'}`}>
                        Projects ({projects.length})
                    </button>
                </div>
            </div>

            {tab === 'assignments' && (
                <div className="c2w-admin-split">
                    <form onSubmit={handleSaveAssignment} className="card" style={{ padding: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <Plus size={17} style={{ color: 'var(--accent-gold)' }} />
                            {editingId ? 'Edit Assignment' : 'Create Assignment'}
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Course *</label>
                                <select required className="form-control" value={formData.course_id} onChange={e => setField('course_id', e.target.value)}>
                                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                                {errors.course_id && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.course_id}</div>}
                            </div>

                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Title *</label>
                                <input type="text" required className="form-control" value={formData.title} onChange={e => setField('title', e.target.value)} />
                                {errors.title && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.title}</div>}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Due Date</label>
                                    <input type="date" className="form-control" value={formData.due_date} onChange={e => setField('due_date', e.target.value)} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Max Score *</label>
                                    <input type="number" min="1" required className="form-control" value={formData.max_score} onChange={e => setField('max_score', parseInt(e.target.value, 10) || 100)} />
                                </div>
                            </div>

                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Module Name</label>
                                <input type="text" className="form-control" value={formData.module_name} onChange={e => setField('module_name', e.target.value)} placeholder="Module 2: Backend APIs" />
                            </div>

                            {/* Conditional Delivery Mode Selector */}
                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>Assignment Resource Type *</label>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                                    {ASSIGNMENT_MODES.map(mode => {
                                        const Icon = mode.icon;
                                        const active = formData.delivery_mode === mode.key;
                                        return (
                                            <button
                                                key={mode.key}
                                                type="button"
                                                onClick={() => setField('delivery_mode', mode.key)}
                                                style={{
                                                    padding: '0.5rem 0.35rem', borderRadius: '8px', cursor: 'pointer',
                                                    border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-color)'}`,
                                                    background: active ? 'var(--accent-gold-subtle)' : 'var(--bg-primary)',
                                                    color: active ? 'var(--accent-gold)' : 'var(--text-secondary)',
                                                    fontSize: '0.71rem', fontWeight: 700,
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

                            {formData.delivery_mode === 'url' && (
                                <div>
                                    <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Starter Repo / Reference URL *</label>
                                    <input
                                        type="text"
                                        required
                                        className="form-control"
                                        value={formData.resource_url}
                                        onChange={e => setField('resource_url', e.target.value)}
                                        placeholder="https://github.com/org/starter-template"
                                    />
                                    {errors.resource_url && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.resource_url}</div>}
                                </div>
                            )}

                            {formData.delivery_mode === 'downloadable' && (
                                <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px dashed var(--accent-soft-border)' }}>
                                    <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.4rem' }}>
                                        <Upload size={14} style={{ color: 'var(--accent-gold)' }} />
                                        {existingFileInfo ? 'Replace Starter Pack / PDF (Optional)' : 'Upload Starter Brief / Dataset *'}
                                    </label>
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.zip,.json,.ipynb"
                                        required={!existingFileInfo}
                                        className="form-control"
                                        onChange={e => setField('file', e.target.files?.[0] || null)}
                                        style={{ fontSize: '0.8rem', padding: '0.4rem' }}
                                    />
                                    <div style={{ fontSize: '0.71rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                                        Max 15 MB. Only enrolled students can download attached starter files.
                                    </div>
                                    {existingFileInfo && (
                                        <div style={{ marginTop: '0.45rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--accent-gold)' }}>
                                            <span>Current: <strong>{existingFileInfo.name}</strong> {existingFileInfo.size ? `(${formatBytes(existingFileInfo.size)})` : ''}</span>
                                            <a href={`/admin/lms/assignments/${existingFileInfo.route_key}/download`} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>Download</a>
                                        </div>
                                    )}
                                    {errors.file && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.file}</div>}
                                </div>
                            )}

                            {formData.delivery_mode === 'reading' && (
                                <div>
                                    <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Detailed Written Spec / Rubric (Optional)</label>
                                    <textarea
                                        rows={4}
                                        className="form-control"
                                        value={formData.reading_content}
                                        onChange={e => setField('reading_content', e.target.value)}
                                        placeholder="Include full acceptance criteria, test cases, or rubric..."
                                        style={{ fontSize: '0.82rem' }}
                                    />
                                </div>
                            )}

                            <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Summary Instructions *</label>
                                <textarea rows={2} required className="form-control" value={formData.description} onChange={e => setField('description', e.target.value)} />
                                {errors.description && <div style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{errors.description}</div>}
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button type="submit" disabled={processing} className="btn btn-primary" style={{ flex: 1 }}>
                                    {processing ? 'Saving...' : (editingId ? 'Save Changes' : 'Create Assignment')}
                                </button>
                                {editingId && <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>}
                            </div>
                        </div>
                    </form>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {assignments.map(a => (
                            <div key={a.id} className="card" style={{ padding: '1.25rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                                    <div>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>
                                            {a.course?.title} {a.module_name ? `• ${a.module_name}` : ''} • {(a.delivery_mode || 'reading').toUpperCase()}
                                        </span>
                                        <h3 style={{ fontSize: '1.06rem', fontWeight: 800, margin: '0.2rem 0' }}>{a.title}</h3>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                            Max Score: {a.max_score} • Submissions: {a.submissions_count}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                                        <button type="button" onClick={() => startEdit(a)} className="btn btn-secondary btn-small"><Edit3 size={13} /> Edit</button>
                                        <button
                                            type="button"
                                            onClick={() => askConfirm({
                                                title: 'Delete Assignment',
                                                message: `Delete assignment "${a.title}"? Existing submissions linked to it will also be removed.`,
                                                confirmLabel: 'Delete Assignment',
                                                tone: 'danger',
                                                onConfirm: () => router.delete(`/admin/lms/assignments/${a.route_key}`, { preserveScroll: true }),
                                            })}
                                            className="btn btn-danger btn-small"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '0.65rem 0 0' }}>{a.description}</p>
                                {a.delivery_mode === 'downloadable' && a.has_file && (
                                    <div style={{ marginTop: '0.65rem' }}>
                                        <a href={`/admin/lms/assignments/${a.route_key}/download`} style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}>
                                            <Download size={13} /> {a.file_name} {a.file_size ? `(${formatBytes(a.file_size)})` : ''}
                                        </a>
                                    </div>
                                )}
                                {a.delivery_mode === 'url' && safeHttpUrl(a.resource_url) && (
                                    <div style={{ marginTop: '0.65rem' }}>
                                        <a href={safeHttpUrl(a.resource_url)} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}>
                                            <ExternalLink size={13} /> {a.resource_url}
                                        </a>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'submissions' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {submissions.length === 0 ? (
                        <div className="card" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>No student assignment submissions yet.</div>
                    ) : submissions.map(sub => {
                        const draft = gradeDrafts[sub.id] || {};
                        return (
                            <div key={sub.id} className="card" style={{ padding: '1.35rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent-gold)' }}>{sub.assignment?.course?.title}</div>
                                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0.15rem 0' }}>{sub.assignment?.title}</h3>
                                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                            Student: <strong>{sub.user?.name}</strong> ({sub.user?.email})
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                        {safeHttpUrl(sub.submission_url, null, false) && (
                                            <a href={safeHttpUrl(sub.submission_url, null, false)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                Open URL <ExternalLink size={13} />
                                            </a>
                                        )}
                                        {sub.has_file && (
                                            <a href={`/admin/lms/submissions/${sub.route_key}/download`} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Download size={13} /> {sub.submission_file_name}
                                            </a>
                                        )}
                                    </div>
                                </div>
                                {sub.notes && <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>Notes: {sub.notes}</p>}
                                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                    <input
                                        type="number"
                                        min="0"
                                        max={sub.assignment?.max_score || 100}
                                        className="form-control"
                                        style={{ width: '110px' }}
                                        value={draft.score ?? sub.score ?? ''}
                                        onChange={e => setGradeDrafts({ ...gradeDrafts, [sub.id]: { ...draft, score: e.target.value } })}
                                        placeholder={`/${sub.assignment?.max_score || 100}`}
                                    />
                                    <input
                                        type="text"
                                        className="form-control"
                                        style={{ flex: 1, minWidth: '220px' }}
                                        value={draft.feedback ?? sub.feedback ?? ''}
                                        onChange={e => setGradeDrafts({ ...gradeDrafts, [sub.id]: { ...draft, feedback: e.target.value } })}
                                        placeholder="Mentor code review feedback..."
                                    />
                                    <button type="button" onClick={() => handleGradeSubmission(sub)} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                        <ClipboardCheck size={14} /> Save Grade ({sub.status})
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {tab === 'projects' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {projects.length === 0 ? (
                        <div className="card" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>No student projects submitted yet.</div>
                    ) : projects.map(proj => {
                        const draft = projectDrafts[proj.id] || {};
                        return (
                            <div key={proj.id} className="card" style={{ padding: '1.35rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.65rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                            <FolderGit2 size={13} /> {proj.course?.title || 'Capstone Portfolio'}
                                        </div>
                                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0.15rem 0' }}>{proj.title}</h3>
                                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                            Student: <strong>{proj.user?.name}</strong> ({proj.user?.email})
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                                        {safeHttpUrl(proj.repo_url, null, false) && <a href={safeHttpUrl(proj.repo_url, null, false)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small">Repo ↗</a>}
                                        {safeHttpUrl(proj.live_url, null, false) && <a href={safeHttpUrl(proj.live_url, null, false)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small">Live Demo ↗</a>}
                                    </div>
                                </div>
                                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>{proj.summary}</p>
                                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                    <select
                                        className="form-control"
                                        style={{ width: '150px' }}
                                        value={draft.status ?? proj.status}
                                        onChange={e => setProjectDrafts({ ...projectDrafts, [proj.id]: { ...draft, status: e.target.value } })}
                                    >
                                        <option value="in_progress">In Progress</option>
                                        <option value="submitted">Submitted</option>
                                        <option value="approved">Approved</option>
                                    </select>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        className="form-control"
                                        style={{ width: '90px' }}
                                        value={draft.progress_percent ?? proj.progress_percent}
                                        onChange={e => setProjectDrafts({ ...projectDrafts, [proj.id]: { ...draft, progress_percent: parseInt(e.target.value, 10) || 0 } })}
                                    />
                                    <input
                                        type="text"
                                        className="form-control"
                                        style={{ flex: 1, minWidth: '220px' }}
                                        value={draft.mentor_feedback ?? proj.mentor_feedback ?? ''}
                                        onChange={e => setProjectDrafts({ ...projectDrafts, [proj.id]: { ...draft, mentor_feedback: e.target.value } })}
                                        placeholder="Mentor project feedback..."
                                    />
                                    <button type="button" onClick={() => handleReviewProject(proj)} className="btn btn-primary btn-small">Update Review</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
