import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Lock, Home, ShieldAlert, KeyRound, Sparkles } from 'lucide-react';

const ACCENT = '#c5a880';

export default function Error403({ status, message }) {
    const formattedMessage = (!message || message.includes('Access denied'))
        ? 'You do not have administrative credentials or permission to access this protected area.'
        : message;

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#0c0c0b',
            color: '#fcfbfa',
            fontFamily: 'var(--font-body, system-ui, -apple-system, sans-serif)',
            position: 'relative',
            overflow: 'hidden',
            boxSizing: 'border-box'
        }}>
            <Head title="403 - Access Forbidden | Lumira" />

            {/* Background Red Glow */}
            <div style={{
                position: 'absolute',
                top: '-20%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '1000px',
                height: '700px',
                background: 'radial-gradient(circle at 50% 30%, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.03) 50%, rgba(0,0,0,0) 80%)',
                pointerEvents: 'none'
            }} />

            {/* Top Header Navigation */}
            <header style={{
                padding: '1.75rem 3rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                backdropFilter: 'blur(10px)',
                position: 'relative',
                zIndex: 20
            }}>
                <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '8px',
                        background: ACCENT,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#111',
                        fontWeight: 900,
                        fontSize: '1.1rem'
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
                    <Link href="/" style={{ color: '#b5b5af', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500 }}>Home</Link>
                    <Link href="/events" style={{ color: '#b5b5af', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500 }}>Events</Link>
                    <Link href="/contact" style={{ color: '#b5b5af', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500 }}>Contact</Link>
                </nav>
            </header>

            {/* Main Full Page Hero Content */}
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
                maxWidth: '800px',
                margin: '0 auto',
                width: '100%',
                boxSizing: 'border-box'
            }}>
                {/* Status Pill */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.4rem 1rem',
                    borderRadius: '50px',
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    color: '#f87171',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginBottom: '1.5rem'
                }}>
                    <Lock size={13} color="#f87171" />
                    <span>Error Code 403 • Access Restricted</span>
                </div>

                {/* Massive 403 Number Title */}
                <h1 style={{
                    fontSize: 'clamp(5rem, 15vw, 11rem)',
                    fontWeight: 900,
                    lineHeight: 0.9,
                    margin: '0 0 1.5rem 0',
                    fontFamily: 'var(--font-title, "Cormorant Garamond", serif)',
                    background: 'linear-gradient(180deg, #ffffff 30%, #f87171 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.02em'
                }}>
                    403
                </h1>

                {/* Headline */}
                <h2 style={{
                    fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
                    fontWeight: 700,
                    color: '#ffffff',
                    margin: '0 0 1rem 0'
                }}>
                    Restricted Access Area
                </h2>

                <p style={{
                    color: '#9e9e96',
                    fontSize: '1.05rem',
                    lineHeight: 1.7,
                    maxWidth: '540px',
                    margin: '0 auto 2.5rem auto'
                }}>
                    {formattedMessage}
                </p>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link
                        href="/"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.85rem 1.75rem',
                            background: ACCENT,
                            color: '#111110',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            boxShadow: '0 4px 18px rgba(197, 168, 128, 0.35)'
                        }}
                    >
                        <Home size={16} /> Return To Home
                    </Link>

                    <Link
                        href="/login"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.85rem 1.5rem',
                            background: 'rgba(255, 255, 255, 0.05)',
                            color: '#e5e5e0',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: '0.88rem'
                        }}
                    >
                        <KeyRound size={15} /> Sign In
                    </Link>
                </div>
            </main>

            {/* Bottom Footer Bar */}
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
