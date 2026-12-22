import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import { safeHttpUrl, safeVideoEmbedUrl } from '@/utils/safeUrl';
import {
    Calendar, MapPin, Clock, ArrowLeft, Ticket, ShieldCheck,
    Sparkles, Share2, CheckCircle2, Users, Star, ArrowRight,
    Code2, Laptop, Zap, User
} from 'lucide-react';

const TYPE_LABELS = {
    workshop: 'Live Coding Workshop',
    demo_day: 'Cohort Demo Day',
    career_clinic: 'Career & Resume Clinic',
    webinar: 'Tech Talk / Webinar',
    hackathon: 'Hackathon / Sprint',
};

const MODE_LABELS = {
    hybrid: 'Hybrid (Campus + Livestream)',
    online: 'Online Live Session',
    in_person: 'In-Person Campus',
};

export default function EventDetail({ event, rsvpCount = 0, relatedEvents = [] }) {
    const { settings, auth } = usePage().props;
    const siteName = getSiteName(settings);
    const currency = settings?.payment_currency || 'INR';
    const [bookingSuccess, setBookingSuccess] = useState(false);
    const [shareToast, setShareToast] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        name: auth?.user?.name || '',
        email: auth?.user?.email || '',
        phone: auth?.user?.phone || '',
        tickets: 1,
        notes: '',
    });

    const handleBooking = (e) => {
        e.preventDefault();
        post(`/events/${event.slug}/register`, {
            preserveScroll: true,
            onSuccess: () => setBookingSuccess(true),
        });
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({ title: event.title, url: window.location.href });
        } else {
            navigator.clipboard.writeText(window.location.href).then(() => {
                setShareToast(true);
                setTimeout(() => setShareToast(false), 2500);
            });
        }
    };

    const dateObj = event.event_date ? new Date(event.event_date) : null;
    const formattedDate = dateObj ? dateObj.toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    }) : null;
    const formattedTime = dateObj ? dateObj.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit'
    }) : null;
    const defaultHeroBg = 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1600&q=80';
    const heroBgImage = event.image_path || event.image || event.cover_image || defaultHeroBg;

    return (
        <PublicLayout>
            <Head>
                <title>{event.meta_title || pageTitle(event.title, settings)}</title>
                <meta name="description" content={event.meta_description || event.description || ''} />
                <meta name="keywords" content={event.meta_keywords || ''} />
                <meta property="og:title" content={event.title} />
                <meta property="og:image" content={event.image_path || ''} />
            </Head>

            {/* ── Hero Section ── */}
            <div style={{
                position: 'relative',
                minHeight: '65vh',
                display: 'flex', alignItems: 'flex-end',
                overflow: 'hidden',
                backgroundColor: '#0c0a07',
            }}>
                {/* Background Image with parallax feel */}
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 0,
                    backgroundImage: `url(${heroBgImage})`,
                    backgroundSize: 'cover', backgroundPosition: 'center 30%',
                    transform: 'scale(1.03)',
                    filter: 'brightness(0.9)',
                }} />
                
                {/* Dark Gradient Overlay for crystal clear high contrast text */}
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 1,
                    background: 'linear-gradient(to top, #0c0a07 0%, rgba(12,10,7,0.85) 50%, rgba(12,10,7,0.45) 100%)',
                }} />
                <div style={{
                    position: 'absolute', top: 0, right: 0, width: '60%', height: '100%', zIndex: 1,
                    background: 'radial-gradient(ellipse at 85% 20%, var(--accent-gold-subtle) 0%, transparent 65%)',
                    pointerEvents: 'none',
                }} />

                <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: '1280px', margin: '0 auto', padding: '6rem 2rem 3.5rem' }}>
                    {/* Breadcrumb & Badge Header Row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                        <Link href="/events" style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.48rem',
                            color: '#ffffff', textDecoration: 'none',
                            fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            transition: 'all 0.2s', textShadow: '0 2px 10px rgba(0,0,0,0.9)',
                            background: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(8px)',
                            padding: '0.4rem 0.85rem', borderRadius: '30px', border: '1px solid var(--accent-soft-border)',
                        }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-gold)'}
                            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--accent-soft-border)'}
                        >
                            <ArrowLeft size={15} style={{ color: 'var(--accent-gold-bright)' }} /> Back to Workshops
                        </Link>

                        {/* Event badge */}
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.9rem', borderRadius: '30px', backgroundColor: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold-bright)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', backdropFilter: 'blur(6px)' }}>
                            <Sparkles size={12} style={{ color: 'var(--accent-gold-bright)' }} /> {TYPE_LABELS[event.event_type] || `${siteName} Live Session`}
                        </div>
                        <span style={{ padding: '0.38rem 0.85rem', borderRadius: '30px', background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(255,255,255,0.2)', color: '#e2e8f0', fontSize: '0.74rem', fontWeight: 700 }}>
                            {MODE_LABELS[event.mode] || 'Hybrid'}
                        </span>
                    </div>

                    <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', fontWeight: 700, color: '#ffffff', lineHeight: 1.15, marginBottom: '1.5rem', fontFamily: 'var(--font-title)', letterSpacing: '0.02em', textShadow: '0 4px 30px rgba(0,0,0,0.85)', maxWidth: '880px' }}>
                        {event.title}
                    </h1>

                    {/* Meta row */}
                    <div style={{ display: 'flex', gap: '1.45rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                        {formattedDate && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f3ece2', fontSize: '0.9rem', fontWeight: 500, textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
                                <Calendar size={16} color="var(--accent-gold-bright)" />
                                {formattedDate}
                            </div>
                        )}
                        {event.event_time && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f3ece2', fontSize: '0.9rem', fontWeight: 500, textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
                                <Clock size={16} color="var(--accent-gold-bright)" />
                                {event.event_time}
                            </div>
                        )}
                        {event.location && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f3ece2', fontSize: '0.9rem', fontWeight: 500, textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
                                <MapPin size={16} color="var(--accent-gold-bright)" />
                                {event.location}
                            </div>
                        )}
                        {event.speaker_name && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f3ece2', fontSize: '0.9rem', fontWeight: 600, textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
                                <User size={16} color="var(--accent-gold-bright)" />
                                {event.speaker_name}{event.speaker_role ? ` (${event.speaker_role})` : ''}
                            </div>
                        )}
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <a href="#booking" style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.75rem 1.75rem',
                            background: 'var(--btn-primary-bg, var(--accent-gold))',
                            color: 'var(--btn-primary-text, #ffffff)', borderRadius: '10px', textDecoration: 'none',
                            fontWeight: 700, fontSize: '0.88rem', letterSpacing: '0.06em', textTransform: 'uppercase',
                            boxShadow: '0 4px 16px var(--accent-soft-border)',
                            transition: 'all 0.2s',
                        }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px var(--accent-soft-border)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px var(--accent-soft-border)'; }}
                        >
                            <Ticket size={15} /> Reserve My Pass
                        </a>
                        <button onClick={handleShare} style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.75rem 1.25rem',
                            background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(255,255,255,0.2)', color: '#fff',
                            borderRadius: '10px', cursor: 'pointer',
                            fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
                        }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                        >
                            <Share2 size={14} /> Share
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Content + Sidebar ── */}
            <section style={{ backgroundColor: 'var(--bg-primary, #fcfbfa)', padding: '4rem 0 6rem', position: 'relative' }}>
                <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 clamp(1rem, 3vw, 2rem)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 'clamp(1.5rem, 3vw, 3rem)', alignItems: 'start' }}>

                    {/* ── Main Content ── */}
                    <div>
                        {/* About section */}
                        <div style={{ marginBottom: '3rem' }}>
                            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary, #1a1a18)', marginBottom: '1.5rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Zap size={20} style={{ color: 'var(--accent-gold)' }} /> About This Workshop
                            </h2>
                            <div style={{
                                color: 'var(--text-secondary, #475569)', fontSize: '1.05rem', lineHeight: 1.85,
                                whiteSpace: 'pre-line',
                                borderLeft: '3px solid var(--accent-gold)',
                                paddingLeft: '1.5rem',
                            }}>
                                {event.description || `Join us for a live hands-on engineering session hosted by ${siteName} mentors.`}
                            </div>
                        </div>

                        {/* Highlights */}
                        <div style={{ marginBottom: '3rem' }}>
                            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Star size={18} color="var(--accent-gold)" /> Workshop Highlights
                            </h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                {[
                                    { icon: <Code2 size={20} color="var(--accent-gold)" />, label: 'Live Code Walkthrough', desc: 'Follow architecture decisions step by step' },
                                    { icon: <Users size={20} color="var(--accent-gold)" />, label: event.capacity ? `${event.capacity} Seat Capacity` : 'Interactive Q&A', desc: `${rsvpCount} seat RSVP${rsvpCount === 1 ? '' : 's'} registered so far` },
                                    { icon: <Laptop size={20} color="var(--accent-gold)" />, label: MODE_LABELS[event.mode] || 'Hybrid Access', desc: event.location || 'Online & Campus Studio' },
                                    { icon: <Sparkles size={20} color="var(--accent-gold)" />, label: 'Starter Code & Slides', desc: 'Shared with registered attendees after session' },
                                ].map(({ icon, label, desc }) => (
                                    <div key={label} style={{
                                        padding: '1.25rem',
                                        background: 'var(--bg-card)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '12px',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                                        transition: 'all 0.25s',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; }}
                                    >
                                        <div style={{ marginBottom: '0.65rem' }}>{icon}</div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary, #1a1a18)', marginBottom: '0.25rem' }}>{label}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #666)' }}>{desc}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Dynamic Session Metadata / Custom Fields */}
                        {Array.isArray(event.custom_fields) && event.custom_fields.length > 0 && (
                            <div style={{ marginBottom: '3rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-title)' }}>
                                    Session Details &amp; Prerequisites
                                </h2>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
                                    {event.custom_fields.map((cf, idx) => (
                                        <div key={idx} style={{ padding: '0.9rem 1.05rem', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                                            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-gold)', marginBottom: '0.2rem' }}>{cf.label}</div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{cf.value}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Event Photo & Media Gallery Showcase */}
                        {(event.gallery && event.gallery.length > 0) ? (
                            <div style={{ marginBottom: '3rem' }}>
                                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Sparkles size={18} color="var(--accent-gold)" /> Production Photo Gallery ({event.gallery.length})
                                </h2>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                                    {event.gallery.map((mediaUrl, gIdx) => {
                                        const safeMedia = safeHttpUrl(mediaUrl);
                                        if (!safeMedia) return null;
                                        const embedVideoUrl = safeVideoEmbedUrl(safeMedia);
                                        const isDirectVideo = /\.(mp4|webm)(\?.*)?$/i.test(safeMedia);
                                        return (
                                            <div key={gIdx} className="hover-float" style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-color, #e6e4df)', boxShadow: '0 8px 25px rgba(0,0,0,0.06)', height: '220px', background: '#000', position: 'relative' }}>
                                                {isDirectVideo ? (
                                                    <video src={safeMedia} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : embedVideoUrl ? (
                                                    <iframe src={embedVideoUrl} title={`Media ${gIdx}`} allowFullScreen style={{ width: '100%', height: '100%', border: 'none' }} />
                                                ) : (
                                                    <img src={safeMedia} alt={`${event.title} media ${gIdx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }} onClick={() => window.open(safeMedia, '_blank', 'noopener,noreferrer')} />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : event.image_path ? (
                            <div style={{ marginBottom: '3rem' }}>
                                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary, #1a1a18)', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>
                                    Production Gallery
                                </h2>
                                <div style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-color, #e6e4df)', boxShadow: '0 12px 35px rgba(0,0,0,0.06)' }}>
                                    <img src={event.image_path} alt={event.title} style={{ width: '100%', height: 'auto', display: 'block' }} />
                                </div>
                            </div>
                        ) : null}

                        {/* Related events link */}
                        <Link href="/events" style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                            color: 'var(--accent-gold)', textDecoration: 'none',
                            fontSize: '0.88rem', fontWeight: 700,
                            padding: '0.65rem 1.25rem',
                            border: '1px solid var(--accent-soft-border)',
                            borderRadius: '8px', transition: 'all 0.2s',
                            background: 'var(--bg-card)',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                        }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-gold-subtle)'; e.currentTarget.style.borderColor = 'var(--accent-gold)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.borderColor = 'var(--accent-soft-border)'; }}
                        >
                            <ArrowLeft size={14} /> Browse All Workshops
                        </Link>
                    </div>

                    {/* ── Booking Sidebar ── */}
                    <aside id="booking" style={{ position: 'sticky', top: '6rem' }}>
                        <div style={{
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '16px',
                            padding: '2rem',
                            boxShadow: '0 15px 40px -5px rgba(0,0,0,0.06), 0 0 0 1px var(--accent-soft-border)',
                        }}>
                            {/* Sidebar Header */}
                            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                                    <Ticket size={20} color="var(--accent-gold)" />
                                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-title)', margin: 0 }}>
                                        Reserve Access Pass
                                    </h3>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
                                    <span style={{ fontSize: '1.75rem', fontWeight: 800, color: Number(event.price ?? 0) <= 0 ? '#059669' : 'var(--accent-gold)', fontFamily: 'var(--font-title)' }}>
                                        {Number(event.price ?? 0) <= 0 ? 'Free' : `${currency} ${Number(event.price).toLocaleString()}`}
                                    </span>
                                    {Number(event.price ?? 0) > 0 && (
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #666)' }}>/ per pass</span>
                                    )}
                                </div>
                            </div>

                            {event.registration_enabled === false ? (
                                <div style={{ padding: '1.25rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                    <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>RSVP Registration Closed</strong>
                                    Seat reservations for this session are no longer open. Browse other upcoming workshops or contact Admissions.
                                    <div style={{ marginTop: '0.9rem' }}>
                                        <Link href="/events" className="btn btn-primary btn-small">View Upcoming Workshops</Link>
                                    </div>
                                </div>
                            ) : bookingSuccess ? (
                                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                                    <div style={{
                                        width: '56px', height: '56px', borderRadius: '50%',
                                        background: 'var(--accent-gold-subtle, rgba(46,125,50,0.12))', border: '1px solid var(--border-color, rgba(46,125,50,0.3))',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        margin: '0 auto 1rem',
                                    }}>
                                        <CheckCircle2 size={28} color="var(--success, #2e7d32)" />
                                    </div>
                                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary, #1a1a18)', marginBottom: '0.5rem' }}>
                                        Reservation Confirmed!
                                    </h4>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary, #666)', lineHeight: 1.6 }}>
                                        Access credentials will be sent to <strong style={{ color: 'var(--text-primary, #1a1a18)' }}>{data.email}</strong>. We look forward to seeing you!
                                    </p>
                                    <button onClick={() => setBookingSuccess(false)} style={{
                                        marginTop: '1.25rem', padding: '0.6rem 1.5rem',
                                        background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)',
                                        color: 'var(--accent-gold)', borderRadius: '8px', cursor: 'pointer',
                                        fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.2s',
                                    }}>
                                        Make Another Booking
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleBooking} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {[
                                        { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
                                        { key: 'email', label: 'Email Address', type: 'email', placeholder: 'name@example.com' },
                                        { key: 'phone', label: 'Phone (Optional)', type: 'tel', placeholder: '+1 (555) 000-0000' },
                                    ].map(({ key, label, type, placeholder }) => (
                                        <div key={key}>
                                            <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary, #555550)', marginBottom: '0.4rem', fontWeight: 600 }}>
                                                {label}
                                            </label>
                                            <input
                                                type={type}
                                                required={key !== 'phone'}
                                                value={data[key]}
                                                onChange={e => setData(key, e.target.value)}
                                                placeholder={placeholder}
                                                style={{
                                                    width: '100%', padding: '0.65rem 0.85rem', boxSizing: 'border-box',
                                                    background: '#fcfbfa',
                                                    border: '1px solid #e6e4df',
                                                    color: '#1a1a18', borderRadius: '8px', fontSize: '0.88rem', outline: 'none',
                                                    transition: 'border-color 0.2s, box-shadow 0.2s',
                                                }}
                                                onFocus={e => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-gold-subtle)'; }}
                                                onBlur={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none'; }}
                                            />
                                        </div>
                                    ))}

                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary, #555550)', marginBottom: '0.4rem', fontWeight: 600 }}>
                                            Pass Quantity
                                        </label>
                                        <select
                                            value={data.tickets}
                                            onChange={e => setData('tickets', parseInt(e.target.value))}
                                            style={{
                                                width: '100%', padding: '0.65rem 0.85rem',
                                                background: 'var(--bg-secondary, #fcfbfa)',
                                                border: '1px solid var(--border-color, #e6e4df)',
                                                color: 'var(--text-primary, #1a1a18)', borderRadius: '8px', fontSize: '0.88rem',
                                                outline: 'none', cursor: 'pointer',
                                            }}
                                        >
                                            {[1, 2, 3, 4, 5, 10].map(n => (
                                                <option key={n} value={n} style={{ background: 'var(--bg-card, #ffffff)' }}>

                                                    {n} Seat{n > 1 ? 's' : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary, #555550)', marginBottom: '0.4rem', fontWeight: 600 }}>
                                            Topics / Questions (Optional)
                                        </label>
                                        <textarea
                                            value={data.notes}
                                            onChange={e => setData('notes', e.target.value)}
                                            placeholder="Questions you would like the mentor to cover, or accessibility notes..."
                                            rows={3}
                                            style={{
                                                width: '100%', padding: '0.65rem 0.85rem', boxSizing: 'border-box',
                                                background: 'var(--bg-secondary, #fcfbfa)',
                                                border: '1px solid var(--border-color, #e6e4df)',
                                                color: 'var(--text-primary, #1a1a18)', borderRadius: '8px', fontSize: '0.85rem',
                                                outline: 'none', resize: 'vertical', fontFamily: 'inherit',
                                                transition: 'border-color 0.2s',
                                            }}
                                            onFocus={e => e.currentTarget.style.borderColor = 'var(--accent-gold)'}
                                            onBlur={e => e.currentTarget.style.borderColor = 'var(--border-color, #e6e4df)'}
                                        />
                                    </div>

                                    <button type="submit" disabled={processing} style={{
                                        padding: '0.85rem',
                                        background: 'var(--btn-primary-bg, var(--brand-gradient))',
                                        color: 'var(--btn-primary-text, #ffffff)', borderRadius: '10px', border: 'none',
                                        fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
                                        letterSpacing: '0.06em', textTransform: 'uppercase',
                                        transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                        boxShadow: '0 4px 12px var(--accent-soft-border)',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 18px var(--accent-soft-border)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px var(--accent-soft-border)'; }}
                                    >
                                        <Ticket size={15} /> {processing ? 'Confirming...' : 'Confirm Workshop Seat'}
                                    </button>
                                    {Object.values(errors || {}).filter(Boolean).length > 0 && (
                                        <div style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.28)', color: '#dc2626', fontSize: '0.78rem' }}>
                                            {Object.values(errors).filter(Boolean)[0]}
                                        </div>
                                    )}
                                </form>
                            )}

                            {/* Trust badges */}
                            <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                {[
                                    { icon: <ShieldCheck size={14} style={{ color: 'var(--accent-gold)' }} />, text: `Guaranteed ${siteName} Workshop Seat` },
                                    { icon: <Sparkles size={14} style={{ color: 'var(--accent-gold)' }} />, text: 'Live Q&A with Senior Engineering Mentors' },
                                    { icon: <CheckCircle2 size={14} color="#22c55e" />, text: 'Includes post-session code & slides' },
                                ].map(({ icon, text }) => (
                                    <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#888', fontSize: '0.78rem' }}>
                                        {icon} {text}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>

                {Array.isArray(relatedEvents) && relatedEvents.length > 0 && (
                    <div style={{ maxWidth: '1280px', margin: '3.5rem auto 0', padding: '2.5rem clamp(1rem, 3vw, 2rem) 0', borderTop: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.35rem' }}>
                            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-title)' }}>
                                More Upcoming Workshops &amp; Demo Days
                            </h2>
                            <Link href="/events" style={{ color: 'var(--accent-gold)', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                View All Sessions <ArrowRight size={14} />
                            </Link>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                            {relatedEvents.map((rel) => (
                                <Link
                                    key={rel.id}
                                    href={`/events/${rel.slug}`}
                                    style={{
                                        display: 'flex', flexDirection: 'column', gap: '0.45rem',
                                        padding: '1.15rem', borderRadius: '14px', textDecoration: 'none', color: 'inherit',
                                        background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    }}
                                >
                                    <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent-gold)' }}>
                                        {TYPE_LABELS[rel.event_type] || 'Live Workshop'}
                                    </span>
                                    <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.3 }}>{rel.title}</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                        {new Date(rel.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        {rel.event_time ? ` • ${rel.event_time}` : ''}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            {/* Share toast */}
            {shareToast && (
                <div style={{
                    position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
                    background: '#1a1a18', border: '1px solid var(--accent-soft-border)',
                    color: 'var(--accent-gold-bright)', padding: '0.75rem 1.25rem', borderRadius: '10px',
                    fontSize: '0.85rem', fontWeight: 600,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    animation: 'elemSlideUp 0.3s forwards',
                }}>
                    🔗 Link copied to clipboard!
                </div>
            )}

            {/* Responsive grid */}
            <style>{`
                @media (max-width: 768px) {
                    section > div { grid-template-columns: 1fr !important; }
                    aside { position: static !important; }
                }
            `}</style>
        </PublicLayout>
    );
}
