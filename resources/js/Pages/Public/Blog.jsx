import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { getSiteName, pageTitle, resolveBrandTokens } from '@/lib/branding';
import DOMPurify from 'dompurify';
import { Search, Clock, ArrowRight, BookOpen, Calendar, Sparkles, X } from 'lucide-react';

function splitTags(tagString) {
    if (!tagString) return [];
    return tagString.split(',').map(t => t.trim()).filter(Boolean).slice(0, 3);
}

function formatPublishedDate(dateValue) {
    if (!dateValue) return null;
    try {
        return new Date(dateValue).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return null;
    }
}

export default function Blog({ page, posts, featuredPost = null, categories = [], filters = {} }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const [search, setSearch] = useState(filters?.search || '');
    const activeCategory = filters?.category || '';

    const rawPostList = Array.isArray(posts) ? posts : (posts?.data || []);
    const showSpotlight = Boolean(featuredPost && !activeCategory && !filters?.search);
    const postList = showSpotlight
        ? rawPostList.filter(p => p.id !== featuredPost.id)
        : rawPostList;

    const allBlocks = Array.isArray(page?.blocks) ? page.blocks : [];
    const heroBlock = allBlocks.find(b => b.type === 'hero');
    const remainingBlocks = heroBlock ? allBlocks.filter(b => b.id !== heroBlock.id) : allBlocks;

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/blog', { search, category: activeCategory }, { preserveState: true, replace: true });
    };

    const handleCategory = (cat) => {
        router.get('/blog', { search, category: cat }, { preserveState: true, replace: true });
    };

    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title ? resolveBrandTokens(page.meta_title, settings) : pageTitle('Engineering & Career Blog', settings)}</title>
                <meta name="description" content={page?.meta_description || `Technical guides, engineering stories, and career prep from ${siteName}.`} />
            </Head>

            {/* CMS-Editable Hero Header */}
            <section style={{
                padding: '4.5rem 0 3.5rem',
                background: heroBlock?.data?.styles?.bg_gradient || 'var(--hero-surface)',
                color: '#ffffff', borderBottom: '1px solid var(--accent-soft-border)',
            }}>
                <div className="container">
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.3rem 0.85rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold-bright)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.85rem' }}>
                        <BookOpen size={13} /> {heroBlock?.data?.badge || `${siteName} Journal`}
                    </div>
                    <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, color: '#ffffff', marginBottom: '0.6rem' }}>
                        {heroBlock?.data?.title || 'Engineering, Data & Career Insights'}
                    </h1>
                    <p style={{ color: '#cbd5e1', maxWidth: '620px', fontSize: '1rem', marginBottom: '1.75rem' }}>
                        {heroBlock?.data?.subtitle || `Deep dives written by ${siteName} mentors on Full Stack architecture, SQL tuning, Data Science workflows, and landing engineering offers.`}
                    </p>

                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.6rem', maxWidth: '540px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-gold-bright)' }} />
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search articles, topics, or tags..."
                                style={{
                                    width: '100%', padding: '0.72rem 2.2rem 0.72rem 2.6rem',
                                    borderRadius: '8px', border: '1px solid var(--accent-soft-border)',
                                    background: 'rgba(15, 23, 42, 0.85)', color: '#fff', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box',
                                }}
                            />
                            {search && (
                                <button type="button" onClick={() => { setSearch(''); router.get('/blog', { category: activeCategory }); }} style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                        <button type="submit" style={{ padding: '0.72rem 1.45rem', borderRadius: '8px', border: 'none', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', fontWeight: 700, cursor: 'pointer' }}>
                            Search
                        </button>
                    </form>
                </div>
            </section>

            {/* Articles Section */}
            <section style={{ padding: '3.5rem 0 5rem', background: 'var(--bg-primary)' }}>
                <div className="container">
                    {/* Categories Filter Bar */}
                    <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '2.25rem' }}>
                        <button
                            type="button"
                            onClick={() => handleCategory('')}
                            style={{
                                padding: '0.48rem 1.05rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                                background: activeCategory === '' ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                color: activeCategory === '' ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                border: '1px solid var(--border-color)',
                            }}
                        >
                            All Topics
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => handleCategory(cat)}
                                style={{
                                    padding: '0.48rem 1.05rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                                    background: activeCategory === cat ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                    color: activeCategory === cat ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                    border: '1px solid var(--border-color)',
                                }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Featured Article Spotlight */}
                    {showSpotlight && (
                        <Link
                            href={`/blog/${featuredPost.slug}`}
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                                background: 'var(--bg-card)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '18px',
                                overflow: 'hidden',
                                textDecoration: 'none',
                                color: 'inherit',
                                marginBottom: '2.5rem',
                                boxShadow: '0 14px 34px rgba(15,23,42,0.06)',
                            }}
                        >
                            {featuredPost.cover_image ? (
                                <img
                                    src={featuredPost.cover_image}
                                    alt={featuredPost.title}
                                    style={{ width: '100%', height: '100%', minHeight: '260px', maxHeight: '360px', objectFit: 'cover', display: 'block' }}
                                />
                            ) : (
                                <div style={{ minHeight: '260px', background: 'var(--hero-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold-bright)' }}>
                                    <BookOpen size={48} />
                                </div>
                            )}

                            <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                                    <span style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                        padding: '0.24rem 0.7rem', borderRadius: '999px',
                                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                                        color: 'var(--btn-primary-text, #ffffff)',
                                        fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                                    }}>
                                        <Sparkles size={11} /> Featured Read
                                    </span>
                                    <span style={{ color: 'var(--accent-gold)', fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                        {featuredPost.blog_category?.name || featuredPost.category}
                                    </span>
                                </div>

                                <h2 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.9rem)', fontWeight: 800, color: 'var(--font-title-color, var(--text-primary))', lineHeight: 1.22, marginBottom: '0.75rem' }}>
                                    {featuredPost.title}
                                </h2>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                                    {featuredPost.excerpt}
                                </p>

                                {splitTags(featuredPost.tags).length > 0 && (
                                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                                        {splitTags(featuredPost.tags).map(tag => (
                                            <span key={tag} style={{ padding: '0.18rem 0.55rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.82rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', color: 'var(--text-secondary)' }}>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{featuredPost.author_name}</span>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={13} /> {featuredPost.read_time} min</span>
                                        {formatPublishedDate(featuredPost.published_at) && (
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Calendar size={13} /> {formatPublishedDate(featuredPost.published_at)}</span>
                                        )}
                                    </div>
                                    <span style={{ color: 'var(--accent-gold)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                        Read Full Story <ArrowRight size={14} />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    )}

                    {/* Articles Grid */}
                    {rawPostList.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-card)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
                            <h3 style={{ color: 'var(--font-title-color, var(--text-primary))', marginBottom: '0.5rem' }}>No matching articles found</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Try clearing your search or selecting another category.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: '1.75rem' }}>
                            {postList.map(post => {
                                const tags = splitTags(post.tags);
                                const pubDate = formatPublishedDate(post.published_at);
                                return (
                                    <Link key={post.id} href={`/blog/${post.slug}`} style={{
                                        background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px',
                                        overflow: 'hidden', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column',
                                        boxShadow: '0 8px 24px rgba(15,23,42,0.04)',
                                    }}>
                                        {post.cover_image ? (
                                            <img src={post.cover_image} alt={post.title} style={{ width: '100%', height: '195px', objectFit: 'cover', display: 'block' }} />
                                        ) : (
                                            <div style={{ height: '195px', background: 'var(--hero-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold-bright)' }}>
                                                <BookOpen size={34} />
                                            </div>
                                        )}
                                        <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', marginBottom: '0.6rem', gap: '0.5rem' }}>
                                                <span style={{ color: 'var(--accent-gold)', fontWeight: 700, textTransform: 'uppercase' }}>
                                                    {post.blog_category?.name || post.category}
                                                </span>
                                                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Clock size={12} /> {post.read_time} min
                                                </span>
                                            </div>
                                            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--font-title-color, var(--text-primary))', marginBottom: '0.6rem', lineHeight: 1.35 }}>{post.title}</h3>
                                            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '1rem', flex: 1 }}>{post.excerpt}</p>

                                            {tags.length > 0 && (
                                                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                                    {tags.map(tag => (
                                                        <span key={tag} style={{ padding: '0.15rem 0.5rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                                            #{tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.9rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                                                <div>
                                                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{post.author_name}</span>
                                                    {pubDate && <span style={{ color: 'var(--text-secondary)', marginLeft: '0.45rem', fontSize: '0.74rem' }}>· {pubDate}</span>}
                                                </div>
                                                <span style={{ color: 'var(--accent-gold)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    Read <ArrowRight size={13} />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {posts?.links && posts.links.length > 3 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', marginTop: '3rem', flexWrap: 'wrap' }}>
                            {posts.links.map((link, i) => link.url ? (
                                <Link key={i} href={link.url} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }} style={{
                                    padding: '0.5rem 0.9rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.84rem', fontWeight: 600,
                                    background: link.active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                    color: link.active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                    border: '1px solid var(--border-color)',
                                }} />
                            ) : (
                                <span key={i} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }} style={{ padding: '0.5rem 0.9rem', opacity: 0.45, fontSize: '0.84rem' }} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Page Builder Editable Sections */}
            {remainingBlocks.length > 0 && (
                <BlockRenderer blocks={remainingBlocks} isPublic={true} />
            )}
        </PublicLayout>
    );
}
