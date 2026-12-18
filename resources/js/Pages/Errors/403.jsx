import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { Lock, Home, KeyRound, Sparkles } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { pageTitle } from '@/lib/branding';

export default function Error403({ status, message }) {
    const { settings } = usePage().props;
    const accentColor = settings?.primary_color || 'var(--accent-gold, #ff0000)';

    const formattedMessage = (!message || message.includes('Access denied'))
        ? 'You do not have administrative credentials or permission to access this protected area.'
        : message;

    return (
        <PublicLayout>
            <Head title={pageTitle('403 - Access Forbidden', settings)} />

            <div style={{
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
                {/* Status Pill */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.45rem 1.1rem',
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

                {/* Massive 403 Header */}
                <h1 style={{
                    fontSize: 'clamp(6rem, 16vw, 12rem)',
                    fontWeight: 900,
                    lineHeight: 0.85,
                    margin: '0 0 1.25rem 0',
                    fontFamily: 'var(--font-title, "Cormorant Garamond", serif)',
                    background: 'linear-gradient(180deg, var(--text-primary, #ffffff) 30%, #f87171 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.03em'
                }}>
                    403
                </h1>

                {/* Headline */}
                <h2 style={{
                    fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
                    fontWeight: 700,
                    margin: '0 0 1rem 0'
                }}>
                    Restricted Access Area
                </h2>

                <p style={{
                    color: 'var(--text-secondary, #9e9e96)',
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
                            background: 'var(--btn-primary-bg, var(--accent-gold))',
                            color: 'var(--btn-primary-text, #ffffff)',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            boxShadow: '0 4px 18px var(--accent-soft-border)'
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
                            color: 'inherit',
                            border: '1px solid var(--border-color, rgba(255, 255, 255, 0.15))',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: '0.88rem'
                        }}
                    >
                        <KeyRound size={15} /> Sign In
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
