import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Check, Clock, Share2, Tag, User } from 'lucide-react';

function renderInlineText(text, keyPrefix) {
    // Parse **bold** and `code` cleanly into React nodes (never dangerouslySetInnerHTML)
    const tokens = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return tokens.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={`${keyPrefix}-b-${idx}`} style={{ fontWeight: 800, color: 'var(--font-title-color, var(--text-primary))' }}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return (
                <code
                    key={`${keyPrefix}-c-${idx}`}
                    style={{
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border-color)',
                        padding: '0.12rem 0.4rem',
                        borderRadius: '5px',
                        fontSize: '0.88em',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    }}
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
    });
}

function RichArticleContent({ content }) {
    const blocks = [];
    const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();

        if (!trimmed) {
            i++;
            continue;
        }

        // Fenced code block
        if (trimmed.startsWith('```')) {
            const codeLines = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i]);
                i++;
            }
            i++; // consume closing fence
            blocks.push(
                <pre
                    key={`code-${blocks.length}`}
                    style={{
                        background: '#0f172a',
                        color: '#f8fafc',
                        padding: '1.15rem 1.25rem',
                        borderRadius: '10px',
                        overflowX: 'auto',
                        fontSize: '0.88rem',
                        lineHeight: 1.65,
                        margin: '1.25rem 0',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    }}
                >
                    <code>{codeLines.join('\n')}</code>
                </pre>
            );
            continue;
        }

        // Heading H2
        if (trimmed.startsWith('## ')) {
            blocks.push(
                <h2
                    key={`h2-${blocks.length}`}
                    style={{
                        fontSize: '1.45rem',
                        fontWeight: 800,
                        color: 'var(--font-title-color, var(--text-primary))',
                        margin: '1.85rem 0 0.75rem',
                        lineHeight: 1.28,
                    }}
                >
                    {renderInlineText(trimmed.slice(3), `h2-${blocks.length}`)}
                </h2>
            );
            i++;
            continue;
        }

        // Heading H3
        if (trimmed.startsWith('### ')) {
            blocks.push(
                <h3
                    key={`h3-${blocks.length}`}
                    style={{
                        fontSize: '1.18rem',
                        fontWeight: 800,
                        color: 'var(--font-title-color, var(--text-primary))',
                        margin: '1.5rem 0 0.6rem',
                        lineHeight: 1.32,
                    }}
                >
                    {renderInlineText(trimmed.slice(4), `h3-${blocks.length}`)}
                </h3>
            );
            i++;
            continue;
        }

        // Blockquote
        if (trimmed.startsWith('> ')) {
            const quoteLines = [];
            while (i < lines.length && lines[i].trim().startsWith('> ')) {
                quoteLines.push(lines[i].trim().slice(2));
                i++;
            }
            blocks.push(
                <blockquote
                    key={`quote-${blocks.length}`}
                    style={{
                        borderLeft: '4px solid var(--accent-gold)',
                        padding: '0.85rem 1.15rem',
                        margin: '1.35rem 0',
                        background: 'var(--bg-primary)',
                        borderRadius: '0 10px 10px 0',
                        color: 'var(--text-primary)',
                        fontStyle: 'italic',
                    }}
                >
                    {renderInlineText(quoteLines.join(' '), `quote-${blocks.length}`)}
                </blockquote>
            );
            continue;
        }

        // Unordered list
        if (/^[-*]\s+/.test(trimmed)) {
            const items = [];
            while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
                items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
                i++;
            }
            blocks.push(
                <ul key={`ul-${blocks.length}`} style={{ margin: '1rem 0 1.25rem', paddingLeft: '1.4rem', display: 'grid', gap: '0.45rem' }}>
                    {items.map((item, idx) => (
                        <li key={idx} style={{ lineHeight: 1.75 }}>{renderInlineText(item, `ul-${blocks.length}-${idx}`)}</li>
                    ))}
                </ul>
            );
            continue;
        }

        // Ordered list
        if (/^\d+\.\s+/.test(trimmed)) {
            const items = [];
            while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
                items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
                i++;
            }
            blocks.push(
                <ol key={`ol-${blocks.length}`} style={{ margin: '1rem 0 1.25rem', paddingLeft: '1.45rem', display: 'grid', gap: '0.45rem' }}>
                    {items.map((item, idx) => (
                        <li key={idx} style={{ lineHeight: 1.75 }}>{renderInlineText(item, `ol-${blocks.length}-${idx}`)}</li>
                    ))}
                </ol>
            );
            continue;
        }

        // Standard paragraph (collect contiguous plain lines)
        const paraLines = [];
        while (
            i < lines.length
            && lines[i].trim() !== ''
            && !lines[i].trim().startsWith('```')
            && !lines[i].trim().startsWith('## ')
            && !lines[i].trim().startsWith('### ')
            && !lines[i].trim().startsWith('> ')
            && !/^[-*]\s+/.test(lines[i].trim())
            && !/^\d+\.\s+/.test(lines[i].trim())
        ) {
            paraLines.push(lines[i].trim());
            i++;
        }
        blocks.push(
            <p key={`p-${blocks.length}`} style={{ margin: '0 0 1.2rem', lineHeight: 1.85 }}>
                {renderInlineText(paraLines.join(' '), `p-${blocks.length}`)}
            </p>
        );
    }

    return <>{blocks}</>;
}

