import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Code2,
    Compass,
    Cpu,
    GraduationCap,
    Home,
    Layers,
    Mail,
    Search,
    Sparkles,
    Terminal,
} from 'lucide-react';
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
            router.get('/programs', { search: searchQuery });
        }
    };

    const formattedMessage = (!message || message.includes('No query results') || message.includes('NotFound'))
        ? `The ${siteName} course, learning guide, or page you requested could not be located. Jump back into your curriculum or explore tracks below.`
        : message;

    return (
        <PublicLayout>
            <Head title={pageTitle('404 - Route Not Found', settings)} />

            <style>{`
                @keyframes floatSlow {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-16px) rotate(5deg); }
                }
                @keyframes floatReverse {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(15px) rotate(-6deg); }
                }
                @keyframes pulseSpotlight {
                    0%, 100% { opacity: 0.22; transform: translateX(-50%) scale(1); }
                    50% { opacity: 0.4; transform: translateX(-50%) scale(1.08); }
                }
                @keyframes particleRise {
                    0% { transform: translateY(60vh) scale(0.6); opacity: 0; }
                    50% { opacity: 0.75; }
                    100% { transform: translateY(-10vh) scale(1.15); opacity: 0; }
                }
                .floating-particle {
                    position: absolute;
                    border-radius: 50%;
                    background: radial-gradient(circle, var(--accent-gold) 0%, transparent 70%);
                    pointer-events: none;
                    animation: particleRise linear infinite;
                }
                @media (max-width: 768px) {
                    .floating-bg-icon { display: none !important; }
                    .error-hero-container { padding: 3rem 1.25rem !important; min-height: 60vh !important; }
                    .error-search-form { flex-direction: column !important; border-radius: 16px !important; padding: 0.75rem !important; gap: 0.6rem !important; }
                    .error-search-form input { width: 100% !important; text-align: center !important; padding: 0.5rem 0 !important; }
                    .error-search-form button { width: 100% !important; justify-content: center !important; padding: 0.75rem !important; }
                    .error-grid-shortcuts { grid-template-columns: 1fr 1fr !important; gap: 0.75rem !important; }
                }
                @media (max-width: 480px) {
                    .error-grid-shortcuts { grid-template-columns: 1fr !important; }
                }
            `}</style>

            <div className="error-hero-container" style={{
                minHeight: '78vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4rem 2rem',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                boxSizing: 'border-box',
            }}>
                {/* Theme-Colored Spotlight Grid */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: 'linear-gradient(to right, var(--accent-gold-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--accent-gold-subtle) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                    maskImage: 'radial-gradient(circle at 50% 38%, black 22%, transparent 78%)',
                    WebkitMaskImage: 'radial-gradient(circle at 50% 38%, black 22%, transparent 78%)',
                    opacity: 0.45,
                    pointerEvents: 'none',
                }} />

                <div style={{
                    position: 'absolute',
                    top: '-15%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '100%',
                    maxWidth: '1050px',
                    height: '680px',
                    background: 'radial-gradient(circle at 50% 30%, var(--accent-gold-subtle) 0%, transparent 75%)',
                    pointerEvents: 'none',
                    animation: 'pulseSpotlight 8s ease-in-out infinite',
                }} />

                {/* LMS & Engineering Academy Floating Icons */}
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '14%', left: '8%', animation: 'floatSlow 7s ease-in-out infinite', opacity: 0.16, pointerEvents: 'none' }}>
                    <Terminal size={68} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '18%', right: '10%', animation: 'floatReverse 9s ease-in-out infinite', opacity: 0.16, pointerEvents: 'none' }}>
                    <GraduationCap size={66} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', bottom: '16%', left: '11%', animation: 'floatReverse 8s ease-in-out infinite', opacity: 0.14, pointerEvents: 'none' }}>
                    <Code2 size={60} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', bottom: '18%', right: '11%', animation: 'floatSlow 10s ease-in-out infinite', opacity: 0.16, pointerEvents: 'none' }}>
                    <BookOpen size={62} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '44%', left: '5%', animation: 'floatSlow 6.5s ease-in-out infinite', opacity: 0.11, pointerEvents: 'none' }}>
                    <Cpu size={44} color={accentColor} />
                </div>
                <div className="floating-bg-icon" style={{ position: 'absolute', top: '40%', right: '6%', animation: 'floatReverse 7.5s ease-in-out infinite', opacity: 0.11, pointerEvents: 'none' }}>
                    <Layers size={46} color={accentColor} />
                </div>

                {/* Rising Theme Particles */}
                <div className="floating-particle" style={{ left: '16%', width: '10px', height: '10px', animationDuration: '12s', animationDelay: '0s' }} />
                <div className="floating-particle" style={{ left: '38%', width: '8px', height: '8px', animationDuration: '15s', animationDelay: '3s' }} />
                <div className="floating-particle" style={{ left: '66%', width: '11px', height: '11px', animationDuration: '13s', animationDelay: '1s' }} />
                <div className="floating-particle" style={{ left: '84%', width: '9px', height: '9px', animationDuration: '16s', animationDelay: '4s' }} />

                {/* Terminal Status Pill */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.42rem 1.05rem',
                    borderRadius: '50px',
                    background: 'var(--accent-gold-subtle)',
                    border: '1px solid var(--accent-soft-border)',
                    color: accentColor,
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    marginBottom: '1.2rem',
                    fontFamily: 'monospace',
                }}>
                    <Terminal size={14} color={accentColor} />
                    <span>HTTP 404 • Route Not Found</span>
                </div>

                <h1 style={{
                    fontSize: 'clamp(4.5rem, 14vw, 9.5rem)',
                    fontWeight: 900,
                    lineHeight: 0.88,
                    margin: '0 0 1rem 0',
                    fontFamily: 'var(--font-title, sans-serif)',
                    background: `linear-gradient(180deg, var(--text-primary, #0f172a) 22%, ${accentColor} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.04em',
                    filter: 'drop-shadow(0 14px 28px var(--accent-soft-border))',
                }}>
                    404
                </h1>

                <h2 style={{
                    fontSize: 'clamp(1.35rem, 3.6vw, 2.2rem)',
                    fontWeight: 800,
                    margin: '0 0 0.75rem 0',
                    letterSpacing: '-0.015em',
                    color: 'var(--text-primary)',
                }}>
                    Looks Like This Module Moved
                </h2>

                <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: 'clamp(0.88rem, 2vw, 1.02rem)',
                    lineHeight: 1.65,
                    maxWidth: '580px',
                    margin: '0 auto 2rem auto',
                }}>
                    {formattedMessage}
                </p>

                {/* Curriculum Search Form */}
                <form className="error-search-form" onSubmit={handleSearch} style={{
                    display: 'flex',
                    alignItems: 'center',
                    maxWidth: '510px',
                    width: '100%',
                    background: 'var(--bg-card, #ffffff)',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    borderRadius: '50px',
                    padding: '0.35rem 0.45rem 0.35rem 1.2rem',
                    marginBottom: '2.25rem',
                    boxShadow: '0 12px 32px rgba(15, 23, 42, 0.12)',
                    boxSizing: 'border-box',
                }}>
                    <Search size={18} style={{ color: 'var(--text-secondary)', flexShrink: 0, marginRight: '0.5rem' }} />
                    <input
                        type="text"
                        placeholder="Search programs, tech tracks, or topics..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: 'var(--text-primary)',
                            fontSize: '0.9rem',
                        }}
                    />
                    <button type="submit" style={{
                        padding: '0.62rem 1.25rem',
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
                        flexShrink: 0,
                    }}>
                        Explore <ArrowRight size={14} />
                    </button>
                </form>

                {/* Tech Academy Quick Navigation Cards */}
                <div className="error-grid-shortcuts" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
                    gap: '1rem',
                    width: '100%',
                    maxWidth: '860px',
                }}>
                    {[
                        { title: 'Return Home', desc: `Back to ${siteName} landing`, icon: Home, link: '/' },
                        { title: 'All Programs', desc: 'Full Stack, Data & Cloud tracks', icon: GraduationCap, link: '/programs' },
                        { title: 'Learning Resources', desc: 'Interactive labs & coding guides', icon: Compass, link: '/learning-resources' },
                        { title: 'Student Portal', desc: 'Resume courses & certificates', icon: Sparkles, link: '/student' },
                        { title: 'Admissions Support', desc: 'Talk with a mentor or advisor', icon: Mail, link: '/contact' },
                    ].map((item, idx) => (
                        <Link
                            key={idx}
                            href={item.link}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                padding: '1.15rem 1rem',
                                background: 'var(--bg-card, #ffffff)',
                                border: '1px solid var(--border-color, #e2e8f0)',
                                borderRadius: '14px',
                                textDecoration: 'none',
                                textAlign: 'left',
                                color: 'var(--text-primary)',
                                transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.background = 'var(--accent-gold-subtle)';
                                e.currentTarget.style.borderColor = accentColor;
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 12px 26px rgba(15, 23, 42, 0.14)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = 'var(--bg-card, #ffffff)';
                                e.currentTarget.style.borderColor = 'var(--border-color, #e2e8f0)';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <item.icon size={21} color={accentColor} style={{ marginBottom: '0.65rem' }} />
                            <span style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                                {item.title}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                {item.desc}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}
