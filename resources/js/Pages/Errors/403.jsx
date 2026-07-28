import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ShieldAlert, Lock, Home, ArrowLeft } from 'lucide-react';

const ACCENT = '#c5a880';

export default function Error403({ status, message }) {
    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at 50% 30%, #1f1b14 0%, #0d0d0c 70%)',
            color: '#fcfbfa',
            fontFamily: 'var(--font-body, system-ui, sans-serif)',
            padding: '2rem',
            boxSizing: 'border-box'
        }}>
            <Head title="403 - Access Forbidden" />

            <div style={{
                maxWidth: '520px',
                width: '100%',
                textAlign: 'center',
                background: 'rgba(20, 20, 18, 0.75)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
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
                    background: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem auto'
                }}>
                    <Lock size={30} color="#ef4444" />
                </div>

                {/* 403 Big Title */}
                <h1 style={{
                    fontSize: '4.5rem',
                    fontWeight: 900,
                    margin: '0 0 0.5rem 0',
                    lineHeight: 1,
                    fontFamily: 'var(--font-title, "Cormorant Garamond", serif)',
                    color: '#ef4444',
                    letterSpacing: '0.04em'
                }}>
                    403
                </h1>

                <h2 style={{
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    marginBottom: '0.75rem',
                    color: '#ffffff',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase'
                }}>
                    Access Forbidden
                </h2>

                <p style={{
                    color: '#a0a09a',
                    fontSize: '0.9rem',
                    lineHeight: 1.6,
                    marginBottom: '2rem'
                }}>
                    {message || 'You do not have administrative permissions to view this resource. Access has been logged for security.'}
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
                </div>
            </div>
        </div>
    );
}
