import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { getSiteName, pageTitle, resolveBrandTokens } from '@/lib/branding';
import { Search, Calendar, MapPin, X, ArrowRight, Sparkles, Filter } from 'lucide-react';
import DOMPurify from 'dompurify';


export default function Events({ page, events, filters }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const [search, setSearch] = useState(filters?.search || '');

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get('/events', { search }, { preserveState: true, replace: true });
    };

    const handleSearchClear = () => {
        setSearch('');
        router.get('/events', {}, { preserveState: true, replace: true });
    };

    const eventsList = Array.isArray(events) ? events : (events?.data || []);
    const totalEvents = events?.total ?? eventsList.length;
    const allBlocks = Array.isArray(page?.blocks) ? page.blocks : [];
    const heroBlock = allBlocks.find(b => b.type === 'hero');
    const remainingBlocks = heroBlock ? allBlocks.filter(b => b.id !== heroBlock.id) : allBlocks;

    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title ? resolveBrandTokens(page.meta_title, settings) : pageTitle('Workshops & Demo Days', settings)}</title>
                <meta name="description" content={page?.meta_description || `Join live ${siteName} engineering workshops, Python labs, and cohort demo days.`} />
            </Head>

            {/* ── Hero Banner ── */}
            <div style={{
                position: 'relative',
                padding: '3rem 0 2.5rem',
                background: 'var(--hero-surface)',
                borderBottom: '1px solid var(--accent-soft-border)',
                overflow: 'hidden',
            }}>
                {/* Decorative Subtle Background Pattern */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: 'radial-gradient(color-mix(in srgb, var(--accent-gold) 12%, transparent) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                    opacity: 0.6,
                    pointerEvents: 'none',
                }} />

                {/* Glowing Luxury Ambient Orbs */}
                <div style={{
                    position: 'absolute', top: '-40%', right: '-5%',
                    width: '550px', height: '550px', borderRadius: '50%',
                    background: 'radial-gradient(circle, var(--accent-gold-subtle) 0%, transparent 75%)',
                    pointerEvents: 'none', filter: 'blur(30px)',
                }} />
                <div style={{
                    position: 'absolute', bottom: '-40%', left: '-5%',
                    width: '450px', height: '450px', borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(177,97,67,0.14) 0%, transparent 70%)',
                    pointerEvents: 'none', filter: 'blur(40px)',
                }} />

                <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem', position: 'relative', zIndex: 1 }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.3rem 0.85rem', borderRadius: '20px',
                        backgroundColor: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)',
                        color: 'var(--accent-gold-bright)', fontSize: '0.7rem', fontWeight: 700,
                        textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem',
                    }}>
                        <Sparkles size={12} style={{ color: 'var(--accent-gold-bright)' }} /> {heroBlock?.data?.badge || `${siteName} Workshops`}
                    </div>

                    <h1 style={{
                        fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800,
                        color: '#fcfbfa', lineHeight: 1.12, marginBottom: '0.5rem',
                        fontFamily: 'var(--font-title)', letterSpacing: '-0.01em'
                    }}>
                        {heroBlock?.data?.title || 'Live Workshops & Demo Days'}
                    </h1>
                    <p style={{
                        color: 'rgba(252,251,250,0.78)', fontSize: '0.95rem',
                        maxWidth: '560px', lineHeight: 1.6, marginBottom: '1.5rem',
                        fontWeight: 400
                    }}>
                        {heroBlock?.data?.subtitle || `Join hands-on coding sessions, data science labs, and cohort project showcases hosted by ${siteName} mentors.`}
                    </p>

                    {/* Search Form with Sleek Dark Glass UI */}
                    <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.65rem', maxWidth: '540px', alignItems: 'center' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-gold)', pointerEvents: 'none' }} />
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search events by title, venue, or location..."
                                style={{
                                    width: '100%', padding: '0.65rem 2.5rem 0.65rem 2.75rem',
                                    background: 'rgba(26,26,24,0.85)', backdropFilter: 'blur(12px)',
                                    border: '1px solid var(--accent-soft-border)',
                                    borderRadius: '8px', color: '#fff', fontSize: '0.88rem', outline: 'none',
                                    transition: 'all 0.2s ease', boxSizing: 'border-box',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                                }}
                                onFocus={e => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--focus-ring), 0 4px 20px rgba(0,0,0,0.4)'; }}
                                onBlur={e => { e.currentTarget.style.borderColor = 'var(--accent-soft-border)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.3)'; }}
                            />
                            {search && (
                                <button type="button" onClick={handleSearchClear} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', padding: '0.2rem' }}>
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{
                                padding: '0.65rem 1.45rem',
                                backgroundColor: 'var(--btn-primary-bg, var(--accent-gold))',
                                color: 'var(--btn-primary-text, #ffffff)',
                                borderRadius: '8px',
                                border: 'none',
                                fontWeight: 700,
                                fontSize: '0.84rem',
                                cursor: 'pointer',
                                letterSpacing: '0.04em',
                                whiteSpace: 'nowrap',
                                boxShadow: '0 4px 15px var(--focus-ring, var(--accent-soft-border))',
                                transition: 'all 0.2s ease',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--accent-gold-hover)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--btn-primary-bg, var(--accent-gold))'; e.currentTarget.style.transform = 'translateY(0)'; }}
                        >
                            Search
                        </button>
                    </form>
                </div>
            </div>

            {/* ── Events Grid ── */}
            <section style={{ padding: '2rem 0 4rem', backgroundColor: 'var(--bg-primary, #fcfbfa)' }}>
                <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem' }}>


                    {/* Results meta */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <p style={{ color: 'var(--text-secondary, #666)', fontSize: '0.88rem' }}>
                            {search
                                ? <span>Showing results for <strong style={{ color: 'var(--accent-gold)' }}>"{search}"</strong> — <strong>{totalEvents}</strong> event{totalEvents !== 1 ? 's' : ''} found</span>
                                : <span>Showing <strong>{eventsList.length}</strong> of <strong>{totalEvents}</strong> event{totalEvents !== 1 ? 's' : ''}</span>
                            }
                        </p>
                    </div>

                    {eventsList.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
                            <Calendar size={36} style={{ color: 'var(--accent-gold)', marginBottom: '0.85rem' }} />
                            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>No workshops found</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                                {search ? `No results for "${search}". Try a different search.` : 'Check back soon for upcoming workshops and demo days.'}
                            </p>
                            {search && (
                                <button onClick={handleSearchClear} style={{ padding: '0.65rem 1.5rem', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold)', borderRadius: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
                                    Clear Search
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: '1.75rem' }}>
                                {eventsList.map((event) => (
                                    <EventCard key={event.id} event={event} />
                                ))}
                            </div>

                            {/* Pagination Navigation Controls */}
                            {events?.links && events.links.length > 3 && (
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.45rem', marginTop: '3.5rem', flexWrap: 'wrap' }}>
                                    {events.links.map((link, i) => {
                                        if (!link.url) {
                                            return (
                                                <span
                                                    key={i}
                                                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }}
                                                    style={{
                                                        padding: '0.55rem 0.95rem',
                                                        fontSize: '0.85rem',
                                                        color: '#888',
                                                        borderRadius: '8px',
                                                        border: '1px solid var(--border-color, #e6e4df)',
                                                        opacity: 0.5,
                                                        cursor: 'not-allowed'
                                                    }}
                                                />
                                            );
                                        }
                                        return (
                                            <Link
                                                key={i}
                                                href={link.url}
                                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }}
                                                style={{
                                                    padding: '0.55rem 0.95rem',
                                                    fontSize: '0.85rem',
                                                    fontWeight: link.active ? 700 : 500,
                                                    borderRadius: '8px',
                                                    textDecoration: 'none',
                                                    transition: 'all 0.2s ease',
                                                    backgroundColor: link.active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card, #ffffff)',
                                                    color: link.active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                                    border: link.active ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                    boxShadow: link.active ? '0 4px 12px var(--accent-soft-border)' : '0 2px 5px rgba(0,0,0,0.02)'
                                                }}
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </>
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

function EventCard({ event }) {
    const [hovered, setHovered] = useState(false);
    const dateObj = event.event_date ? new Date(event.event_date) : null;

    return (
        <Link
            href={`/events/${event.slug}`}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                display: 'flex', flexDirection: 'column',
                background: 'var(--bg-card, #ffffff)', borderRadius: '14px',
                border: `1px solid ${hovered ? 'var(--accent-gold)' : 'var(--border-color)'}`,
                overflow: 'hidden', textDecoration: 'none', color: 'inherit',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: hovered ? 'translateY(-5px)' : 'translateY(0)',
                boxShadow: hovered ? '0 20px 45px -5px rgba(0,0,0,0.08), 0 0 0 1px var(--accent-soft-border)' : '0 10px 30px -5px rgba(0,0,0,0.04)',
            }}
        >
            {/* Image */}
            <div style={{ position: 'relative', paddingTop: '56.25%', overflow: 'hidden', backgroundColor: 'var(--bg-secondary, #f4f3ef)' }}>
                {event.image_path ? (
                    <img
                        src={event.image_path}
                        alt={event.title}
                        style={{
                            position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                            transform: hovered ? 'scale(1.06)' : 'scale(1)',
                            transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                    />
                ) : (
                    <div style={{
                        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'linear-gradient(135deg, var(--bg-secondary, #f4f3ef), var(--border-color, #e6e4df))',
                    }}>
                        <Sparkles size={32} color="var(--accent-gold)" />
                    </div>
                )}
                {/* Date badge */}
                {dateObj && (
                    <div style={{
                        position: 'absolute', top: '0.85rem', left: '0.85rem',
                        background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)',
                        border: '1px solid var(--accent-soft-border)', borderRadius: '8px',
                        padding: '0.4rem 0.65rem', textAlign: 'center', minWidth: '48px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--accent-gold)', lineHeight: 1 }}>{dateObj.getDate()}</div>
                        <div style={{ fontSize: '0.62rem', color: 'var(--text-secondary, #666)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {dateObj.toLocaleString('default', { month: 'short' })}
                        </div>
                    </div>
                )}
            </div>

            {/* Content */}
            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--text-primary, #1a1a18)', marginBottom: '0.6rem', fontFamily: 'var(--font-title)', lineHeight: 1.35, letterSpacing: '0.02em' }}>
                    {event.title}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.9rem' }}>
                    {event.location && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary, #555550)', fontSize: '0.82rem' }}>
                            <MapPin size={13} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.location}</span>
                        </div>
                    )}
                    {dateObj && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                            <Calendar size={13} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                            <span>{dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                    )}
                </div>

                {event.description && (
                    <p style={{ color: 'var(--text-secondary, #666)', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.25rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {event.description}
                    </p>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    <span style={{
                        fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                        color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '0.3rem',
                    }}>
                        View Details
                        <ArrowRight size={13} style={{ transform: hovered ? 'translateX(3px)' : 'translateX(0)', transition: 'transform 0.2s' }} />
                    </span>
                    {event.price && (
                        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', padding: '0.2rem 0.65rem', borderRadius: '6px' }}>
                            {event.price === '0' || event.price === 0 ? 'Free' : `$${event.price}`}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}

