import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    BookOpen,
    CheckCircle2,
    Code2,
    GraduationCap,
    Layers,
    ShieldCheck,
    Sparkles,
    Terminal,
} from 'lucide-react';
import ThemeProvider from '@/Components/ThemeProvider';
import { getSiteName } from '@/lib/branding';

export default function GuestLayout({
    children,
    portalLabel = 'Student & Academy Portal',
    authKey = null,
    maxWidth = '460px',
    overrideAppearance = null,
    showShowcase = false,
    showcaseMode = 'login',
}) {
    const { settings, authThemes } = usePage().props;
    const siteName = getSiteName(settings);

    const resolvedTheme = overrideAppearance || (authKey && authThemes?.[authKey]) || {};
    const ws = resolvedTheme.wrapper_styles || {};
    const content = resolvedTheme.content || {};

    const effectivePortalLabel = content.portal_label || portalLabel;
    // Normalize legacy dark default (#0f172a / #070b14) unless explicitly overridden to another custom color
    const rawBg = ws.bg_color || '';
    const isLegacyDarkDefault = !rawBg || rawBg === '#0f172a' || rawBg === '#070b14';
    const bgColor = isLegacyDarkDefault ? '#f8fafc' : rawBg;
    const bgGradient = isLegacyDarkDefault
        ? 'radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--accent-gold) 10%, transparent) 0%, transparent 45%), radial-gradient(circle at 88% 84%, color-mix(in srgb, var(--accent-gold) 8%, transparent) 0%, transparent 48%), linear-gradient(135deg, #ffffff 0%, #f8fafc 54%, #f1f5f9 100%)'
        : (ws.bg_gradient || 'none');
    const bgImage = ws.bg_image || '';
    const bgImageOpacity = ws.bg_image_opacity !== undefined ? Number(ws.bg_image_opacity) / 100 : 0.24;
    const bgOverlayColor = isLegacyDarkDefault ? '#ffffff' : (ws.bg_overlay_color || '#ffffff');
    const bgOverlayOpacity = ws.bg_overlay_opacity !== undefined ? Number(ws.bg_overlay_opacity) / 100 : 0.84;
    const animationPreset = ws.animation_preset || 'floating_orbs';
    const cardStyleMode = ws.card_style || 'elevated';

    const cardSurfaceStyles = cardStyleMode === 'glass'
        ? {
            background: 'color-mix(in srgb, var(--bg-card, #ffffff) 96%, transparent)',
            backdropFilter: 'blur(18px)',
            border: '1px solid var(--border-color, #e2e8f0)',
            boxShadow: '0 22px 54px rgba(15, 23, 42, 0.09)',
        }
        : cardStyleMode === 'bordered'
            ? {
                background: 'var(--bg-card, #ffffff)',
                border: '2px solid var(--accent-gold)',
                boxShadow: '0 20px 48px rgba(15, 23, 42, 0.08)',
            }
            : {
                background: 'var(--bg-card, #ffffff)',
                border: '1px solid #e2e8f0',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.1)',
            };

    const resolvedMaxWidth = showShowcase ? '1000px' : maxWidth;

    const showcaseTracks = [
        {
            title: 'Structured Curriculum & Video Labs',
            meta: 'Module-by-module progress sync & hands-on coding briefs',
            icon: BookOpen,
        },
        {
            title: 'Live Mentor Code Reviews',
            meta: 'Actionable feedback on real production projects & capstones',
            icon: Code2,
        },
        {
            title: 'Verified Completion Credentials',
            meta: 'Shareable printable certificates with unique verification IDs',
            icon: Award,
        },
    ];

    return (
        <div
            className="auth-wrapper"
            style={{
                minHeight: '100vh',
                position: 'relative',
                overflowX: 'hidden',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1.25rem 1rem',
                backgroundColor: bgColor,
                backgroundImage: bgGradient && bgGradient !== 'none' ? bgGradient : undefined,
            }}
        >
            <ThemeProvider />

            <style>{`
                @keyframes authCardEnter {
                    0% { opacity: 0; transform: translateY(14px) scale(0.985); }
                    100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes authFloatGentle {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-10px) rotate(3deg); }
                }
                @keyframes authFloatReverse {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(10px) rotate(-3deg); }
                }
                @keyframes authOrbFloatA {
                    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.42; }
                    50% { transform: translate(26px, -22px) scale(1.12); opacity: 0.65; }
                }
                @keyframes authOrbFloatB {
                    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
                    50% { transform: translate(-28px, 24px) scale(1.14); opacity: 0.58; }
                }
                @keyframes authAuroraShift {
                    0%, 100% { transform: translate(-50%, 0) rotate(0deg) scale(1); opacity: 0.32; }
                    50% { transform: translate(-48%, -14px) rotate(6deg) scale(1.08); opacity: 0.52; }
                }
                @keyframes authGridPulse {
                    0%, 100% { opacity: 0.25; }
                    50% { opacity: 0.55; }
                }
                @keyframes authParticleFloat {
                    0% { transform: translateY(45vh) scale(0.7); opacity: 0; }
                    35% { opacity: 0.85; }
                    100% { transform: translateY(-55vh) scale(1.15); opacity: 0; }
                }
                @keyframes authAccentBeam {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes authTrackSlide {
                    0% { opacity: 0; transform: translateX(-10px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                .auth-animated-card {
                    animation: authCardEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
                }
                .auth-top-beam {
                    background: linear-gradient(90deg, var(--accent-gold), var(--accent-gold-bright), var(--accent-gold));
                    background-size: 200% 100%;
                    animation: authAccentBeam 5s ease infinite;
                }
                .auth-showcase-grid {
                    display: grid;
                    grid-template-columns: minmax(290px, 0.92fr) minmax(340px, 1.08fr);
                }
                .auth-track-item {
                    animation: authTrackSlide 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
                }
                .auth-edu-float-1 {
                    animation: authFloatGentle 7s ease-in-out infinite;
                }
                .auth-edu-float-2 {
                    animation: authFloatReverse 8.5s ease-in-out infinite;
                }
                @media (max-width: 880px) {
                    .auth-showcase-grid {
                        grid-template-columns: 1fr;
                    }
                    .auth-showcase-panel {
                        padding: 1.35rem 1.35rem !important;
                    }
                    .auth-showcase-highlights {
                        display: none !important;
                    }
                    .auth-form-panel {
                        padding: 1.45rem 1.25rem !important;
                    }
                }
                @media (prefers-reduced-motion: reduce) {
                    .auth-animated-card, .auth-top-beam, .auth-anim-layer, .auth-track-item, .auth-edu-float-1, .auth-edu-float-2 {
                        animation: none !important;
                    }
                }
            `}</style>

            {/* Subtle Educational Engineering Grid Layer */}
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage:
                        'linear-gradient(to right, rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.04) 1px, transparent 1px)',
                    backgroundSize: '44px 44px',
                    maskImage: 'radial-gradient(circle at 50% 45%, black 28%, transparent 85%)',
                    WebkitMaskImage: 'radial-gradient(circle at 50% 45%, black 28%, transparent 85%)',
                    pointerEvents: 'none',
                }}
            />

            {/* Optional Custom Background Image */}
            {bgImage && (
                <div
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage: `url("${bgImage}")`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: bgImageOpacity,
                        pointerEvents: 'none',
                    }}
                />
            )}

            {/* Overlay Tint Layer */}
            {bgImage && (
                <div
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: bgOverlayColor,
                        opacity: bgOverlayOpacity,
                        pointerEvents: 'none',
                    }}
                />
            )}

            {/* Floating Ambient Educational Icons on Canvas */}
            <div className="auth-edu-float-1" aria-hidden="true" style={{ position: 'absolute', top: '9%', left: '5%', opacity: 0.12, color: 'var(--accent-gold)', pointerEvents: 'none' }}>
                <GraduationCap size={54} />
            </div>
            <div className="auth-edu-float-2" aria-hidden="true" style={{ position: 'absolute', bottom: '10%', right: '5%', opacity: 0.12, color: 'var(--accent-gold)', pointerEvents: 'none' }}>
                <BookOpen size={50} />
            </div>
            <div className="auth-edu-float-2" aria-hidden="true" style={{ position: 'absolute', top: '14%', right: '7%', opacity: 0.1, color: '#0f172a', pointerEvents: 'none' }}>
                <Code2 size={44} />
            </div>
            <div className="auth-edu-float-1" aria-hidden="true" style={{ position: 'absolute', bottom: '14%', left: '6%', opacity: 0.1, color: '#0f172a', pointerEvents: 'none' }}>
                <Award size={44} />
            </div>

            {/* Theme-Colored Animated Background Presets */}
            {animationPreset === 'floating_orbs' && (
                <>
                    <div
                        className="auth-anim-layer"
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            top: '-10%',
                            left: '-6%',
                            width: '440px',
                            height: '440px',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, color-mix(in srgb, var(--accent-gold) 45%, transparent) 0%, transparent 72%)',
                            filter: 'blur(38px)',
                            animation: 'authOrbFloatA 11s ease-in-out infinite',
                            pointerEvents: 'none',
                        }}
                    />
                    <div
                        className="auth-anim-layer"
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            bottom: '-12%',
                            right: '-8%',
                            width: '460px',
                            height: '460px',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, color-mix(in srgb, var(--accent-gold-bright) 38%, transparent) 0%, transparent 70%)',
                            filter: 'blur(42px)',
                            animation: 'authOrbFloatB 13s ease-in-out infinite',
                            pointerEvents: 'none',
                        }}
                    />
                </>
            )}

            {animationPreset === 'grid_pulse' && (
                <div
                    className="auth-anim-layer"
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage:
                            'linear-gradient(to right, color-mix(in srgb, var(--accent-gold) 18%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--accent-gold) 18%, transparent) 1px, transparent 1px)',
                        backgroundSize: '42px 42px',
                        maskImage: 'radial-gradient(circle at 50% 45%, black 30%, transparent 82%)',
                        WebkitMaskImage: 'radial-gradient(circle at 50% 45%, black 30%, transparent 82%)',
                        animation: 'authGridPulse 6s ease-in-out infinite',
                        pointerEvents: 'none',
                    }}
                />
            )}

            {animationPreset === 'aurora_wave' && (
                <div
                    className="auth-anim-layer"
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        top: '-18%',
                        left: '50%',
                        width: '120%',
                        maxWidth: '1200px',
                        height: '520px',
                        borderRadius: '45%',
                        background: 'radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-gold) 44%, transparent) 0%, color-mix(in srgb, var(--accent-gold-bright) 14%, transparent) 45%, transparent 75%)',
                        filter: 'blur(48px)',
                        animation: 'authAuroraShift 10s ease-in-out infinite',
                        pointerEvents: 'none',
                    }}
                />
            )}

            {animationPreset === 'particles' && (
                <>
                    {[
                        { left: '12%', size: 8, dur: '11s', delay: '0s' },
                        { left: '28%', size: 6, dur: '14s', delay: '2s' },
                        { left: '48%', size: 10, dur: '12s', delay: '4s' },
                        { left: '72%', size: 7, dur: '15s', delay: '1s' },
                        { left: '88%', size: 9, dur: '13s', delay: '3s' },
                    ].map((p, idx) => (
                        <div
                            key={idx}
                            className="auth-anim-layer"
                            aria-hidden="true"
                            style={{
                                position: 'absolute',
                                bottom: '10%',
                                left: p.left,
                                width: `${p.size}px`,
                                height: `${p.size}px`,
                                borderRadius: '50%',
                                background: 'var(--accent-gold)',
                                boxShadow: '0 0 14px var(--accent-gold)',
                                animation: `authParticleFloat ${p.dur} linear ${p.delay} infinite`,
                                pointerEvents: 'none',
                            }}
                        />
                    ))}
                </>
            )}

            {/* Main Container */}
            {showShowcase ? (
                <div
                    className="auth-card auth-animated-card auth-showcase-grid"
                    style={{
                        position: 'relative',
                        zIndex: 2,
                        width: '100%',
                        maxWidth: resolvedMaxWidth,
                        borderRadius: '20px',
                        overflow: 'hidden',
                        ...cardSurfaceStyles,
                    }}
                >
                    <div className="auth-top-beam" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', zIndex: 5 }} />

                    {/* Left: Education Academy Showcase Panel (Light Mode) */}
                    <div
                        className="auth-showcase-panel"
                        style={{
                            position: 'relative',
                            background: 'linear-gradient(155deg, #ffffff 0%, #f8fafc 58%, color-mix(in srgb, var(--accent-gold) 8%, #fff1f2) 100%)',
                            color: '#0f172a',
                            padding: '2.1rem 1.85rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            overflow: 'hidden',
                            borderRight: '1px solid #e2e8f0',
                        }}
                    >
                        <div
                            aria-hidden="true"
                            style={{
                                position: 'absolute',
                                top: '-60px',
                                right: '-60px',
                                width: '210px',
                                height: '210px',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle, color-mix(in srgb, var(--accent-gold) 18%, transparent) 0%, transparent 72%)',
                                filter: 'blur(24px)',
                                pointerEvents: 'none',
                            }}
                        />

                        <div style={{ position: 'relative', zIndex: 2 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '1.35rem', flexWrap: 'wrap' }}>
                                <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none', color: '#0f172a' }}>
                                    {settings?.header_logo ? (
                                        <img
                                            src={settings.header_logo}
                                            alt={siteName}
                                            style={{ maxHeight: '38px', maxWidth: '175px', objectFit: 'contain' }}
                                        />
                                    ) : (
                                        <>
                                            <div style={{
                                                width: '38px', height: '38px', borderRadius: '10px',
                                                background: 'var(--brand-gradient)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: '#ffffff',
                                                boxShadow: '0 8px 18px color-mix(in srgb, var(--accent-gold) 26%, rgba(15,23,42,0.12))',
                                            }}>
                                                <Terminal size={19} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.05em', color: '#0f172a', fontFamily: 'var(--font-title)' }}>
                                                    {siteName}
                                                </div>
                                                <div style={{ fontSize: '0.6rem', color: '#64748b', letterSpacing: '0.13em', textTransform: 'uppercase', fontWeight: 600 }}>
                                                    {effectivePortalLabel}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </Link>

                                <Link
                                    href="/"
                                    style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '0.28rem',
                                        padding: '0.28rem 0.65rem', borderRadius: '999px',
                                        background: '#ffffff', border: '1px solid #cbd5e1',
                                        color: '#334155', fontSize: '0.7rem', fontWeight: 600, textDecoration: 'none',
                                    }}
                                >
                                    <ArrowLeft size={12} /> Home
                                </Link>
                            </div>

                            <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                padding: '0.28rem 0.72rem', borderRadius: '999px',
                                background: 'var(--accent-soft-bg)',
                                border: '1px solid var(--accent-soft-border)',
                                color: 'var(--accent-gold)', fontSize: '0.68rem', fontWeight: 700,
                                textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem',
                            }}>
                                <Sparkles size={12} />
                                {showcaseMode === 'register' ? 'Launch Your Tech Career' : 'Interactive Academy LMS'}
                            </div>

                            <h1 style={{
                                fontFamily: 'var(--font-title)',
                                fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)',
                                fontWeight: 800,
                                lineHeight: 1.2,
                                color: '#0f172a',
                                margin: '0 0 0.6rem',
                            }}>
                                {showcaseMode === 'register'
                                    ? 'Learn Production Engineering. Get Certified.'
                                    : 'Pick Up Right Where Your Code Left Off.'}
                            </h1>

                            <p style={{ fontSize: '0.84rem', lineHeight: 1.6, color: '#475569', margin: '0 0 1.25rem' }}>
                                {showcaseMode === 'register'
                                    ? `Enroll in structured ${siteName} cohorts with guided modules, real-world capstones, and portfolio-ready credentials.`
                                    : `Sign in to your ${siteName} workspace for interactive lessons, downloadable lab briefs, mentor feedback, and verified certificates.`}
                            </p>

                            {/* Interactive Education Highlights */}
                            <div className="auth-showcase-highlights" style={{ display: 'grid', gap: '0.65rem' }}>
                                {showcaseTracks.map((item, idx) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.title}
                                            className="auth-track-item"
                                            style={{
                                                animationDelay: `${idx * 0.08}s`,
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                gap: '0.75rem',
                                                padding: '0.75rem 0.9rem',
                                                borderRadius: '12px',
                                                background: '#ffffff',
                                                border: '1px solid #e2e8f0',
                                                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                                            }}
                                        >
                                            <div style={{
                                                width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                                                background: 'var(--accent-soft-bg)',
                                                color: 'var(--accent-gold)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <Icon size={16} />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                                                    {item.title}
                                                </div>
                                                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.18rem', lineHeight: 1.4 }}>
                                                    {item.meta}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div
                            className="auth-showcase-highlights"
                            style={{
                                position: 'relative',
                                zIndex: 2,
                                marginTop: '1.35rem',
                                paddingTop: '0.95rem',
                                borderTop: '1px solid #e2e8f0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '0.5rem',
                                flexWrap: 'wrap',
                                fontSize: '0.72rem',
                                color: '#475569',
                            }}
                        >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
                                <ShieldCheck size={14} color="#059669" /> Encrypted Sessions &amp; OTP Protection
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
                                <CheckCircle2 size={14} color="#059669" /> Cohort Verified
                            </span>
                        </div>
                    </div>

                    {/* Right: Form Card Body */}
                    <div
                        className="auth-form-panel"
                        style={{
                            padding: '1.85rem 2rem',
                            color: 'var(--text-primary)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                        }}
                    >
                        {children}
                    </div>
                </div>
            ) : (
                <>
                    {/* Compact Centered Header & Card (for Utility Auth & Page Builder Fallback) */}
                    <div style={{ position: 'relative', zIndex: 2, marginBottom: '1rem' }}>
                        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                            {settings?.header_logo ? (
                                <img
                                    src={settings.header_logo}
                                    alt={siteName}
                                    style={{ maxHeight: '42px', maxWidth: '200px', objectFit: 'contain' }}
                                />
                            ) : (
                                <>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '11px',
                                        background: 'var(--brand-gradient)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#ffffff',
                                        boxShadow: '0 8px 24px color-mix(in srgb, var(--accent-gold) 35%, rgba(0,0,0,0.4))',
                                    }}>
                                        <Terminal size={20} strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '1.12rem', fontWeight: 800, letterSpacing: '0.06em', color: isLegacyDarkDefault ? '#0f172a' : '#ffffff', fontFamily: 'var(--font-title)' }}>
                                            {siteName}
                                        </div>
                                        <div style={{ fontSize: '0.62rem', color: isLegacyDarkDefault ? '#475569' : '#cbd5e1', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>
                                            {effectivePortalLabel}
                                        </div>
                                    </div>
                                </>
                            )}
                        </Link>
                    </div>

                    <div
                        className="auth-card card auth-animated-card"
                        style={{
                            position: 'relative',
                            zIndex: 2,
                            width: '100%',
                            maxWidth,
                            borderRadius: '16px',
                            padding: '1.75rem 2rem',
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            ...cardSurfaceStyles,
                        }}
                    >
                        <div className="auth-top-beam" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px' }} />
                        {children}
                    </div>
                </>
            )}
        </div>
    );
}
