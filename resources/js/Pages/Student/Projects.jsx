import React, { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { pageTitle } from '@/lib/branding';
import { safeHttpUrl } from '@/utils/safeUrl';
import { ExternalLink, FolderGit2, Plus, X } from 'lucide-react';

export default function Projects({ projects = [], courses = [] }) {
    const { settings } = usePage().props;
    const [showNew, setShowNew] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const createForm = useForm({
        title: '',
        course_id: courses[0]?.id || '',
        summary: '',
        tech_stack: 'React, TypeScript, SQL',
        repo_url: '',
        live_url: '',
    });

    const editForm = useForm({
        title: '',
        summary: '',
        repo_url: '',
        live_url: '',
        status: 'in_progress',
        progress_percent: 50,
    });

    const handleCreate = (e) => {
        e.preventDefault();
        createForm.post('/student/projects', {
            onSuccess: () => {
                createForm.reset();
                setShowNew(false);
            },
        });
    };

    const startEdit = (p) => {
        setEditingId(p.id);
        editForm.setData({
            title: p.title,
            summary: p.summary,
            repo_url: p.repo_url || '',
            live_url: p.live_url || '',
            status: p.status === 'approved' ? 'submitted' : p.status,
            progress_percent: p.progress_percent ?? 50,
        });
    };

    const handleUpdate = (e, projectKey) => {
        e.preventDefault();
        editForm.put(`/student/projects/${projectKey}`, {
            onSuccess: () => setEditingId(null),
        });
    };

    return (
        <StudentLayout title="Projects">
            <Head title={pageTitle('Projects — Student Portal', settings)} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
                    Track your live production capstones, GitHub repos, deployed demos, and mentor reviews.
                </p>
                <button
                    type="button"
                    onClick={() => setShowNew(v => !v)}
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.65rem 1.2rem', borderRadius: '9px', border: 'none',
                        background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #fff)', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer',
                    }}
                >
                    {showNew ? <><X size={15} /> Close</> : <><Plus size={15} /> Add New Project</>}
                </button>
            </div>

            {showNew && (
                <form onSubmit={handleCreate} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem', marginBottom: '1.75rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1rem' }}>Create Portfolio Project</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                            <label className="form-label">Project Title</label>
                            <input type="text" required className="form-control" value={createForm.data.title} onChange={e => createForm.setData('title', e.target.value)} placeholder="e.g. CloudMetrics SaaS" />
                        </div>
                        <div>
                            <label className="form-label">Related Course</label>
                            <select className="form-control" value={createForm.data.course_id} onChange={e => createForm.setData('course_id', e.target.value)}>
                                <option value="">Independent Project</option>
                                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                            </select>
                        </div>
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <label className="form-label">Summary</label>
                        <textarea required className="form-control" rows={3} value={createForm.data.summary} onChange={e => createForm.setData('summary', e.target.value)} placeholder="Describe architecture, problem solved, and key features..." />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                        <div>
                            <label className="form-label">Tech Stack (comma separated)</label>
                            <input type="text" className="form-control" value={createForm.data.tech_stack} onChange={e => createForm.setData('tech_stack', e.target.value)} />
                        </div>
                        <div>
                            <label className="form-label">GitHub Repository URL</label>
                            <input type="url" className="form-control" value={createForm.data.repo_url} onChange={e => createForm.setData('repo_url', e.target.value)} placeholder="https://github.com/..." />
                        </div>
                        <div>
                            <label className="form-label">Live Demo URL</label>
                            <input type="url" className="form-control" value={createForm.data.live_url} onChange={e => createForm.setData('live_url', e.target.value)} placeholder="https://..." />
                        </div>
                    </div>
                    <button type="submit" disabled={createForm.processing} className="btn btn-primary btn-small">
                        {createForm.processing ? 'Saving...' : 'Save Project'}
                    </button>
                </form>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '1.5rem' }}>
                {projects.map(p => (
                    <div key={p.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
                                <FolderGit2 size={14} /> {p.course?.title || 'Capstone Project'}
                            </span>
                            <span style={{
                                padding: '0.2rem 0.65rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                                background: p.status === 'approved' ? 'rgba(16,185,129,0.14)' : p.status === 'submitted' ? 'var(--accent-gold-subtle)' : 'rgba(245,158,11,0.15)',
                                color: p.status === 'approved' ? '#059669' : p.status === 'submitted' ? 'var(--accent-gold)' : '#b45309',
                            }}>
                                {p.status.replace('_', ' ')}
                            </span>
                        </div>

                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{p.title}</h3>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem', flex: 1 }}>{p.summary}</p>

                        {Array.isArray(p.tech_stack) && p.tech_stack.length > 0 && (
                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                {p.tech_stack.map((tech, i) => (
                                    <span key={i} style={{ padding: '0.2rem 0.6rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                                <span>Completion</span>
                                <span style={{ color: 'var(--accent-gold)' }}>{p.progress_percent}%</span>
                            </div>
                            <div style={{ height: '7px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
                                <div style={{ width: `${p.progress_percent}%`, height: '100%', background: 'var(--brand-gradient)' }} />
                            </div>
                        </div>

                        {p.mentor_feedback && (
                            <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                <strong>Mentor Note:</strong> {p.mentor_feedback}
                            </div>
                        )}

                        {editingId === p.id ? (
                            <form onSubmit={(e) => handleUpdate(e, p.route_key)} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                                <input type="text" required className="form-control" value={editForm.data.title} onChange={e => editForm.setData('title', e.target.value)} />
                                <input type="url" className="form-control" value={editForm.data.repo_url} onChange={e => editForm.setData('repo_url', e.target.value)} placeholder="GitHub Repo URL" />
                                <input type="url" className="form-control" value={editForm.data.live_url} onChange={e => editForm.setData('live_url', e.target.value)} placeholder="Live URL" />
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <select className="form-control" value={editForm.data.status} onChange={e => editForm.setData('status', e.target.value)}>
                                        <option value="in_progress">In Progress</option>
                                        <option value="submitted">Submit for Review</option>
                                    </select>
                                    <input type="number" min="0" max="100" className="form-control" value={editForm.data.progress_percent} onChange={e => editForm.setData('progress_percent', parseInt(e.target.value || 0))} />
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button type="submit" disabled={editForm.processing} className="btn btn-primary btn-small">Save</button>
                                    <button type="button" onClick={() => setEditingId(null)} className="btn btn-secondary btn-small">Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)' }}>
                                {safeHttpUrl(p.repo_url, null, false) && (
                                    <a href={safeHttpUrl(p.repo_url, null, false)} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                        Repo <ExternalLink size={12} />
                                    </a>
                                )}
                                {safeHttpUrl(p.live_url, null, false) && (
                                    <a href={safeHttpUrl(p.live_url, null, false)} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                        Live Demo <ExternalLink size={12} />
                                    </a>
                                )}
                                {p.status !== 'approved' && (
                                    <button type="button" onClick={() => startEdit(p)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--accent-gold)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>
                                        Update Project
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </StudentLayout>
    );
}
