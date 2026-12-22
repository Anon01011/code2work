import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { pageTitle } from '@/lib/branding';
import { BookOpen, Calendar, Download, ExternalLink, Send, Upload } from 'lucide-react';

function safeExternalUrl(url) {
    if (!url || typeof url !== 'string') return null;
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) return trimmed;
    return null;
}

export default function Assignments({ assignments = [] }) {
    const { settings } = usePage().props;
    const [activeId, setActiveId] = useState(null);
    const [expandedBriefId, setExpandedBriefId] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        submission_url: '',
        submission_file: null,
        notes: '',
    });

    const openSubmit = (assignment) => {
        setActiveId(assignment.id);
        setErrors({});
        setFormData({
            submission_url: assignment.submission?.submission_url || '',
            submission_file: null,
            notes: assignment.submission?.notes || '',
        });
    };

    const handleSubmit = (e, assignmentKey) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        router.post(`/student/assignments/${assignmentKey}/submit`, formData, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errs) => setErrors(errs),
            onSuccess: () => {
                setActiveId(null);
                setFormData({ submission_url: '', submission_file: null, notes: '' });
            },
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
        <StudentLayout title="Assignments">
            <Head title={pageTitle('Assignments — Student Portal', settings)} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {assignments.length === 0 ? (
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No assignments found for your enrolled courses.
                    </div>
                ) : (
                    assignments.map(a => {
                        const sub = a.submission;
                        const status = sub?.status || 'pending';
                        const isEditing = activeId === a.id;
                        const briefMode = a.delivery_mode || 'reading';
                        const briefUrl = safeExternalUrl(a.resource_url);
                        const submittedUrl = safeExternalUrl(sub?.submission_url);

                        return (
                            <div key={a.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                                    <div>
                                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                                            {a.course?.title} {a.module_name ? `• ${a.module_name}` : ''}
                                        </div>
                                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.4rem' }}>{a.title}</h3>
                                        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, maxWidth: '720px' }}>{a.description}</p>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{
                                            display: 'inline-block', padding: '0.28rem 0.75rem', borderRadius: '20px', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase',
                                            background: status === 'graded' ? 'rgba(16,185,129,0.14)' : status === 'submitted' ? 'var(--accent-gold-subtle)' : 'rgba(245,158,11,0.15)',
                                            color: status === 'graded' ? '#059669' : status === 'submitted' ? 'var(--accent-gold)' : '#b45309',
                                        }}>
                                            {status === 'graded' ? `Graded: ${sub.score}/${a.max_score}` : status}
                                        </span>
                                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem', justifyContent: 'flex-end' }}>
                                            <Calendar size={12} /> Due {a.due_date ? new Date(a.due_date).toLocaleDateString() : 'Flexible'}
                                        </div>
                                    </div>
                                </div>

                                {/* Assignment Brief Resources (Downloadable Starter File, URL, or Detailed Reading Spec) */}
                                {(a.has_file || briefUrl || a.reading_content) && (
                                    <div style={{ marginTop: '0.9rem', display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                        {briefMode === 'downloadable' && a.has_file && (
                                            <a
                                                href={`/student/assignments/${a.route_key}/download`}
                                                className="btn btn-secondary btn-small"
                                                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                            >
                                                <Download size={13} /> Starter Brief: {a.file_name} {a.file_size ? `(${formatBytes(a.file_size)})` : ''}
                                            </a>
                                        )}
                                        {briefMode === 'url' && briefUrl && (
                                            <a
                                                href={briefUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-secondary btn-small"
                                                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                            >
                                                Open Starter Reference <ExternalLink size={13} />
                                            </a>
                                        )}
                                        {a.reading_content && (
                                            <button
                                                type="button"
                                                onClick={() => setExpandedBriefId(expandedBriefId === a.id ? null : a.id)}
                                                className="btn btn-secondary btn-small"
                                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}
                                            >
                                                <BookOpen size={13} /> {expandedBriefId === a.id ? 'Hide Specification' : 'Read Full Specification'}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {expandedBriefId === a.id && a.reading_content && (
                                    <div style={{ marginTop: '0.85rem', padding: '1rem 1.15rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                                        {a.reading_content}
                                    </div>
                                )}

                                {sub && (
                                    <div style={{ marginTop: '1rem', padding: '0.9rem 1rem', borderRadius: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.84rem' }}>
                                        {submittedUrl && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: sub.has_file ? '0.45rem' : 0 }}>
                                                <strong>Submitted URL:</strong>
                                                <a href={submittedUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    {submittedUrl} <ExternalLink size={12} />
                                                </a>
                                            </div>
                                        )}
                                        {sub.has_file && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                <strong>Uploaded File:</strong>
                                                <a href={`/student/submissions/${sub.route_key}/download`} style={{ color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, textDecoration: 'none' }}>
                                                    <Download size={13} /> {sub.submission_file_name} {sub.submission_file_size ? `(${formatBytes(sub.submission_file_size)})` : ''}
                                                </a>
                                            </div>
                                        )}
                                        {sub.feedback && (
                                            <div style={{ marginTop: '0.45rem', color: '#059669' }}>
                                                <strong>Mentor Feedback:</strong> {sub.feedback}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {isEditing ? (
                                    <form onSubmit={(e) => handleSubmit(e, a.route_key)} style={{ marginTop: '1.15rem', paddingTop: '1.15rem', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                        <div>
                                            <label className="form-label">GitHub Repository / PR / Demo URL (Optional if uploading file)</label>
                                            <input
                                                type="url"
                                                className="form-control"
                                                value={formData.submission_url}
                                                onChange={e => setFormData(prev => ({ ...prev, submission_url: e.target.value }))}
                                                placeholder="https://github.com/username/project-repo"
                                            />
                                            {errors.submission_url && <div style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.submission_url}</div>}
                                        </div>

                                        <div>
                                            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Upload size={13} style={{ color: 'var(--accent-gold)' }} /> Upload Solution File (Optional — PDF, DOCX, ZIP, Notebook, max 10 MB)
                                            </label>
                                            <input
                                                type="file"
                                                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.zip,.json,.ipynb"
                                                className="form-control"
                                                onChange={e => setFormData(prev => ({ ...prev, submission_file: e.target.files?.[0] || null }))}
                                                style={{ fontSize: '0.8rem', padding: '0.4rem' }}
                                            />
                                            {errors.submission_file && <div style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.submission_file}</div>}
                                        </div>

                                        <div>
                                            <label className="form-label">Implementation Notes (Optional)</label>
                                            <textarea
                                                className="form-control"
                                                rows={2}
                                                value={formData.notes}
                                                onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                                                placeholder="Summarize architecture decisions or test notes..."
                                            />
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.65rem' }}>
                                            <button type="submit" disabled={processing} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Send size={13} /> {processing ? 'Submitting...' : 'Submit Assignment'}
                                            </button>
                                            <button type="button" onClick={() => setActiveId(null)} className="btn btn-secondary btn-small">Cancel</button>
                                        </div>
                                    </form>
                                ) : (
                                    <div style={{ marginTop: '1rem' }}>
                                        <button
                                            type="button"
                                            onClick={() => openSubmit(a)}
                                            style={{
                                                padding: '0.55rem 1.1rem', borderRadius: '8px', border: '1px solid var(--accent-gold)',
                                                background: sub ? 'transparent' : 'var(--btn-primary-bg)', color: sub ? 'var(--accent-gold)' : 'var(--btn-primary-text)',
                                                fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                            }}
                                        >
                                            {sub ? 'Update Submission' : 'Submit Assignment'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </StudentLayout>
    );
}