export default function BlogDetail({ post, relatedPosts = [] }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const [copied, setCopied] = useState(false);

    const categoryName = post.blog_category?.name || post.category;
    const tagList = post.tags
        ? String(post.tags).split(',').map(t => t.trim()).filter(Boolean)
        : [];

    const handleShare = async () => {
        if (typeof window === 'undefined') return;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2400);
            }
        } catch {
            // Clipboard blocked; no-op gracefully
        }
    };

    return (
        <PublicLayout>
            <Head>
                <title>{post.meta_title || pageTitle(`${post.title} — Blog`, settings)}</title>
                <meta name="description" content={post.meta_description || post.excerpt} />
            </Head>

            <section style={{ padding: '4rem 0 3rem', background: 'var(--hero-surface)', color: '#fff' }}>
                <div className="container" style={{ maxWidth: '880px' }}>
                    <Link href="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-gold-bright)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1.25rem' }}>
                        <ArrowLeft size={15} /> Back to {siteName} Blog
                    </Link>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        <Link
                            href={`/blog?category=${encodeURIComponent(categoryName)}`}
                            style={{
                                display: 'inline-block', padding: '0.28rem 0.78rem', borderRadius: '999px',
                                background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)',
                                fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em',
                                color: 'var(--accent-gold-bright)', textDecoration: 'none',
                            }}
                        >
                            {categoryName}
                        </Link>
                        <button
                            type="button"
                            onClick={handleShare}
                            style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                padding: '0.35rem 0.8rem', borderRadius: '8px', cursor: 'pointer',
                                background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                                color: '#fff', fontSize: '0.78rem', fontWeight: 700,
                            }}
                        >
                            {copied ? <><Check size={13} /> Link Copied</> : <><Share2 size={13} /> Share Article</>}
                        </button>
                    </div>

                    <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.85rem)', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: '1.25rem' }}>
                        {post.title}
                    </h1>

                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.86rem', color: '#cbd5e1' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                            <User size={14} style={{ color: 'var(--accent-gold-bright)' }} /> {post.author_name}{post.author_role ? ` · ${post.author_role}` : ''}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Clock size={14} style={{ color: 'var(--accent-gold-bright)' }} /> {post.read_time} min read
                        </span>
                        {post.published_at && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Calendar size={14} style={{ color: 'var(--accent-gold-bright)' }} /> {new Date(post.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            </span>
                        )}
                    </div>
                </div>
            </section>

            <section style={{ padding: '3.5rem 0 5rem', background: 'var(--bg-primary)' }}>
                <div className="container" style={{ maxWidth: '880px' }}>
                    {post.cover_image && (
                        <img src={post.cover_image} alt={post.title} style={{ width: '100%', maxHeight: '440px', objectFit: 'cover', borderRadius: '16px', marginBottom: '2.25rem', border: '1px solid var(--border-color)' }} />
                    )}

                    <article style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '2.5rem', fontSize: '1.04rem', color: 'var(--text-primary)' }}>
                        {post.excerpt && (
                            <p style={{ fontSize: '1.12rem', fontWeight: 600, color: 'var(--text-secondary)', lineHeight: 1.65, paddingBottom: '1.5rem', marginBottom: '1.75rem', borderBottom: '1px solid var(--border-color)' }}>
                                {post.excerpt}
                            </p>
                        )}

                        <RichArticleContent content={post.content} />

                        {tagList.length > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '1.5rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginRight: '0.25rem' }}>
                                    <Tag size={13} /> Topics:
                                </span>
                                {tagList.map(tag => (
                                    <Link
                                        key={tag}
                                        href={`/blog?search=${encodeURIComponent(tag)}`}
                                        style={{
                                            padding: '0.25rem 0.65rem', borderRadius: '999px',
                                            background: 'var(--bg-primary)', border: '1px solid var(--border-color)',
                                            color: 'var(--text-primary)', fontSize: '0.76rem', fontWeight: 600, textDecoration: 'none',
                                        }}
                                    >
                                        #{tag}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </article>

                    {relatedPosts.length > 0 && (
                        <div style={{ marginTop: '3.5rem' }}>
                            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--font-title-color, var(--text-primary))', marginBottom: '1.25rem' }}>
                                Related Articles
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
                                {relatedPosts.map(rel => (
                                    <Link key={rel.id} href={`/blog/${rel.slug}`} style={{
                                        background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px',
                                        overflow: 'hidden', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column',
                                    }}>
                                        {rel.cover_image ? (
                                            <img src={rel.cover_image} alt={rel.title} style={{ width: '100%', height: '135px', objectFit: 'cover', display: 'block' }} />
                                        ) : (
                                            <div style={{ height: '135px', background: 'var(--hero-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold-bright)' }}>
                                                <BookOpen size={24} />
                                            </div>
                                        )}
                                        <div style={{ padding: '1.15rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', marginBottom: '0.4rem' }}>
                                                <span style={{ color: 'var(--accent-gold)', fontWeight: 700, textTransform: 'uppercase' }}>{rel.category}</span>
                                                <span style={{ color: 'var(--text-secondary)' }}>{rel.read_time} min</span>
                                            </div>
                                            <div style={{ fontWeight: 800, color: 'var(--font-title-color, var(--text-primary))', fontSize: '0.96rem', lineHeight: 1.35, flex: 1 }}>
                                                {rel.title}
                                            </div>
                                            <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                Read <ArrowRight size={12} />
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
