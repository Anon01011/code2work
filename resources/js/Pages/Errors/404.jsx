import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Home, Search, Calendar, Compass, ArrowRight, Mail, Sparkles, Ticket, Music, Star, PartyPopper } from 'lucide-react';

const ACCENT = '#c5a880';

export default function Error404({ status, message }) {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.get('/events', { search: searchQuery });
        }
    };

    const formattedMessage = (!message || message.includes('No query results') || message.includes('NotFound'))
        ? 'The event, experience, or page you requested could not be located. It may have been rescheduled, renamed, or archived.'
        : message;

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#090908',
            color: '#fcfbfa',
            fontFamily: 'var(--font-body, system-ui, -apple-system, sans-serif)',
            position: 'relative',
            overflow: 'hidden',
            boxSizing: 'border-box'
        }}>
            <Head title="404 - Page Not Found | Lumira" />

            {/* Keyframe Animation Styles */}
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
                    background: radial-gradient(circle, rgba(197, 168, 128, 0.8) 0%, rgba(197, 168, 128, 0) 70%);
                    pointer-events: none;
                    animation: particleRise linear infinite;
                }
            `}</style>

            {/* Ambient Animated Spotlight Beams */}
            <div style={{
                position: 'absolute',
                top: '-15%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '1100px',
                height: '750px',
                background: 'radial-gradient(circle at 50% 30%, rgba(197, 168, 128, 0.22) 0%, rgba(197, 168, 128, 0.04) 55%, rgba(0,0,0,0) 80%)',
                pointerEvents: 'none',
                animation: 'pulseSpotlight 8s ease-in-out infinite'
            }} />

            {/* Event-Themed Floating Background Icons */}
            <div style={{ position: 'absolute', top: '18%', left: '10%', animation: 'floatSlow 7s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                <Ticket size={72} color={ACCENT} />
            </div>
            <div style={{ position: 'absolute', top: '25%', right: '12%', animation: 'floatReverse 9s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                <Calendar size={68} color={ACCENT} />
            </div>
            <div style={{ position: 'absolute', bottom: '20%', left: '14%', animation: 'floatReverse 8s ease-in-out infinite', opacity: 0.12, pointerEvents: 'none' }}>
                <Music size={60} color={ACCENT} />
            </div>
            <div style={{ position: 'absolute', bottom: '25%', right: '15%', animation: 'floatSlow 10s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                <PartyPopper size={64} color={ACCENT} />
            </div>
            <div style={{ position: 'absolute', top: '45%', left: '6%', animation: 'floatSlow 6s ease-in-out infinite', opacity: 0.1, pointerEvents: 'none' }}>
                <Star size={44} color={ACCENT} />
            </div>
            <div style={{ position: 'absolute', top: '42%', right: '7%', animation: 'floatReverse 7s ease-in-out infinite', opacity: 0.1, pointerEvents: 'none' }}>
                <Sparkles size={48} color={ACCENT} />
            </div>

            {/* Rising Particle Stars */}
            <div className="floating-particle" style={{ left: '15%', width: '12px', height: '12px', animationDuration: '12s', animationDelay: '0s' }} />
            <div className="floating-particle" style={{ left: '35%', width: '8px', height: '8px', animationDuration: '16s', animationDelay: '3s' }} />
            <div className="floating-particle" style={{ left: '65%', width: '10px', height: '10px', animationDuration: '14s', animationDelay: '1s' }} />
            <div className="floating-particle" style={{ left: '85%', width: '14px', height: '14px', animationDuration: '18s', animationDelay: '5s' }} />

            {/* Header Navigation */}
            <header style={{
                padding: '1.75rem 3rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                backdropFilter: 'blur(12px)',
                position: 'relative',
                zIndex: 20
            }}>
                <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        background: ACCENT,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#111',
                        fontWeight: 900,
                        fontSize: '1.15rem'
                    }}>
                        L
                    </div>
                    <span style={{
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        letterSpacing: '0.12em',
                        color: '#ffffff',
                        fontFamily: 'var(--font-title, "Cormorant Garamond", serif)'
                    }}>
                        LUMIRA
                    </span>
                </Link>

                <nav style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <Link href="/" style={{ color: '#b5b5af', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#b5b5af'}>Home</Link>
                    <Link href="/events" style={{ color: '#b5b5af', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#b5b5af'}>Events</Link>
                    <Link href="/about" style={{ color: '#b5b5af', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#b5b5af'}>About</Link>
                    <Link href="/contact" style={{ color: '#b5b5af', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#b5b5af'}>Contact</Link>
                </nav>
            </header>

            {/* Main Content Area */}
            <main style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4rem 2rem',
                textAlign: 'center',
                position: 'relative',
                zIndex: 10,
                maxWidth: '920px',
                margin: '0 auto',
                width: '100%',
                boxSizing: 'border-box'
            }}>
                {/* Status Pill Badge */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.45rem 1.1rem',
                    borderRadius: '50px',
                    background: 'rgba(197, 168, 128, 0.08)',
                    border: '1px solid rgba(197, 168, 128, 0.25)',
                    color: ACCENT,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginBottom: '1.5rem',
                    boxShadow: '0 4px 12px rgba(197, 168, 128, 0.1)'
                }}>
                    <Sparkles size={14} color={ACCENT} />
                    <span>Error Code 404 • Page Not Found</span>
                </div>

                {/* Massive 404 Header with Event Light Glow */}
                <h1 style={{
                    fontSize: 'clamp(6rem, 16vw, 12rem)',
                    fontWeight: 900,
                    lineHeight: 0.85,
                    margin: '0 0 1.25rem 0',
                    fontFamily: 'var(--font-title, "Cormorant Garamond", serif)',
                    background: `linear-gradient(180deg, #ffffff 20%, ${ACCENT} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.03em',
                    filter: 'drop-shadow(0 15px 35px rgba(197, 168, 128, 0.25))'
                }}>
                    404
                </h1>

                {/* Main Headline */}
                <h2 style={{
                    fontSize: 'clamp(1.5rem, 4vw, 2.6rem)',
                    fontWeight: 700,
                    color: '#ffffff',
                    margin: '0 0 1rem 0',
                    letterSpacing: '-0.01em'
                }}>
                    Event Experience Not Found
                </h2>

                <p style={{
                    color: '#9e9e96',
                    fontSize: '1.05rem',
                    lineHeight: 1.7,
                    maxWidth: '580px',
                    margin: '0 auto 2.5rem auto'
                }}>
                    {formattedMessage}
                </p>

                {/* Quick Search Form */}
                <form onSubmit={handleSearch} style={{
                    display: 'flex',
                    alignItems: 'center',
                    maxWidth: '500px',
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '50px',
                    padding: '0.35rem 0.5rem 0.35rem 1.25rem',
                    marginBottom: '3rem',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                    transition: 'border-color 0.2s'
                }}>
                    <Search size={18} color="#888" style={{ marginRight: '0.65rem' }} />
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
                            color: '#fff',
                            fontSize: '0.9rem'
                        }}
                    />
                    <button type="submit" style={{
                        padding: '0.65rem 1.35rem',
                        background: ACCENT,
                        color: '#111',
                        border: 'none',
                        borderRadius: '50px',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        boxShadow: '0 4px 12px rgba(197, 168, 128, 0.3)'
                    }}>
                        Search <ArrowRight size={14} />
                    </button>
                </form>

                {/* 4 Feature Shortcut Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '1rem',
                    width: '100%',
                    maxWidth: '820px'
                }}>
                    {[
                        { title: 'Return Home', desc: 'Back to main landing page', icon: Home, link: '/' },
                        { title: 'Browse Events', desc: 'Discover upcoming events', icon: Calendar, link: '/events' },
                        { title: 'Contact Support', desc: 'Get in touch with our team', icon: Mail, link: '/contact' },
                        { title: 'About Us', desc: 'Learn more about Lumira', icon: Compass, link: '/about' },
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
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                borderRadius: '14px',
                                textDecoration: 'none',
                                textAlign: 'left',
                                backdropFilter: 'blur(10px)',
                                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.background = 'rgba(197, 168, 128, 0.08)';
                                e.currentTarget.style.borderColor = 'rgba(197, 168, 128, 0.4)';
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.025)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <item.icon size={22} color={ACCENT} style={{ marginBottom: '0.75rem' }} />
                            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.25rem' }}>
                                {item.title}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#777' }}>
                                {item.desc}
                            </span>
                        </Link>
                    ))}
                </div>
            </main>

            {/* Bottom Footer */}
            <footer style={{
                padding: '1.5rem 3rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                color: '#666',
                position: 'relative',
                zIndex: 20
            }}>
                <div>
                    FST QATAR • Built with by the Lumira team
                </div>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                    <Link href="/" style={{ color: '#666', textDecoration: 'none' }}>Privacy Policy</Link>
                    <Link href="/" style={{ color: '#666', textDecoration: 'none' }}>Terms of Service</Link>
                </div>
            </footer>
        </div>
    );
}
