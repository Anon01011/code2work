import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Home, Search, Calendar, Compass, ArrowRight, Mail, Sparkles, Ticket, Music, Star, PartyPopper } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { getSiteName, pageTitle } from '@/lib/branding';

export default function Error404({ status, message }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const [searchQuery, setSearchQuery] = useState('');

    const accentColor = settings?.primary_color || 'var(--accent-gold, #ff0000)';

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.get('/blog', { search: searchQuery });
        }
    };

    const formattedMessage = (!message || message.includes('No query results') || message.includes('NotFound'))
        ? `The ${siteName} page, guide, or program you requested could not be located.`
        : message;

    return (
        <PublicLayout>
            <Head title={pageTitle('404 - Page Not Found', settings)} />

            {/* Keyframe Animation & Mobile Responsiveness Styles */}
            <style>{`
                @keyframes floatSlow {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-18px) rotate(6deg); }
                }
                @keyframes floatReverse {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(16px) rotate(-8deg); }
                }
                @keyframes pulseSpotlight {
                    0%, 100% { opacity: 0.18; transform: translateX(-50%) scale(1); }
                    50% { opacity: 0.35; transform: translateX(-50%) scale(1.1); }
                }
                @keyframes particleRise {
                    0% { transform: translateY(100vh) scale(0.6); opacity: 0; }
                    50% { opacity: 0.8; }
                    100% { transform: translateY(-10vh) scale(1.2); opacity: 0; }
                }
                .floating-particle {
                    position: absolute;
                    border-radius: 50%;
                    background: radial-gradient(circle, var(--accent-gold) 0%, transparent 70%);
                    pointer-events: none;
                    animation: particleRise linear infinite;
                }
                @media (max-width: 768px) {
                    .floating-bg-icon {
                        display: none !important;
                    }
                    .error-hero-container {
                        padding: 3rem 1.25rem !important;
                        min-height: 60vh !important;
                    }
                    .error-search-form {
                        flex-direction: column !important;
                        border-radius: 16px !important;
                        padding: 0.75rem !important;
                        gap: 0.6rem !important;
                    }
                    .error-search-form input {
                        width: 100% !important;
                        text-align: center !important;
                        padding: 0.5rem 0 !important;
                    }
                    .error-search-form button {
                        width: 100% !important;
                        justify-content: center !important;
                        padding: 0.75rem !important;
                    }
                    .error-grid-shortcuts {
                        grid-template-columns: 1fr 1fr !important;
                        gap: 0.75rem !important;
                    }
                }
                @media (max-width: 480px) {
                    .error-grid-shortcuts {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

            <div className="error-hero-container" style={{
                minHeight: '75vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4rem 2rem',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                boxSizing: 'border-box'
            }}>
                {/* Ambient Animated Spotlight Beams */}
                <div style={{
                    position: 'absolute',
                    top: '-15%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '100%',
                    maxWidth: '1100px',
                    height: '750px',
                    background: `radial-gradient(circle at 50% 30%, var(--accent-gold-subtle) 0%, transparent 80%)`,
                    pointerEvents: 'none',
                    animation: 'pulseSpotlight 8s ease-in-out infinite'
                }} />

                {/* Event-Themed Floating Background Icons */}
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '12%', left: '8%', animation: 'floatSlow 7s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                    <Ticket size={72} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '18%', right: '10%', animation: 'floatReverse 9s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                    <Calendar size={68} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', bottom: '15%', left: '12%', animation: 'floatReverse 8s ease-in-out infinite', opacity: 0.12, pointerEvents: 'none' }}>
                    <Music size={60} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', bottom: '20%', right: '12%', animation: 'floatSlow 10s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                    <PartyPopper size={64} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '45%', left: '5%', animation: 'floatSlow 6s ease-in-out infinite', opacity: 0.1, pointerEvents: 'none' }}>
                    <Star size={44} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '40%', right: '6%', animation: 'floatReverse 7s ease-in-out infinite', opacity: 0.1, pointerEvents: 'none' }}>
                    <Sparkles size={48} color={accentColor} />
                </div>

                {/* Rising Particle Stars */}
                <div className="floating-particle" style={{ left: '15%', width: '12px', height: '12px', animationDuration: '12s', animationDelay: '0s' }} />
                <div className="floating-particle" style={{ left: '35%', width: '8px', height: '8px', animationDuration: '16s', animationDelay: '3s' }} />
                <div className="floating-particle" style={{ left: '65%', width: '10px', height: '10px', animationDuration: '14s', animationDelay: '1s' }} />
                <div className="floating-particle" style={{ left: '85%', width: '14px', height: '14px', animationDuration: '18s', animationDelay: '5s' }} />

                {/* Status Pill Badge */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.45rem 1.1rem',
                    borderRadius: '50px',
                    background: 'var(--accent-gold-subtle)',
                    border: '1px solid var(--accent-soft-border)',
                    color: accentColor,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginBottom: '1.5rem',
                    boxShadow: '0 4px 12px var(--accent-gold-subtle)'
                }}>
                    <Sparkles size={14} color={accentColor} />
                    <span>Error Code 404 • Page Not Found</span>
                </div>

                {/* Massive 404 Header with Event Light Glow */}
                <h1 style={{
                    fontSize: 'clamp(5rem, 15vw, 11rem)',
                    fontWeight: 900,
                    lineHeight: 0.85,
                    margin: '0 0 1.25rem 0',
                    fontFamily: 'var(--font-title, "Cormorant Garamond", serif)',
                    background: `linear-gradient(180deg, var(--text-primary, #ffffff) 20%, ${accentColor} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.03em',
                    filter: 'drop-shadow(0 15px 35px var(--accent-soft-border))'
                }}>
                    404
                </h1>

                {/* Main Headline */}
                <h2 style={{
                    fontSize: 'clamp(1.4rem, 4vw, 2.5rem)',
                    fontWeight: 700,
                    margin: '0 0 1rem 0',
                    letterSpacing: '-0.01em'
                }}>
                    Route Not Found (404)
                </h2>

                <p style={{
                    color: 'var(--text-secondary, #9e9e96)',
                    fontSize: 'clamp(0.88rem, 2vw, 1.05rem)',
                    lineHeight: 1.65,
                    maxWidth: '580px',
                    margin: '0 auto 2.25rem auto'
                }}>
                    {formattedMessage}
                </p>

                {/* Quick Search Form */}
                <form className="error-search-form" onSubmit={handleSearch} style={{
                    display: 'flex',
                    alignItems: 'center',
                    maxWidth: '500px',
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--border-color, rgba(255, 255, 255, 0.15))',
                    borderRadius: '50px',
                    padding: '0.35rem 0.5rem 0.35rem 1.25rem',
                    marginBottom: '2.5rem',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                    boxSizing: 'border-box'
                }}>
                    <Search size={18} color="#888" style={{ flexShrink: 0, marginRight: '0.5rem' }} />
                    <input
                        type="text"
                        placeholder="Search events, activities, or pages..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: 'inherit',
                            fontSize: '0.9rem'
                        }}
                    />
                    <button type="submit" style={{
                        padding: '0.65rem 1.35rem',
                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                        color: 'var(--btn-primary-text, #ffffff)',
                        border: 'none',
                        borderRadius: '50px',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        boxShadow: '0 4px 12px var(--accent-soft-border)',
                        flexShrink: 0
                    }}>
                        Search <ArrowRight size={14} />
                    </button>
                </form>

                {/* 4 Feature Shortcut Cards Grid */}
                <div className="error-grid-shortcuts" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '1rem',
                    width: '100%',
                    maxWidth: '820px'
                }}>
                    {[
                        { title: 'Return Home', desc: `Back to ${siteName} home`, icon: Home, link: '/' },
                        { title: 'Programs', desc: 'Full Stack & Data Science', icon: Calendar, link: '/programs' },
                        { title: 'Contact Support', desc: 'Talk with an advisor', icon: Mail, link: '/contact' },
                        { title: 'Learning Resources', desc: 'Python, React, SQL & more', icon: Compass, link: '/learning-resources' },
                    ].map((item, idx) => (
                        <Link
                            key={idx}
                            href={item.link}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                padding: '1.25rem 1rem',
                                background: 'rgba(255, 255, 255, 0.025)',
                                border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
                                borderRadius: '14px',
                                textDecoration: 'none',
                                textAlign: 'left',
                                backdropFilter: 'blur(10px)',
                                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.background = 'var(--accent-gold-subtle)';
                                e.currentTarget.style.borderColor = accentColor;
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.025)';
                                e.currentTarget.style.borderColor = 'var(--border-color, rgba(255, 255, 255, 0.08))';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <item.icon size={22} color={accentColor} style={{ marginBottom: '0.75rem' }} />
                            <span style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                                {item.title}
                            </span>
                            <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                                {item.desc}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}
