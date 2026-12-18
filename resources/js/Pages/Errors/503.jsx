import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import ThemeProvider from '@/Components/ThemeProvider';
import { getSiteName, pageTitle } from '@/lib/branding';
import { Wrench, RefreshCw, Calendar, Clock, Sparkles, Heart } from 'lucide-react';

export default function Error503({ message }) {
    const { settings } = usePage().props;
    const accentColor = settings?.primary_color || '#ff0000';
    const siteName = getSiteName(settings);

    const formattedMessage = message || `${siteName} is currently undergoing scheduled maintenance to upgrade systems and improve performance. We will be back online shortly.`;

    return (
        <div style={{
            minHeight: '100vh',
            width: '100vw',
            background: 'var(--hero-surface, #0f172a)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            fontFamily: 'var(--font-body)',
            color: '#f8fafc',
            boxSizing: 'border-box',
            padding: '4rem 2rem',
            textAlign: 'center'
        }}>
            <Head title={pageTitle('Scheduled Maintenance', settings)} />
            <ThemeProvider />

            {/* Keyframe Animation & Responsiveness Styles */}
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
                @keyframes spinFast {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .btn-refresh:hover .refresh-icon {
                    animation: spinFast 1.2s linear infinite;
                }
                @media (max-width: 768px) {
                    .floating-bg-icon {
                        display: none !important;
                    }
                    .maintenance-container {
                        padding: 3rem 1.25rem !important;
                    }
                }
            `}</style>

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

            {/* Floating Background Icons */}
            <div className="floating-bg-icon" style={{ position: 'absolute', top: '12%', left: '8%', animation: 'floatSlow 7s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                <Wrench size={72} color={accentColor} />
            </div>
            <div className="floating-bg-icon" style={{ position: 'absolute', top: '18%', right: '10%', animation: 'floatReverse 9s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                <Clock size={68} color={accentColor} />
            </div>
            <div className="floating-bg-icon" style={{ position: 'absolute', bottom: '15%', left: '12%', animation: 'floatReverse 8s ease-in-out infinite', opacity: 0.12, pointerEvents: 'none' }}>
                <Calendar size={60} color={accentColor} />
            </div>
            <div className="floating-bg-icon" style={{ position: 'absolute', bottom: '20%', right: '12%', animation: 'floatSlow 10s ease-in-out infinite', opacity: 0.15, pointerEvents: 'none' }}>
                <Sparkles size={64} color={accentColor} />
            </div>
            <div className="floating-bg-icon" style={{ position: 'absolute', top: '45%', left: '5%', animation: 'floatSlow 6s ease-in-out infinite', opacity: 0.1, pointerEvents: 'none' }}>
                <Heart size={44} color={accentColor} />
            </div>

            {/* Rising Particle Stars */}
            <div className="floating-particle" style={{ left: '15%', width: '12px', height: '12px', animationDuration: '12s', animationDelay: '0s' }} />
            <div className="floating-particle" style={{ left: '35%', width: '8px', height: '8px', animationDuration: '16s', animationDelay: '3s' }} />
            <div className="floating-particle" style={{ left: '65%', width: '10px', height: '10px', animationDuration: '14s', animationDelay: '1s' }} />
            <div className="floating-particle" style={{ left: '85%', width: '14px', height: '14px', animationDuration: '18s', animationDelay: '5s' }} />

            {/* Status Pill Badge */}
            <div style={{
                zIndex: 10,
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
                <Wrench size={14} color={accentColor} />
                <span>Scheduled Maintenance • Underway</span>
            </div>

            {/* Massive 503 Header with Event Light Glow */}
            <h1 style={{
                zIndex: 10,
                fontSize: 'clamp(5rem, 15vw, 11rem)',
                fontWeight: 900,
                lineHeight: 0.85,
                margin: '0 0 1.25rem 0',
                fontFamily: 'Cormorant Garamond, serif',
                background: `linear-gradient(180deg, var(--text-primary, #ffffff) 20%, ${accentColor} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.03em',
                filter: 'drop-shadow(0 15px 35px var(--accent-soft-border))'
            }}>
                503
            </h1>

            {/* Main Headline */}
            <h2 style={{
                zIndex: 10,
                color: '#fcfbfa',
                fontSize: 'clamp(1.4rem, 4vw, 2.5rem)',
                fontWeight: 700,
                margin: '0 0 1rem 0',
                letterSpacing: '-0.01em',
                fontFamily: 'Cormorant Garamond, serif'
            }}>
                We'll Be Right Back
            </h2>

            <p style={{
                zIndex: 10,
                color: '#aaa9a5',
                fontSize: 'clamp(0.88rem, 2vw, 1.05rem)',
                lineHeight: 1.65,
                maxWidth: '580px',
                margin: '0 auto 2.25rem auto'
            }}>
                {formattedMessage}
            </p>

            {/* Action Buttons */}
            <div style={{ zIndex: 10 }}>
                <button
                    onClick={() => window.location.reload()}
                    className="btn-refresh"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.9rem 2.2rem',
                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                        color: 'var(--btn-primary-text, #ffffff)',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        boxShadow: '0 8px 30px var(--accent-soft-border)',
                        outline: 'none'
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 12px 35px var(--accent-soft-border)';
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.transform = 'translateY(0px)';
                        e.currentTarget.style.boxShadow = '0 8px 30px var(--accent-soft-border)';
                    }}
                >
                    <span className="refresh-icon" style={{ display: 'inline-block' }}>
                        <RefreshCw size={15} />
                    </span>
                    <span>Refresh Site</span>
                </button>
            </div>

            {/* Footer Brand Info */}
            <div style={{
                zIndex: 10,
                marginTop: '5rem',
                fontSize: '0.75rem',
                color: 'rgba(252, 251, 250, 0.35)',
                fontWeight: 400,
                letterSpacing: '0.05em'
            }}>
                © {new Date().getFullYear()} {siteName}. All Rights Reserved.
            </div>
        </div>
    );
}
