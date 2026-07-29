import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Wrench, RefreshCw } from 'lucide-react';

export default function Error503({ message }) {
    const { settings } = usePage().props;
    const accentColor = settings?.primary_color || '#c5a880';
    const siteName = settings?.site_name || 'Lumira Media';

    const formattedMessage = message || 'Our website is currently undergoing scheduled maintenance to upgrade systems and improve performance. We will be back online shortly.';

    return (
        <div style={{
            minHeight: '100vh',
            width: '100vw',
            background: '#0d0b09',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            fontFamily: 'Montserrat, sans-serif',
            color: '#fcfbfa',
            boxSizing: 'border-box',
            padding: '2rem'
        }}>
            <Head title="Scheduled Maintenance | Lumira" />

            {/* CSS Styles injection */}
            <style>{`
                @keyframes floatBlob1 {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.95); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                @keyframes floatBlob2 {
                    0% { transform: translate(0px, 0px) scale(1.1); }
                    50% { transform: translate(-40px, 40px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1.1); }
                }
                @keyframes spinPulse {
                    0% { transform: rotate(0deg) scale(1); filter: drop-shadow(0 0 10px rgba(197, 168, 128, 0.4)); }
                    50% { transform: rotate(180deg) scale(1.08); filter: drop-shadow(0 0 25px rgba(197, 168, 128, 0.85)); }
                    100% { transform: rotate(360deg) scale(1); filter: drop-shadow(0 0 10px rgba(197, 168, 128, 0.4)); }
                }
                @keyframes cardPulse {
                    0% { border-color: rgba(197, 168, 128, 0.15); box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
                    50% { border-color: rgba(197, 168, 128, 0.35); box-shadow: 0 25px 60px rgba(197, 168, 128, 0.08); }
                    100% { border-color: rgba(197, 168, 128, 0.15); box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
                }
                @keyframes spinFast {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .btn-refresh:hover .refresh-icon {
                    animation: spinFast 1.2s linear infinite;
                }
            `}</style>

            {/* Ambient Background Lights */}
            <div style={{
                position: 'absolute',
                top: '-10%',
                left: '-10%',
                width: '50vw',
                height: '50vw',
                background: `radial-gradient(circle, rgba(197, 168, 128, 0.12) 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(80px)',
                animation: 'floatBlob1 15s ease-in-out infinite',
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '-10%',
                right: '-10%',
                width: '50vw',
                height: '50vw',
                background: `radial-gradient(circle, rgba(177, 97, 67, 0.1) 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(80px)',
                animation: 'floatBlob2 18s ease-in-out infinite',
                pointerEvents: 'none'
            }} />

            {/* Centered Glassmorphic Card */}
            <div style={{
                zIndex: 10,
                width: '100%',
                maxWidth: '520px',
                background: 'rgba(22, 19, 16, 0.72)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                borderRadius: '28px',
                border: '1px solid rgba(197, 168, 128, 0.15)',
                padding: '3.5rem 2.5rem',
                textAlign: 'center',
                boxSizing: 'border-box',
                animation: 'cardPulse 8s ease-in-out infinite'
            }}>
                {/* Rotating Glowing Icon Ring */}
                <div style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '50%',
                    background: 'rgba(197, 168, 128, 0.08)',
                    border: `1.5px dashed ${accentColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 2rem auto',
                    animation: 'spinPulse 12s linear infinite'
                }}>
                    {/* Wrench icon stays centered and stable */}
                    <div style={{ transform: 'none' }}>
                        <Wrench size={32} color={accentColor} />
                    </div>
                </div>

                {/* Status tag */}
                <div style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: accentColor,
                    letterSpacing: '0.25em',
                    textTransform: 'uppercase',
                    marginBottom: '1rem',
                    fontFamily: 'Montserrat, sans-serif'
                }}>
                    Scheduled Maintenance
                </div>

                {/* Title */}
                <h1 style={{
                    fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
                    fontWeight: 500,
                    margin: '0 0 1rem 0',
                    color: '#fcfbfa',
                    fontFamily: 'Cormorant Garamond, serif',
                    fontStyle: 'italic',
                    lineHeight: 1.2
                }}>
                    Refining Our Experience
                </h1>

                {/* Subtitle Message */}
                <p style={{
                    color: 'rgba(252, 251, 250, 0.68)',
                    fontSize: '0.92rem',
                    lineHeight: 1.8,
                    margin: '0 auto 2.5rem auto',
                    fontWeight: 300
                }}>
                    {formattedMessage}
                </p>

                {/* Divider */}
                <div style={{
                    width: '60px',
                    height: '1px',
                    background: `linear-gradient(to right, transparent, ${accentColor}, transparent)`,
                    margin: '0 auto 2.5rem auto'
                }} />

                {/* Action Buttons */}
                <div>
                    <button
                        onClick={() => window.location.reload()}
                        className="btn-refresh"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.9rem 2.2rem',
                            background: accentColor,
                            color: '#0d0b09',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            boxShadow: `0 8px 30px rgba(197, 168, 128, 0.25)`,
                            outline: 'none'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = `0 12px 35px rgba(197, 168, 128, 0.45)`;
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'translateY(0px)';
                            e.currentTarget.style.boxShadow = `0 8px 30px rgba(197, 168, 128, 0.25)`;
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
                    marginTop: '3.5rem',
                    fontSize: '0.75rem',
                    color: 'rgba(252, 251, 250, 0.35)',
                    fontWeight: 400,
                    letterSpacing: '0.05em'
                }}>
                    © {new Date().getFullYear()} {siteName}. All Rights Reserved.
                </div>
            </div>
        </div>
    );
}
