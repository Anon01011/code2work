import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Terminal } from 'lucide-react';
import ThemeProvider from '@/Components/ThemeProvider';
import { getSiteName } from '@/lib/branding';

export default function GuestLayout({ children, portalLabel = 'Student & Academy Portal' }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);

    return (
        <div className="auth-wrapper" style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem 1rem',
            background: 'var(--hero-surface, linear-gradient(135deg, #0f172a 0%, #134e4a 100%))',
        }}>
            <ThemeProvider />

            <div style={{ marginBottom: '1.5rem' }}>
                <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                    {settings?.header_logo ? (
                        <img
                            src={settings.header_logo}
                            alt={siteName}
                            style={{ maxHeight: '46px', maxWidth: '210px', objectFit: 'contain' }}
                        />
                    ) : (
                        <>
                            <div style={{
                                width: '44px', height: '44px', borderRadius: '11px',
                                background: 'var(--brand-gradient)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#ffffff', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
                            }}>
                                <Terminal size={22} strokeWidth={2.5} />
                            </div>
                            <div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '0.06em', color: '#ffffff', fontFamily: 'var(--font-title)' }}>
                                    {siteName}
                                </div>
                                <div style={{ fontSize: '0.62rem', color: '#cbd5e1', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>
                                    {portalLabel}
                                </div>
                            </div>
                        </>
                    )}
                </Link>
            </div>

            <div className="auth-card card" style={{
                width: '100%',
                maxWidth: '460px',
                background: 'var(--bg-card, #ffffff)',
                border: '1px solid var(--border-color, #e2e8f0)',
                borderRadius: '16px',
                padding: '2.25rem',
                boxShadow: '0 25px 60px rgba(2, 6, 23, 0.45)',
                color: 'var(--text-primary)',
            }}>
                {children}
            </div>
        </div>
    );
}
