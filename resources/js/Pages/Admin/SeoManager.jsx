import React, { useEffect, useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import {
    Map, FileText, Globe, Search, RefreshCw,
    ExternalLink, Download, CheckCircle, AlertCircle,
    ChevronDown, Zap, Settings2
} from 'lucide-react';

// ── Helpers ────────────────────────────────────────────────────────────────────
const charCount = (val, max) => {
    const len = (val ?? '').length;
    const pct = len / max;
    const color = pct > 1 ? 'var(--error)' : pct > 0.85 ? '#e5a550' : 'var(--text-secondary)';
    return (
        <span style={{ fontSize: '0.75rem', color }}>
            {len}/{max}
        </span>
    );
};

const ToggleSwitch = ({ checked, onChange, label }) => (
    <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', userSelect: 'none' }}>
        <div
            onClick={() => onChange(!checked)}
            style={{
                width: '42px', height: '22px', borderRadius: '11px', position: 'relative', flexShrink: 0, cursor: 'pointer',
                background: checked ? 'var(--accent-gold)' : 'var(--bg-secondary, #cbd5e1)',
                border: '1px solid ' + (checked ? 'var(--accent-gold)' : 'var(--border-color)'),
                transition: 'all 0.2s ease',
            }}
        >
            <div style={{
                position: 'absolute', top: '2px',
                left: checked ? '22px' : '2px',
                width: '16px', height: '16px', borderRadius: '50%',
                background: '#fff', transition: 'left 0.2s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
            }} />
        </div>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{label}</span>
    </label>
);

// ── Tab: Sitemap ───────────────────────────────────────────────────────────────
function SitemapTab({ sitemapExists, sitemapLastMod, sitemapSize, sitemapEntries, pageCount, eventCount }) {
    const [generating, setGenerating] = useState(false);
    const [pinging, setPinging]       = useState(false);

    const handleGenerate = () => {
        setGenerating(true);
        router.post('/admin/seo/sitemap/generate', {}, {
            onFinish: () => setGenerating(false),
        });
    };

    const handlePing = () => {
        setPinging(true);
        router.post('/admin/seo/ping', {}, {
            onFinish: () => setPinging(false),
        });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Status Card */}
            <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1.5rem' }}>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Status</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {sitemapExists
                            ? <><CheckCircle size={16} style={{ color: '#4caf7d' }} /><span style={{ color: '#4caf7d', fontWeight: 600 }}>Generated</span></>
                            : <><AlertCircle size={16} style={{ color: '#e57373' }} /><span style={{ color: '#e57373', fontWeight: 600 }}>Not generated</span></>
                        }
                    </div>
                </div>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Last Generated</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{sitemapLastMod ?? '—'}</div>
                </div>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>File Size</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{sitemapExists ? `${sitemapSize} KB` : '—'}</div>
                </div>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Total URLs</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{sitemapEntries.length}</div>
                </div>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Pages</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-gold)' }}>{pageCount + 4}</div>
                </div>
                <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Events</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--accent-gold)' }}>{eventCount}</div>
                </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                    type="button"
                    onClick={handleGenerate}
                    className="btn btn-primary"
                    disabled={generating}
                    style={{ cursor: generating ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <RefreshCw size={15} style={{ animation: generating ? 'spin 1s linear infinite' : 'none' }} />
                    {generating ? 'Generating…' : 'Generate Sitemap Now'}
                </button>

                {sitemapExists && (
                    <>
                        <button
                            type="button"
                            onClick={handlePing}
                            className="btn btn-secondary"
                            disabled={pinging}
                            style={{ cursor: pinging ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <Zap size={15} />
                            {pinging ? 'Notifying…' : 'Notify Search Engines'}
                        </button>

                        <a
                            href="/sitemap.xml"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary"
                            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <ExternalLink size={15} /> View sitemap.xml
                        </a>
                    </>
                )}
            </div>

            {/* URL Preview Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Map size={15} style={{ color: 'var(--accent-gold)' }} />
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>URL Preview ({sitemapEntries.length} entries)</span>
                </div>
                <div style={{ maxHeight: '400px', overflowY: 'auto', overflowX: 'auto', width: '100%' }}>
                    <table className="admin-table" style={{ fontSize: '0.82rem' }}>
                        <thead>
                            <tr>
                                <th>URL</th>
                                <th style={{ width: '90px' }}>Type</th>
                                <th style={{ width: '100px' }}>Last Modified</th>
                                <th style={{ width: '90px' }}>Priority</th>
                                <th style={{ width: '110px' }}>Change Freq</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sitemapEntries.map((entry, idx) => (
                                <tr key={idx}>
                                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent-gold)' }}>
                                        <a href={entry.loc} target="_blank" rel="noopener noreferrer"
                                            style={{ color: 'inherit', textDecoration: 'none' }}
                                        >
                                            {entry.loc}
                                        </a>
                                    </td>
                                    <td>
                                        <span className={`badge ${entry.type === 'event' ? 'badge-warning' : 'badge-success'}`}
                                            style={{ fontSize: '0.7rem' }}>
                                            {entry.type}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{entry.lastmod}</td>
                                    <td>
                                        <span style={{
                                            fontWeight: 700,
                                            color: entry.priority === '1.0' ? 'var(--accent-gold)' : 'var(--text-primary)'
                                        }}>{entry.priority}</span>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{entry.changefreq}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// ── Tab: Robots.txt ────────────────────────────────────────────────────────────
function RobotsTab({ robotsContent, onDirtyChange }) {
    const { data, setData, put, processing, isDirty } = useForm({
        robots_content: robotsContent ?? "User-agent: *\nDisallow:",
    });

    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty]);

    const presets = {
        'Allow All': "User-agent: *\nDisallow:\n\nSitemap: /sitemap.xml",
        'Block All': "User-agent: *\nDisallow: /",
        'Block Admin': "User-agent: *\nDisallow: /admin/\nDisallow: /login\nDisallow: /register\n\nSitemap: /sitemap.xml",
        'Custom (Recommended)': `User-agent: *\nDisallow: /admin/\nDisallow: /login\nDisallow: /register\nDisallow: /profile\nAllow: /\n\n# Crawl-delay for bots\nCrawl-delay: 10\n\nSitemap: /sitemap.xml`,
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        put('/admin/seo/robots');
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Preset Buttons */}
            <div className="card">
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                    Quick Templates — click to load:
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {Object.entries(presets).map(([label, content]) => (
                        <button
                            key={label}
                            type="button"
                            className="btn btn-secondary btn-small"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setData('robots_content', content)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Editor */}
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={15} style={{ color: 'var(--accent-gold)' }} />
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>robots.txt</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {(data.robots_content ?? '').length} chars
                    </span>
                </div>
                <textarea
                    className="form-control"
                    rows={16}
                    value={data.robots_content}
                    onChange={e => setData('robots_content', e.target.value)}
                    style={{
                        fontFamily: 'monospace', fontSize: '0.85rem',
                        lineHeight: 1.6, resize: 'vertical', minHeight: '280px',
                    }}
                    spellCheck={false}
                />
                <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.35rem', display: 'block' }}>
                    Saved to <code style={{ color: 'var(--accent-gold)' }}>public/robots.txt</code> — publicly accessible at <code style={{ color: 'var(--accent-gold)' }}>/robots.txt</code>
                </small>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={processing}
                    style={{ cursor: processing ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <FileText size={15} />
                    {processing ? 'Saving…' : 'Save robots.txt'}
                </button>
                <a
                    href="/robots.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <ExternalLink size={15} /> View live file
                </a>
            </div>
        </form>
    );
}

// ── Tab: Global SEO ────────────────────────────────────────────────────────────
function GlobalSeoTab({ settings, onDirtyChange }) {
    const { data, setData, put, processing, errors, isDirty } = useForm({
        site_url:                  settings.site_url                  ?? '',
        default_meta_title:        settings.default_meta_title        ?? '',
        default_meta_description:  settings.default_meta_description  ?? '',
        default_meta_keywords:     settings.default_meta_keywords     ?? '',
        og_image:                  settings.og_image                  ?? '',
        og_type:                   settings.og_type                   ?? 'website',
        twitter_card:              settings.twitter_card              ?? 'summary_large_image',
        twitter_site:              settings.twitter_site              ?? '',
        google_analytics_id:       settings.google_analytics_id       ?? '',
        google_search_console:     settings.google_search_console     ?? '',
        bing_search_console:       settings.bing_search_console       ?? '',
        canonical_base_url:        settings.canonical_base_url        ?? '',
        noindex_archives:          settings.noindex_archives          === '1' ? '1' : '0',
        noindex_admin:             settings.noindex_admin             !== '0' ? '1' : '0',
    });

    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty]);

    const handleSubmit = (e) => {
        e.preventDefault();
        put('/admin/seo/global');
    };

    const inputStyle = { marginTop: '0.35rem' };
    const errStyle   = { color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.2rem' };
    const sectionHdr = { fontSize: '1rem', fontWeight: 700, color: 'var(--accent-gold)', fontFamily: 'var(--font-title)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

            {/* ── Site URL ───────────────────────────────────────────────── */}
            <div className="card">
                <div style={sectionHdr}><Globe size={16} /> Site & Canonical URL</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label className="form-label">Site URL (used in sitemap)</label>
                        <input type="url" className="form-control" style={inputStyle}
                            value={data.site_url} onChange={e => setData('site_url', e.target.value)}
                            placeholder="https://yourdomain.com" />
                        {errors.site_url && <div style={errStyle}>{errors.site_url}</div>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Canonical Base URL</label>
                        <input type="url" className="form-control" style={inputStyle}
                            value={data.canonical_base_url} onChange={e => setData('canonical_base_url', e.target.value)}
                            placeholder="https://yourdomain.com" />
                        <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Used to build canonical tags on all pages</small>
                        {errors.canonical_base_url && <div style={errStyle}>{errors.canonical_base_url}</div>}
                    </div>
                </div>
            </div>

            {/* ── Default Meta ────────────────────────────────────────────── */}
            <div className="card">
                <div style={sectionHdr}><Search size={16} /> Default Meta Tags</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    These fallback values are used when a page has no individual SEO data set.
                </p>

                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label className="form-label" style={{ margin: 0 }}>Default Meta Title</label>
                        {charCount(data.default_meta_title, 70)}
                    </div>
                    <input type="text" className="form-control" style={inputStyle}
                        value={data.default_meta_title} onChange={e => setData('default_meta_title', e.target.value)}
                        placeholder="Your Site Name — Tagline" required />
                    {errors.default_meta_title && <div style={errStyle}>{errors.default_meta_title}</div>}
                </div>

                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label className="form-label" style={{ margin: 0 }}>Default Meta Description</label>
                        {charCount(data.default_meta_description, 160)}
                    </div>
                    <textarea className="form-control" rows={3} style={inputStyle}
                        value={data.default_meta_description} onChange={e => setData('default_meta_description', e.target.value)}
                        placeholder="Brief description of your site for search engines" required />
                    {errors.default_meta_description && <div style={errStyle}>{errors.default_meta_description}</div>}
                </div>

                <div className="form-group">
                    <label className="form-label">Default Meta Keywords</label>
                    <input type="text" className="form-control" style={inputStyle}
                        value={data.default_meta_keywords} onChange={e => setData('default_meta_keywords', e.target.value)}
                        placeholder="keyword1, keyword2, keyword3" />
                    <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Comma-separated. Optional.</small>
                </div>
            </div>

            {/* ── Open Graph & Twitter ────────────────────────────────────── */}
            <div className="card">
                <div style={sectionHdr}><Globe size={16} /> Open Graph &amp; Social Cards</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label className="form-label">Default OG Image URL</label>
                        <input type="text" className="form-control" style={inputStyle}
                            value={data.og_image} onChange={e => setData('og_image', e.target.value)}
                            placeholder="/storage/og-image.jpg or https://..." />
                        <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Recommended: 1200×630px</small>
                    </div>
                    <div className="form-group">
                        <label className="form-label">OG Type</label>
                        <select className="form-control" style={inputStyle}
                            value={data.og_type} onChange={e => setData('og_type', e.target.value)}>
                            <option value="website">website</option>
                            <option value="article">article</option>
                            <option value="business.business">business.business</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Twitter Card Type</label>
                        <select className="form-control" style={inputStyle}
                            value={data.twitter_card} onChange={e => setData('twitter_card', e.target.value)}>
                            <option value="summary_large_image">summary_large_image</option>
                            <option value="summary">summary</option>
                            <option value="app">app</option>
                            <option value="player">player</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Twitter @username</label>
                        <input type="text" className="form-control" style={inputStyle}
                            value={data.twitter_site} onChange={e => setData('twitter_site', e.target.value)}
                            placeholder="@yourbrand" />
                    </div>
                </div>
            </div>

            {/* ── Search Engine Integrations ──────────────────────────────── */}
            <div className="card">
                <div style={sectionHdr}><Settings2 size={16} /> Search Engine Integrations</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label className="form-label">Google Analytics 4 ID</label>
                        <input type="text" className="form-control" style={inputStyle}
                            value={data.google_analytics_id} onChange={e => setData('google_analytics_id', e.target.value)}
                            placeholder="G-XXXXXXXXXX" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Google Search Console Verification</label>
                        <input type="text" className="form-control" style={inputStyle}
                            value={data.google_search_console} onChange={e => setData('google_search_console', e.target.value)}
                            placeholder="Verification meta content value" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Bing Webmaster Verification</label>
                        <input type="text" className="form-control" style={inputStyle}
                            value={data.bing_search_console} onChange={e => setData('bing_search_console', e.target.value)}
                            placeholder="Bing verification content value" />
                    </div>
                </div>
            </div>

            {/* ── Indexing Controls ───────────────────────────────────────── */}
            <div className="card">
                <div style={sectionHdr}><AlertCircle size={16} /> Indexing Controls</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <ToggleSwitch
                        checked={data.noindex_admin === '1'}
                        onChange={val => setData('noindex_admin', val ? '1' : '0')}
                        label="Block admin panel from search engines (noindex /admin)"
                    />
                    <ToggleSwitch
                        checked={data.noindex_archives === '1'}
                        onChange={val => setData('noindex_archives', val ? '1' : '0')}
                        label="Noindex archive / pagination pages"
                    />
                </div>
            </div>

            <div>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={processing}
                    style={{ cursor: processing ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <CheckCircle size={15} />
                    {processing ? 'Saving…' : 'Save Global SEO Settings'}
                </button>
            </div>
        </form>
    );
}

// ── Tab: SEO Files ─────────────────────────────────────────────────────────────
function SeoFilesTab({ sitemapExists }) {
    const files = [
        {
            name: 'sitemap.xml',
            url: '/sitemap.xml',
            description: 'XML sitemap submitted to Google Search Console and Bing Webmaster Tools.',
            exists: sitemapExists,
            icon: Map,
        },
        {
            name: 'robots.txt',
            url: '/robots.txt',
            description: 'Crawl instructions for search engine bots. Controls which paths are indexed.',
            exists: true,
            icon: FileText,
        },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                These are the public SEO files served at your domain root. Search engines automatically check for these files.
            </p>

            {files.map((file) => {
                const Icon = file.icon;
                return (
                    <div key={file.name} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{
                            width: '48px', height: '48px', borderRadius: '10px', flexShrink: 0,
                            background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <Icon size={22} style={{ color: 'var(--accent-gold)' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                <span style={{ fontWeight: 700, fontSize: '0.95rem', fontFamily: 'monospace', color: 'var(--accent-gold-light)' }}>
                                    {file.name}
                                </span>
                                {file.exists
                                    ? <span className="badge badge-success" style={{ fontSize: '0.68rem' }}>Available</span>
                                    : <span className="badge badge-warning" style={{ fontSize: '0.68rem' }}>Not generated</span>
                                }
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{file.description}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem', fontFamily: 'monospace' }}>
                                URL: <span style={{ color: 'var(--accent-gold)' }}>{window.location.origin}{file.url}</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                            {file.exists && (
                                <>
                                    <a
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-secondary btn-small"
                                        style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                    >
                                        <ExternalLink size={13} /> View
                                    </a>
                                    <a
                                        href={file.url}
                                        download
                                        className="btn btn-secondary btn-small"
                                        style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                    >
                                        <Download size={13} /> Download
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                );
            })}

            {/* Submission Links */}
            <div className="card" style={{ marginTop: '0.5rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--accent-gold)' }}>
                    Submit to Search Engines
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <a
                        href="https://search.google.com/search-console"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <ExternalLink size={14} /> Google Search Console
                    </a>
                    <a
                        href="https://www.bing.com/webmasters"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <ExternalLink size={14} /> Bing Webmaster Tools
                    </a>
                </div>
            </div>
        </div>
    );
}

// ── Main Component ─────────────────────────────────────────────────────────────
const TABS = [
    { id: 'sitemap',  label: 'Sitemap',    icon: Map },
    { id: 'robots',   label: 'Robots.txt', icon: FileText },
    { id: 'global',   label: 'Global SEO', icon: Globe },
    { id: 'files',    label: 'SEO Files',  icon: Download },
];

export default function SeoManager({
    seoSettings,
    settings,
    sitemapExists,
    sitemapLastMod,
    sitemapSize,
    sitemapEntries,
    pageCount,
    eventCount,
    robotsContent,
}) {
    const [activeTab, setActiveTab] = useState('sitemap');
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    return (
        <AdminLayout>
            <Head title="SEO & Sitemap Manager" />

            <AdminBackButton href="/admin" label="Back to Dashboard" isDirty={hasUnsavedChanges} />

            <div className="admin-title-row">
                <div>
                    <h2>SEO &amp; Sitemap Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Manage sitemaps, robots.txt, global meta defaults, and search engine integrations.
                    </div>
                </div>
                {sitemapExists && (
                    <a
                        href="/sitemap.xml"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <ExternalLink size={14} /> View Sitemap
                    </a>
                )}
            </div>

            {/* Tabs */}
            <div className="tabs-container" style={{ marginBottom: '1.75rem' }}>
                {TABS.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                        >
                            <Icon size={14} /> {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            {activeTab === 'sitemap' && (
                <SitemapTab
                    sitemapExists={sitemapExists}
                    sitemapLastMod={sitemapLastMod}
                    sitemapSize={sitemapSize}
                    sitemapEntries={sitemapEntries}
                    pageCount={pageCount}
                    eventCount={eventCount}
                />
            )}
            {activeTab === 'robots' && (
                <RobotsTab robotsContent={robotsContent} onDirtyChange={setHasUnsavedChanges} />
            )}
            {activeTab === 'global' && (
                <GlobalSeoTab settings={seoSettings || settings || {}} onDirtyChange={setHasUnsavedChanges} />
            )}
            {activeTab === 'files' && (
                <SeoFilesTab sitemapExists={sitemapExists} />
            )}

            {/* Spin animation for the generate button */}
            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </AdminLayout>
    );
}
