import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ShieldAlert, ArrowLeft, Home, Search, Compass } from 'lucide-react';

const ACCENT = '#c5a880';

export default function Error404({ status, message }) {
    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at 50% 30%, #1c1c18 0%, #0d0d0c 70%)',
            color: '#fcfbfa',
            fontFamily: 'var(--font-body, system-ui, sans-serif)',
            padding: '2rem',
            boxSizing: 'border-box'
        }}>
            <Head title="404 - Page Not Found" />

            <div style={{
                maxWidth: '520px',
                width: '100%',
                textAlign: 'center',
                background: 'rgba(20, 20, 18, 0.75)',
                border: '1px solid rgba(197, 168, 128, 0.25)',
                borderRadius: '16px',
                padding: '3.5rem 2.5rem',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4)'
            }}>
                {/* Icon Badge */}
                <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'rgba(197, 168, 128, 0.12)',
                    border: '1px solid rgba(197, 168, 128, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem auto'
                }}>
                    <Compass size={32} color={ACCENT} />
                </div>

                {/* 404 Big Title */}
                <h1 style={{
                    fontSize: '4.5rem',
                    fontWeight: 900,
                    margin: '0 0 0.5rem 0',
                    lineHeight: 1,
                    fontFamily: 'var(--font-title, "Cormorant Garamond", serif)',
                    color: ACCENT,
                    letterSpacing: '0.04em'
                }}>
                    404
                </h1>

                <h2 style={{
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    marginBottom: '0.75rem',
                    color: '#ffffff',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase'
                }}>
                    Page Not Found
                </h2>

                <p style={{
                    color: '#a0a09a',
                    fontSize: '0.9rem',
                    lineHeight: 1.6,
                    marginBottom: '2rem'
                }}>
                    {message || 'The page you are looking for might have been moved, removed, or is protected under security policies.'}
                </p>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link
                        href="/"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.75rem 1.4rem',
                            background: ACCENT,
                            color: '#111110',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            letterSpacing: '0.04em',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            boxShadow: '0 4px 14px rgba(197, 168, 128, 0.3)'
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <Home size={16} /> Return Home
                    </Link>

                    <Link
                        href="/contact"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.75rem 1.4rem',
                            background: 'transparent',
                            color: '#e0dfdb',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.borderColor = ACCENT;
                            e.currentTarget.style.color = ACCENT;
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                            e.currentTarget.style.color = '#e0dfdb';
                        }}
                    >
                        Contact Support
                    </Link>
                </div>
            </div>
        </div>
    );
}
