import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { pageTitle } from '@/lib/branding';
import { BookOpen, CheckCircle2, Circle, Clock, Download, ExternalLink, Lock, Search, X } from 'lucide-react';

function safeResourceHref(url) {
    if (!url || typeof url !== 'string') return null;
    const trimmed = url.trim();
    if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) return trimmed;
    return null;
}

export default function Materials({ materials = [], topics = [], hasEnrollments = false, filters = {} }) {
    const { settings } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [readingItem, setReadingItem] = useState(null);
    const activeTopic = filters?.topic || '';

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/student/materials', { search, topic: activeTopic }, { preserveState: true, replace: true });
    };

    const handleTopic = (topic) => {
        router.get('/student/materials', { search, topic }, { preserveState: true, replace: true });
    };

    const toggleComplete = (routeKey, onSuccess = null) => {
        router.post(`/student/materials/${routeKey}/toggle`, {}, {
            preserveScroll: true,
            onSuccess: onSuccess || undefined,
        });
    };

    const formatBytes = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <StudentLayout title="Learning Materials">
            <Head title={pageTitle('Learning Materials — Student Portal', settings)} />

            {/* In-Portal Reading Material Modal */}
            {readingItem && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.72)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', maxWidth: '780px', width: '100%', maxHeight: '86vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.45)' }}>
                        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                            <div>
                                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>
                                    {readingItem.topic} • {readingItem.course?.title || 'Course Guide'}
                                </div>
                                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.25rem 0 0' }}>{readingItem.title}</h2>
                            </div>
                            <button type="button" onClick={() => setReadingItem(null)} aria-label="Close reader" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.4rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, fontSize: '0.95rem', lineHeight: 1.75, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                            {readingItem.reading_content || readingItem.description}
                        </div>

                        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => {
                                    toggleComplete(readingItem.route_key, () => {
                                        setReadingItem(prev => prev ? { ...prev, is_completed: !prev.is_completed } : null);
                                    });
                                }}
                                className="btn btn-primary btn-small"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                            >
                                <CheckCircle2 size={14} /> {readingItem.is_completed ? 'Marked Complete' : 'Mark Lesson Complete'}
                            </button>
                            <button type="button" onClick={() => setReadingItem(null)} className="btn btn-secondary btn-small">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {!hasEnrollments ? (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <Lock size={34} style={{ color: 'var(--accent-gold)', marginBottom: '0.65rem' }} />
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.4rem' }}>Course Enrollment Required</h3>
                    <p style={{ margin: '0 auto 1.25rem', maxWidth: '480px', fontSize: '0.9rem' }}>
                        Study guides, downloadable starter files, and reading lessons belong to specific courses and unlock automatically once you are enrolled.
                    </p>
                    <Link href="/student/courses" className="btn btn-primary btn-small" style={{ textDecoration: 'none' }}>
                        View My Courses
                    </Link>
                </div>
            ) : (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => handleTopic('')}
                                style={{
                                    padding: '0.45rem 0.95rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                                    background: activeTopic === '' ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                    color: activeTopic === '' ? 'var(--btn-primary-text, #fff)' : 'var(--text-primary)',
                                    border: '1px solid var(--border-color)',
                                }}
                            >
                                All Topics
                            </button>
                            {topics.map(t => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => handleTopic(t)}
                                    style={{
                                        padding: '0.45rem 0.95rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                                        background: activeTopic === t ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                        color: activeTopic === t ? 'var(--btn-primary-text, #fff)' : 'var(--text-primary)',
                                        border: '1px solid var(--border-color)',
                                    }}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.45rem' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Filter guides..."
                                    style={{ padding: '0.5rem 0.8rem 0.5rem 2.2rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary btn-small">Filter</button>
                        </form>
                    </div>

                    {materials.length === 0 ? (
                        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '2rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                            No materials match this filter across your enrolled courses yet.
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
                            {materials.map(m => {
                                const mode = m.delivery_mode || 'url';
                                const safeHref = safeResourceHref(m.resource_url);

                                return (
                                    <div key={m.id} style={{
                                        background: 'var(--bg-card)',
                                        border: `1px solid ${m.is_completed ? '#10b981' : 'var(--border-color)'}`,
                                        borderRadius: '14px', padding: '1.35rem',
                                        display: 'flex', flexDirection: 'column', gap: '0.65rem',
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ padding: '0.2rem 0.65rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', fontSize: '0.72rem', fontWeight: 700 }}>
                                                {m.topic} • {m.type.toUpperCase()}
                                            </span>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                <Clock size={12} /> {m.duration_minutes}m
                                            </span>
                                        </div>
                                        <h3 style={{ fontSize: '1.06rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{m.title}</h3>
                                        {m.course?.title && (
                                            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{m.course.title}</div>
                                        )}
                                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, flex: 1 }}>{m.description}</p>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)' }}>
                                            <button
                                                type="button"
                                                onClick={() => toggleComplete(m.route_key)}
                                                style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                                    background: 'none', border: 'none', cursor: 'pointer',
                                                    fontSize: '0.82rem', fontWeight: 700,
                                                    color: m.is_completed ? '#059669' : 'var(--text-secondary)',
                                                }}
                                            >
                                                {m.is_completed ? <CheckCircle2 size={16} color="#10b981" /> : <Circle size={16} />}
                                                {m.is_completed ? 'Completed' : 'Mark Complete'}
                                            </button>

                                            {mode === 'downloadable' && m.has_file ? (
                                                <a
                                                    href={`/student/materials/${m.route_key}/download`}
                                                    style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                                                >
                                                    <Download size={13} /> Download {m.file_size ? `(${formatBytes(m.file_size)})` : ''}
                                                </a>
                                            ) : mode === 'reading' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setReadingItem(m)}
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                                                >
                                                    <BookOpen size={13} /> Read Guide
                                                </button>
                                            ) : safeHref ? (
                                                safeHref.startsWith('/') ? (
                                                    <Link href={safeHref} style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        Open Guide <ExternalLink size={12} />
                                                    </Link>
                                                ) : (
                                                    <a href={safeHref} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        Open Guide <ExternalLink size={12} />
                                                    </a>
                                                )
                                            ) : null}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </StudentLayout>
    );
}
