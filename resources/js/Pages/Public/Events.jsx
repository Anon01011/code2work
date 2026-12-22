import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { getSiteName, pageTitle, resolveBrandTokens } from '@/lib/branding';
import {
    Search, Calendar, MapPin, X, ArrowRight, Sparkles, Clock, User, Star, Users
} from 'lucide-react';
import DOMPurify from 'dompurify';

const TYPE_OPTIONS = [
    { key: 'all', label: 'All Sessions' },
    { key: 'workshop', label: 'Live Workshops' },
    { key: 'demo_day', label: 'Demo Days' },
    { key: 'career_clinic', label: 'Career Clinics' },
    { key: 'webinar', label: 'Webinars' },
    { key: 'hackathon', label: 'Hackathons' },
];

    const MODE_OPTIONS = [
        { key: 'all', label: 'Any Format' },
        { key: 'hybrid', label: 'Hybrid' },
        { key: 'online', label: 'Online Live' },
        { key: 'in_person', label: 'In-Person' },
    ];

    const TYPE_BADGE_MAP = {
        workshop: 'Live Workshop',
        demo_day: 'Demo Day',
        career_clinic: 'Career Clinic',
        webinar: 'Webinar',
        hackathon: 'Hackathon',
    };

    const MODE_BADGE_MAP = {
        hybrid: 'Hybrid',
        online: 'Online',
        in_person: 'In-Person',
    };

    function formatPriceLabel(price, currency = 'INR') {
        const val = Number(price ?? 0);
        if (!val || val <= 0) return 'Free RSVP';
        return `${currency} ${val.toLocaleString()}`;
    }

    export default function Events({ page, events, featuredEvent = null, eventStats = {}, filters = {} }) {
        const { settings } = usePage().props;
        const siteName = getSiteName(settings);
        const currency = settings?.payment_currency || 'INR';

        const [search, setSearch] = useState(filters?.search || '');
        const [eventType, setEventType] = useState(filters?.event_type || 'all');
        const [mode, setMode] = useState(filters?.mode || 'all');
        const [timeframe, setTimeframe] = useState(filters?.timeframe || 'all');

            const applyFilters = (overrides = {}) => {
                router.get('/events', {
                    search: (overrides.search ?? search).trim(),
                    event_type: overrides.event_type ?? eventType,
                    mode: overrides.mode ?? mode,
                    timeframe: overrides.timeframe ?? timeframe,
                }, { preserveState: true, replace: true });
            };

            const handleSearchClear = () => {
                setSearch('');
                setEventType('all');
                setMode('all');
                setTimeframe('all');
                router.get('/events', {}, { preserveState: true, replace: true });
            };

            const eventsList = Array.isArray(events) ? events : (events?.data || []);
            const totalEvents = events?.total ?? eventsList.length;
            const allBlocks = Array.isArray(page?.blocks) ? page.blocks : [];
            const heroBlock = allBlocks.find(b => b.type === 'hero');
            const remainingBlocks = heroBlock ? allBlocks.filter(b => b.id !== heroBlock.id) : allBlocks;
            const heroBgImage = heroBlock?.data?.styles?.bg_image || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&q=80';

            return (
                <PublicLayout page={page}>
                    <Head>
                        <title>{page?.meta_title ? resolveBrandTokens(page.meta_title, settings) : pageTitle('Workshops & Demo Days', settings)}</title>
                        <meta name="description" content={page?.meta_description || `Join live ${siteName} engineering workshops, Python labs, and cohort demo days.`} />
                    </Head>

                    {/* ── White Frosted Hero Banner ── */}
                    <div style={{
                        position: 'relative',
                        padding: '3.25rem 0 2.75rem',
                        background: '#ffffff',
                        borderBottom: '1px solid var(--border-color, #e2e8f0)',
                        overflow: 'hidden',
                    }}>
                        <div style={{
                            position: 'absolute', inset: 0,
                            backgroundImage: `url(${heroBgImage})`,
                            backgroundSize: 'cover', backgroundPosition: 'center',
                            opacity: 0.2, pointerEvents: 'none',
                        }} />
                        <div style={{
                            position: 'absolute', inset: 0,
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.88) 100%)',
                            pointerEvents: 'none',
                        }} />

                            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 clamp(1rem, 3vw, 2rem)', position: 'relative', zIndex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem' }}>
                                    <div style={{ maxWidth: '680px' }}>
                                        <div style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                            padding: '0.32rem 0.9rem', borderRadius: '20px',
                                            backgroundColor: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)',
                                            color: 'var(--accent-gold)', fontSize: '0.7rem', fontWeight: 800,
                                            textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.8rem',
                                        }}>
                                            <Sparkles size={12} /> {heroBlock?.data?.badge || `${siteName} LIVE WORKSHOPS`}
                                        </div>

                                        <h1 style={{
                                            fontSize: 'clamp(2rem, 4vw, 2.9rem)', fontWeight: 800,
                                            color: '#0f172a', lineHeight: 1.12, margin: '0 0 0.65rem',
                                            fontFamily: 'var(--font-title)', letterSpacing: '-0.02em',
                                        }}>
                                            {heroBlock?.data?.title || 'Live Workshops & Demo Days'}
                                        </h1>
                                        <p style={{
                                            color: '#475569', fontSize: '1rem',
                                            maxWidth: '580px', lineHeight: 1.6, margin: '0 0 1.4rem',
                                        }}>
                                            {heroBlock?.data?.subtitle || `Join hands-on coding sessions, data science labs, and cohort project showcases hosted by ${siteName} mentors.`}
                                        </p>

                            <form onSubmit={(e) => { e.preventDefault(); applyFilters(); }} style={{ display: 'flex', gap: '0.6rem', maxWidth: '540px', alignItems: 'center', flexWrap: 'wrap' }}>
                                <div style={{ flex: '1 1 240px', position: 'relative' }}>
                                    <Search size={16} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-gold)', pointerEvents: 'none' }} />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        placeholder="Search workshops, speakers, or topics..."
                                        style={{
                                            width: '100%', padding: '0.68rem 2.4rem 0.68rem 2.65rem',
                                            background: '#ffffff', border: '1px solid var(--border-color, #cbd5e1)',
                                            borderRadius: '10px', color: '#0f172a', fontSize: '0.88rem', outline: 'none',
                                            boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(15, 23, 42, 0.05)',
                                        }}
                                    />
                                    {search && (
                                        <button type="button" onClick={() => { setSearch(''); applyFilters({ search: '' }); }} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.2rem' }}>
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    style={{
                                        padding: '0.68rem 1.4rem',
                                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                                        color: 'var(--btn-primary-text, #ffffff)',
                                        borderRadius: '10px', border: 'none', fontWeight: 700,
                                        fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap',
                                    }}
                                >
                                    Search Sessions
                                </button>
                            </form>
                        </div>

                        {/* Quick Live Metrics Pill Box */}
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                            {[
                                { label: 'Live Sessions', value: eventStats.total ?? totalEvents },
                                { label: 'Upcoming', value: eventStats.upcoming ?? 0 },
                                { label: 'Free RSVPs', value: eventStats.freeCount ?? 0 },
                            ].map((stat) => (
                                <div key={stat.label} style={{
                                    padding: '0.85rem 1.15rem', borderRadius: '12px',
                                    background: 'rgba(255,255,255,0.9)', border: '1px solid var(--border-color, #e2e8f0)',
                                    boxShadow: '0 4px 16px rgba(15,23,42,0.05)', minWidth: '105px',
                                }}>
                                    <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--accent-gold)' }}>{stat.value}</div>
                                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                                    </div>
                                </div>

                                {/* ── Events Listing Section ── */}
                                <section style={{ padding: '2.25rem 0 4rem', backgroundColor: 'var(--bg-primary, #fcfbfa)' }}>
                                    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 clamp(1rem, 3vw, 2rem)' }}>

                                        {/* Featured Spotlight Card */}
                                        {featuredEvent && (
                                            <Link
                                                href={`/events/${featuredEvent.slug}`}
                                                style={{
                                                    display: 'grid',
                                                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
                                                    gap: '0',
                                                    background: 'var(--bg-card, #ffffff)',
                                                    borderRadius: '18px',
                                                    border: '1px solid var(--accent-soft-border)',
                                                    overflow: 'hidden',
                                                    textDecoration: 'none',
                                                    color: 'inherit',
                                                    boxShadow: '0 18px 42px -12px rgba(15,23,42,0.1)',
                                                    marginBottom: '2.25rem',
                                                }}
                                            >
                        <div style={{ position: 'relative', minHeight: '260px', background: '#0f172a' }}>
                            {featuredEvent.image_path ? (
                                <img src={featuredEvent.image_path} alt={featuredEvent.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Sparkles size={40} color="var(--accent-gold)" />
                                </div>
                            )}
                            <span style={{
                                position: 'absolute', top: '1rem', left: '1rem',
                                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                padding: '0.35rem 0.85rem', borderRadius: '999px',
                                background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em',
                            }}>
                                <Star size={11} /> Featured Upcoming Session
                            </span>
                        </div>

                                <div style={{ padding: 'clamp(1.35rem, 3vw, 2.2rem)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.75rem' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)' }}>
                                            {TYPE_BADGE_MAP[featuredEvent.event_type] || 'Live Workshop'}
                                        </span>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                            {MODE_BADGE_MAP[featuredEvent.mode] || 'Hybrid'}
                                        </span>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'rgba(16,185,129,0.12)', color: '#059669' }}>
                                            {formatPriceLabel(featuredEvent.price, currency)}
                                        </span>
                                    </div>

                                    <h2 style={{ fontSize: 'clamp(1.35rem, 2.6vw, 1.85rem)', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1.22 }}>
                                        {featuredEvent.title}
                                    </h2>

                                        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {featuredEvent.description}
                                        </p>

                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Calendar size={14} color="var(--accent-gold)" />
                                                {new Date(featuredEvent.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                            {featuredEvent.event_time && (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                    <Clock size={14} color="var(--accent-gold)" /> {featuredEvent.event_time}
                                                </span>
                                            )}
                                            {featuredEvent.speaker_name && (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                    <User size={14} color="var(--accent-gold)" /> {featuredEvent.speaker_name}
                                                </span>
                                            )}
                                        </div>

                                        <div style={{ marginTop: '0.4rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                                padding: '0.62rem 1.2rem', borderRadius: '9px',
                                                background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                                fontWeight: 700, fontSize: '0.84rem',
                                            }}>
                                                Reserve Free Pass &amp; Details <ArrowRight size={14} />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                    )}

                                {/* Filter Pills + Results Meta */}
                                <div style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1.75rem',
                                    padding: '0.9rem 1.1rem', borderRadius: '14px',
                                    background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
                                }}>
                                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                        {TYPE_OPTIONS.map((opt) => {
                                            const active = eventType === opt.key;
                                            return (
                                                <button
                                                    key={opt.key}
                                                    type="button"
                                                    onClick={() => { setEventType(opt.key); applyFilters({ event_type: opt.key }); }}
                                                    style={{
                                                        padding: '0.42rem 0.85rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                                                        border: active ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                        background: active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-secondary)',
                                                        color: active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-secondary)',
                                                    }}
                                                >
                                                    {opt.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                        <select
                                            className="form-control"
                                            value={mode}
                                            onChange={(e) => { setMode(e.target.value); applyFilters({ mode: e.target.value }); }}
                                            style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', width: 'auto' }}
                                        >
                                            {MODE_OPTIONS.map((m) => (
                                                <option key={m.key} value={m.key}>{m.label}</option>
                                            ))}
                                        </select>
                                        <select
                                            className="form-control"
                                            value={timeframe}
                                            onChange={(e) => { setTimeframe(e.target.value); applyFilters({ timeframe: e.target.value }); }}
                                            style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', width: 'auto' }}
                                        >
                                            <option value="all">Upcoming &amp; Past</option>
                                            <option value="upcoming">Upcoming Only</option>
                                            <option value="past">Past Sessions</option>
                                        </select>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600 }}>
                                            {totalEvents} session{totalEvents !== 1 ? 's' : ''}
                                        </span>
                                    </div>
                                </div>

                                {eventsList.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '4.5rem 2rem', background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                                            <Calendar size={36} style={{ color: 'var(--accent-gold)', marginBottom: '0.85rem' }} />
                                            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>No matching workshops found</h3>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                                                Try resetting your category, format, or keyword filters to view all upcoming live sessions.
                                            </p>
                                            <button onClick={handleSearchClear} style={{ padding: '0.65rem 1.5rem', background: 'var(--btn-primary-bg, var(--accent-gold))', border: 'none', color: 'var(--btn-primary-text, #ffffff)', borderRadius: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 700 }}>
                                                Show All Workshops
                                            </button>
                                        </div>
                                        ) : (
                                        <>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: '1.75rem' }}>
                                                {eventsList.map((event) => (
                                    <EventCard key={event.id} event={event} currency={currency} />
                                                ))}
                                            </div>

                                            {events?.links && events.links.length > 3 && (
                                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.45rem', marginTop: '3.5rem', flexWrap: 'wrap' }}>
                                                    {events.links.map((link, i) => {
                                                        if (!link.url) {
                                                            return (
                                                                <span
                                                                    key={i}
                                                                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(link.label) }}
                                                                    style={{
                                                        padding: '0.55rem 0.95rem', fontSize: '0.85rem', color: '#888',
                                                                        borderRadius: '8px', border: '1px solid var(--border-color, #e6e4df)',
                                                                        opacity: 0.5, cursor: 'not-allowed',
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
                                                                    padding: '0.55rem 0.95rem', fontSize: '0.85rem',
                                                                    fontWeight: link.active ? 700 : 500, borderRadius: '8px', textDecoration: 'none',
                                                                    backgroundColor: link.active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card, #ffffff)',
                                                                    color: link.active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                                                    border: link.active ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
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

                        {remainingBlocks.length > 0 && (
                            <BlockRenderer blocks={remainingBlocks} isPublic={true} />
                        )}
                </PublicLayout>
            );
        }

            function EventCard({ event, currency }) {
                const [hovered, setHovered] = useState(false);
                const dateObj = event.event_date ? new Date(event.event_date) : null;

                return (
                    <Link
                        href={`/events/${event.slug}`}
                        onMouseEnter={() => setHovered(true)}
                        onMouseLeave={() => setHovered(false)}
                        style={{
                            display: 'flex', flexDirection: 'column',
                            background: 'var(--bg-card, #ffffff)', borderRadius: '16px',
                            border: `1px solid ${hovered ? 'var(--accent-gold)' : 'var(--border-color)'}`,
                            overflow: 'hidden', textDecoration: 'none', color: 'inherit',
                            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                            transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
                            boxShadow: hovered ? '0 20px 42px -8px rgba(0,0,0,0.09)' : '0 8px 24px -6px rgba(0,0,0,0.04)',
                        }}
                    >
                        <div style={{ position: 'relative', paddingTop: '56.25%', overflow: 'hidden', backgroundColor: 'var(--bg-secondary, #f4f3ef)' }}>
                            {event.image_path ? (
                                <img
                                    src={event.image_path}
                                    alt={event.title}
                                    style={{
                                        position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                                        transform: hovered ? 'scale(1.05)' : 'scale(1)',
                                        transition: 'transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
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

                            {dateObj && (
                                <div style={{
                                    position: 'absolute', top: '0.85rem', left: '0.85rem',
                        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)',
                                    border: '1px solid var(--accent-soft-border)', borderRadius: '9px',
                                    padding: '0.38rem 0.65rem', textAlign: 'center', minWidth: '48px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                }}>
                                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--accent-gold)', lineHeight: 1 }}>{dateObj.getDate()}</div>
                                        <div style={{ fontSize: '0.62rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase' }}>
                                            {dateObj.toLocaleString('default', { month: 'short' })}
                                        </div>
                                    </div>
                )}

                                    <span style={{
                                        position: 'absolute', top: '0.85rem', right: '0.85rem',
                                        padding: '0.24rem 0.62rem', borderRadius: '999px',
                                        background: 'rgba(15,23,42,0.82)', color: '#ffffff',
                                        fontSize: '0.68rem', fontWeight: 700, backdropFilter: 'blur(6px)',
                                    }}>
                                        {MODE_BADGE_MAP[event.mode] || 'Hybrid'}
                                    </span>
                                </div>

                                    <div style={{ padding: '1.35rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-gold)' }}>
                                                {TYPE_BADGE_MAP[event.event_type] || 'Live Workshop'}
                                            </span>
                                            {event.capacity && (
                                                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.22rem' }}>
                                                    • <Users size={11} /> {event.capacity} Seats
                                                </span>
                                            )}
                                        </div>

                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary, #1a1a18)', margin: '0 0 0.6rem', fontFamily: 'var(--font-title)', lineHeight: 1.32 }}>
                                            {event.title}
                                        </h3>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '0.85rem' }}>
                                                {event.speaker_name && (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)', fontSize: '0.8rem', fontWeight: 600 }}>
                                                        <User size={13} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                                                        <span>{event.speaker_name}{event.speaker_role ? ` • ${event.speaker_role}` : ''}</span>
                                                    </div>
                                                )}
                                                {event.location && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                                            <MapPin size={13} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                                                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.location}</span>
                                                        </div>
                    )}
                                                        {dateObj && (
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                                                    <Calendar size={13} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                                                                    <span>
                                                                        {dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                                                                        {event.event_time ? ` • ${event.event_time}` : ''}
                                                                    </span>
                                                                </div>
                    )}
                                                            </div>

                {event.description && (
                                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.6, margin: '0 0 1.15rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                                    {event.description}
                                                                </p>
                )}

                                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '0.9rem', borderTop: '1px solid var(--border-color)' }}>
                                                                        <span style={{
                                                                            fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase',
                                                                            color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', gap: '0.3rem',
                                                                        }}>
                                                                            {event.registration_enabled === false ? 'View Details' : 'Reserve Seat'}
                                                                            <ArrowRight size={13} style={{ transform: hovered ? 'translateX(3px)' : 'translateX(0)', transition: 'transform 0.2s' }} />
                                                                        </span>
                                                                        <span style={{
                                                                            fontSize: '0.8rem', fontWeight: 800,
                                                                            color: Number(event.price ?? 0) <= 0 ? '#059669' : 'var(--text-primary)',
                                                                            background: Number(event.price ?? 0) <= 0 ? 'rgba(16,185,129,0.12)' : 'var(--accent-gold-subtle)',
                                                                            padding: '0.2rem 0.62rem', borderRadius: '6px',
                                                                        }}>
                                                                            {formatPriceLabel(event.price, currency)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </Link>
                                                        );
}
