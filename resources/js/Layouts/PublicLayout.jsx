import React, { useState, useEffect, useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, Edit3, Plus, LogOut, User, Sparkles,
    Sliders, Layers, Menu, X, ChevronDown, Mail, Phone,
    Share2, Globe, Heart, MapPin, ArrowRight, ExternalLink
} from 'lucide-react';

import BlockRenderer from '@/Components/BlockRenderer';

export default function PublicLayout({ children, page }) {
    const { settings, menus, flash, auth, headerPageId, footerPageId, headerBlocks, footerBlocks, headerWrapperStyles, footerWrapperStyles } = usePage().props;
    const { url } = usePage();
    const [showFlash, setShowFlash] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const headerRef = useRef(null);

    const initialTheme = () => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('lumira_theme');
            if (stored) return stored;
        }
        return settings?.site_theme || 'light';
    };
    const [themeMode, setThemeMode] = useState(initialTheme);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', themeMode);
        localStorage.setItem('lumira_theme', themeMode);
    }, [themeMode]);

    useEffect(() => {
        if (settings?.site_theme) {
            setThemeMode(settings.site_theme);
        }
    }, [settings?.site_theme]);

    const dynamicThemeStyles = `
        :root {
            ${settings?.primary_color ? `--accent-gold: ${settings.primary_color}; --color-primary: ${settings.primary_color};` : ''}
            ${settings?.global_text_color ? `--text-primary: ${settings.global_text_color};` : ''}
            ${settings?.global_heading_color ? `--font-title-color: ${settings.global_heading_color};` : ''}
            ${settings?.global_button_bg ? `--btn-primary-bg: ${settings.global_button_bg};` : ''}
            ${settings?.global_button_text ? `--btn-primary-text: ${settings.global_button_text};` : ''}
            ${settings?.global_bg_color ? `--bg-primary: ${settings.global_bg_color};` : ''}
            ${settings?.h1_size ? `--h1-font-size: ${settings.h1_size};` : ''}
            ${settings?.h2_size ? `--h2-font-size: ${settings.h2_size};` : ''}
            ${settings?.h3_size ? `--h3-font-size: ${settings.h3_size};` : ''}
            ${settings?.h4_size ? `--h4-font-size: ${settings.h4_size};` : ''}
            ${settings?.h5_size ? `--h5-font-size: ${settings.h5_size};` : ''}
            ${settings?.h6_size ? `--h6-font-size: ${settings.h6_size};` : ''}
        }
        h1, .h1 { font-size: var(--h1-font-size, 2.5rem); color: var(--font-title-color, inherit); }
        h2, .h2, .section-title { font-size: var(--h2-font-size, 2rem); color: var(--font-title-color, inherit); }
        h3, .h3 { font-size: var(--h3-font-size, 1.5rem); color: var(--font-title-color, inherit); }
        h4, .h4 { font-size: var(--h4-font-size, 1.25rem); color: var(--font-title-color, inherit); }
        h5, .h5 { font-size: var(--h5-font-size, 1.1rem); color: var(--font-title-color, inherit); }
        h6, .h6 { font-size: var(--h6-font-size, 1.0rem); color: var(--font-title-color, inherit); }
        .btn-primary { background: var(--btn-primary-bg, var(--accent-gold, #b8860b)) !important; color: var(--btn-primary-text, #ffffff) !important; }
    `;



    const currentPage = page || usePage().props.page;
    const siteName = settings?.site_name || 'Lumira Media';
    const siteTagline = settings?.site_tagline || 'Visuals That Elevate';
    const email = settings?.contact_email || 'hello@lumiramedia.com';
    const phone = settings?.contact_phone || '+1 (800) 555-0199';
    const address = settings?.address || 'New York, NY 10001';

    const headerMenuItems = menus?.header || [
        { label: 'Home', url: '/' },
        { label: 'About Us', url: '/about' },
        { label: 'Events', url: '/events' },
        { label: 'Contact', url: '/contact' },
    ];

    const footerMenuItems = menus?.footer || [
        { label: 'Home', url: '/' },
        { label: 'About Us', url: '/about' },
        { label: 'Events Portfolio', url: '/events' },
        { label: 'Get in Touch', url: '/contact' },
    ];

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    // Close mobile menu on route change
    useEffect(() => { setMobileOpen(false); }, [url]);

    const isActive = (itemUrl) => url === itemUrl || (itemUrl !== '/' && url.startsWith(itemUrl));

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-primary, #fcfbfa)', color: 'var(--text-primary, #1a1a18)', fontFamily: 'var(--font-body)' }}>
            <style>{dynamicThemeStyles}</style>

            {/* ─── WordPress-Style Admin Toolbar ─── */}
            {auth?.user && (
                <div style={{
                    height: '38px', backgroundColor: '#1a1c20', color: '#f0f6fc',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 1.25rem', fontSize: '0.78rem', fontWeight: 500,
                    position: 'sticky', top: 0, zIndex: 99999,
                    borderBottom: '1px solid #2c3338', gap: '1rem',
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', overflow: 'hidden' }}>
                        <Link href="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#c5a880', textDecoration: 'none', fontWeight: 700, fontSize: '0.82rem', flexShrink: 0 }}>
                            <Sparkles size={14} color="#c5a880" /><span>Lumira Admin</span>
                        </Link>
                        <div style={{ height: '14px', width: '1px', backgroundColor: '#3c434a', flexShrink: 0 }} />
                        {currentPage?.id ? (
                            <>
                                <a href={`/admin/pages/${currentPage.id}/edit`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fff', textDecoration: 'none' }}>
                                    <Edit3 size={13} color="#4ade80" /><span style={{ fontWeight: 600 }}>Edit Page ↗</span>
                                </a>
                                <div style={{ height: '14px', width: '1px', backgroundColor: '#3c434a', flexShrink: 0 }} />
                                <Link href="/admin/menus" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#60a5fa', textDecoration: 'none' }}>
                                    <Sliders size={13} color="#60a5fa" /><span style={{ fontWeight: 600 }}>Manage Menus ↗</span>
                                </Link>
                                <div style={{ height: '14px', width: '1px', backgroundColor: '#3c434a', flexShrink: 0 }} />
                                <Link href="/admin/settings" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#f59e0b', textDecoration: 'none' }}>
                                    <Sparkles size={13} color="#f59e0b" /><span style={{ fontWeight: 600 }}>Site Settings ↗</span>
                                </Link>
                            </>
                        ) : (
                            <Link href="/admin/pages" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#d0d7de', textDecoration: 'none' }}>
                                <Layers size={13} /><span>Pages</span>
                            </Link>
                        )}
                        <div style={{ height: '14px', width: '1px', backgroundColor: '#3c434a', flexShrink: 0 }} />
                        <Link href="/admin/pages/create" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#d0d7de', textDecoration: 'none' }}>
                            <Plus size={13} /><span>New Page</span>
                        </Link>
                        <Link href="/admin/menus" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#d0d7de', textDecoration: 'none' }}>
                            <Sliders size={13} /><span>Menus</span>
                        </Link>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
                        <span style={{ color: '#8c8f94', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <User size={12} /> <strong style={{ color: '#fff' }}>{auth.user.name}</strong>
                        </span>
                        <Link href="/logout" method="post" as="button" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.75rem' }}>
                            <LogOut size={12} /> Log Out
                        </Link>
                    </div>
                </div>
            )}

            {/* ─── Static Luxury Header ─── */}
            {!currentPage?.hide_header && (
                <header ref={headerRef} style={{
                    position: 'sticky',
                    top: auth?.user ? '38px' : '0',
                    zIndex: 9000,
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    backgroundColor: scrolled ? 'rgba(18, 18, 16, 0.96)' : 'rgba(18, 18, 16, 0.92)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    borderBottom: '1px solid rgba(197, 168, 128, 0.18)',
                    boxShadow: scrolled ? '0 10px 30px rgba(0,0,0,0.5)' : 'none',
                }}>
                    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '76px' }}>

                        {/* Column 1: Brand Logo (Left) */}
                        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.7rem', flexShrink: 0 }}>
                            {settings?.header_logo ? (
                                <img src={settings.header_logo} alt={siteName} style={{ maxHeight: '42px', objectFit: 'contain' }} />
                            ) : (
                                <>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '8px',
                                        background: 'linear-gradient(135deg, #c5a880 0%, #8c734b 100%)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: 900, fontSize: '1.2rem', color: '#111110',
                                        fontFamily: 'var(--font-title)', letterSpacing: '-0.02em',
                                        boxShadow: '0 4px 14px rgba(197, 168, 128, 0.3)',
                                    }}>L</div>
                                    <div>
                                        <div style={{ fontSize: '0.98rem', fontWeight: 800, letterSpacing: '0.18em', color: '#ffffff', fontFamily: 'var(--font-title)', lineHeight: 1 }}>
                                            LUMIRA <span style={{ color: '#c5a880' }}>MEDIA</span>
                                        </div>
                                        <div style={{ fontSize: '0.6rem', color: '#c5a880', letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: '2px', fontWeight: 600 }}>
                                            {siteTagline}
                                        </div>
                                    </div>
                                </>
                            )}
                        </Link>

                        {/* Column 2: Navigation Links (Center) */}
                        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }} className="desktop-nav-menu" aria-label="Main navigation">
                            {headerMenuItems.map((item, idx) => {
                                const active = isActive(item.url);
                                return (
                                    <Link
                                        key={idx}
                                        href={item.url}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            fontSize: '0.82rem',
                                            fontWeight: 600,
                                            letterSpacing: '0.06em',
                                            textTransform: 'uppercase',
                                            color: active ? '#c5a880' : '#ffffff',
                                            textDecoration: 'none',
                                            borderRadius: '4px',
                                            transition: 'all 0.2s ease',
                                            position: 'relative',
                                            opacity: active ? 1 : 0.88,
                                            borderBottom: active ? '2px solid #c5a880' : '2px solid transparent',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.color = '#c5a880'; e.currentTarget.style.opacity = '1'; e.currentTarget.style.background = 'rgba(197, 168, 128, 0.08)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.color = active ? '#c5a880' : '#ffffff'; e.currentTarget.style.opacity = active ? '1' : '0.88'; e.currentTarget.style.background = 'transparent'; }}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Column 3: Actions & CTA Button (Right) */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="desktop-nav-actions">
                            {auth?.user && (
                                <Link href="/admin" style={{
                                    padding: '0.45rem 1rem',
                                    background: 'rgba(197, 168, 128, 0.12)',
                                    border: '1px solid rgba(197, 168, 128, 0.4)',
                                    color: '#c5a880', borderRadius: '4px',
                                    fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.06em',
                                    textTransform: 'uppercase', textDecoration: 'none',
                                    transition: 'all 0.2s',
                                }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(197, 168, 128, 0.25)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(197, 168, 128, 0.12)'; }}
                                >
                                    Dashboard
                                </Link>
                            )}

                            <Link href="/contact" style={{
                                padding: '0.48rem 1.25rem',
                                background: '#c5a880',
                                color: '#111110', borderRadius: '4px',
                                fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em',
                                textTransform: 'uppercase', textDecoration: 'none',
                                boxShadow: '0 4px 14px rgba(197, 168, 128, 0.25)',
                                transition: 'transform 0.2s, box-shadow 0.2s, background 0.2s',
                                display: 'flex', alignItems: 'center', gap: '0.35rem'
                            }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.background = '#d8b990'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(197, 168, 128, 0.4)'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = '#c5a880'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(197, 168, 128, 0.25)'; }}
                            >
                                Book Now <ArrowRight size={13} />
                            </Link>

                            {/* Mobile Hamburger Button */}
                            <button
                                onClick={() => setMobileOpen(v => !v)}
                                aria-label="Toggle mobile menu"
                                style={{
                                    display: 'none',
                                    background: 'transparent', border: '1px solid rgba(197, 168, 128, 0.4)',
                                    color: '#c5a880', borderRadius: '4px', padding: '0.4rem',
                                    cursor: 'pointer', transition: 'all 0.2s',
                                }}
                                className="mobile-menu-toggle"
                            >
                                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Dropdown Drawer */}
                    <div style={{
                        maxHeight: mobileOpen ? '500px' : '0',
                        overflow: 'hidden',
                        transition: 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                        background: '#121210',
                        borderTop: mobileOpen ? '1px solid rgba(197,168,128,0.18)' : 'none',
                    }}>
                        <div style={{ padding: '1rem 2rem 1.5rem' }}>
                            {headerMenuItems.map((item, idx) => (
                                <Link
                                    key={idx}
                                    href={item.url}
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '0.9rem 0',
                                        color: isActive(item.url) ? '#c5a880' : '#ffffff',
                                        textDecoration: 'none',
                                        fontSize: '0.95rem', fontWeight: 600,
                                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                                        transition: 'color 0.2s',
                                    }}
                                >
                                    {item.label}
                                    <ArrowRight size={15} style={{ opacity: 0.5 }} />
                                </Link>
                            ))}
                            <Link href="/contact" style={{
                                marginTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                padding: '0.75rem', background: '#c5a880',
                                color: '#111110', borderRadius: '4px', fontWeight: 700, fontSize: '0.85rem',
                                textTransform: 'uppercase', letterSpacing: '0.06em', textDecoration: 'none',
                            }}>
                                Book Now <ArrowRight size={14} />
                            </Link>
                        </div>
                    </div>
                </header>
            )}

            {/* ─── Flash Messages ─── */}
            {showFlash && (flash?.success || flash?.error) && (
                <div style={{
                    position: 'fixed', top: auth?.user ? '110px' : '80px', right: '1.5rem',
                    zIndex: 9999, maxWidth: '420px', width: '90%',
                }}>
                    <div style={{
                        padding: '0.9rem 1.25rem',
                        background: flash.success ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                        border: `1px solid ${flash.success ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                        borderRadius: '10px', color: flash.success ? '#4ade80' : '#f87171',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem',
                        backdropFilter: 'blur(12px)', boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                        fontSize: '0.88rem', fontWeight: 500,
                        animation: 'elemSlideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                    }}>
                        <span>{flash.success || flash.error}</span>
                        <button onClick={() => setShowFlash(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', opacity: 0.7, fontSize: '1.1rem', lineHeight: 1, padding: '0 0.2rem' }}>×</button>
                    </div>
                </div>
            )}

            {/* ─── Main Content ─── */}
            <main style={{ flex: 1 }}>
                {children}
            </main>

            {/* ─── Static Luxury Footer ─── */}
            {!currentPage?.hide_footer && (
                <footer style={{
                    background: 'linear-gradient(180deg, #0e0d0b 0%, #080807 100%)',
                    borderTop: '1px solid rgba(197, 168, 128, 0.15)',
                    paddingTop: '4.5rem',
                    color: '#aaa9a5',
                }}>
                    {/* Footer Top Grid */}
                    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem 3.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2.5rem 3rem' }}>

                        {/* Column 1: Brand Column */}
                        <div style={{ gridColumn: 'span 1' }}>
                            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                {settings?.footer_logo ? (
                                    <img src={settings.footer_logo} alt={siteName} style={{ maxHeight: '38px', objectFit: 'contain' }} />
                                ) : (
                                    <>
                                        <div style={{
                                            width: '36px', height: '36px', borderRadius: '7px',
                                            background: 'linear-gradient(135deg, #c5a880, #8c734b)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 900, fontSize: '1.1rem', color: '#111110',
                                            fontFamily: 'var(--font-title)',
                                        }}>L</div>
                                        <div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 800, letterSpacing: '0.18em', color: '#ffffff', fontFamily: 'var(--font-title)' }}>
                                                LUMIRA <span style={{ color: '#c5a880' }}>MEDIA</span>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                            <p style={{ color: '#888885', fontSize: '0.88rem', lineHeight: 1.75, marginBottom: '1.5rem', maxWidth: '270px' }}>
                                {settings?.footer_description || 'Creating dynamic visual productions and premium experiences that engage, captivate, and elevate your brand.'}
                            </p>

                            {/* Social Links */}
                            {settings?.show_footer_social !== '0' && (
                                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                                    {[
                                        {
                                            icon: (
                                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M18 2h-3a5 5 0 0 0 -5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                                                </svg>
                                            ),
                                            href: settings?.facebook_link || '#',
                                            show: settings?.show_facebook_footer !== '0',
                                            title: 'Facebook'
                                        },
                                        {
                                            icon: (
                                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                                </svg>
                                            ),
                                            href: settings?.instagram_link || '#',
                                            show: settings?.show_instagram_footer !== '0',
                                            title: 'Instagram'
                                        },
                                        {
                                            icon: (
                                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                                                    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                                                </svg>
                                            ),
                                            href: settings?.youtube_link || '#',
                                            show: settings?.show_youtube_footer !== '0',
                                            title: 'YouTube'
                                        },
                                        {
                                            icon: (
                                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                                                    <rect x="2" y="9" width="4" height="12" />
                                                    <circle cx="4" cy="4" r="2" />
                                                </svg>
                                            ),
                                            href: settings?.linkedin_link || '#',
                                            show: settings?.show_linkedin_footer !== '0',
                                            title: 'LinkedIn'
                                        },
                                        ...(settings?.twitter_link ? [
                                            {
                                                icon: (
                                                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
                                                    </svg>
                                                ),
                                                href: settings.twitter_link,
                                                show: settings?.show_twitter_footer !== '0',
                                                title: 'Twitter'
                                            }
                                        ] : []),
                                    ].filter(item => item.show).map(({ icon, href, title }) => (
                                        <a key={title} href={href} target="_blank" rel="noopener noreferrer" aria-label={title} title={title} style={{
                                            width: '36px', height: '36px', borderRadius: '6px',
                                            border: '1px solid rgba(197,168,128,0.2)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: '#aaa9a5', transition: 'all 0.25s',
                                            textDecoration: 'none',
                                        }}
                                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(197,168,128,0.12)'; e.currentTarget.style.color = '#c5a880'; e.currentTarget.style.borderColor = 'rgba(197,168,128,0.5)'; }}
                                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#aaa9a5'; e.currentTarget.style.borderColor = 'rgba(197,168,128,0.2)'; }}
                                        >
                                            {icon}
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Column 2: Navigation */}
                        <div>
                            <h4 style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c5a880', marginBottom: '1.25rem', fontFamily: 'var(--font-body)' }}>
                                Quick Navigation
                            </h4>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                {footerMenuItems.map((item, idx) => (
                                    <li key={idx}>
                                        <Link href={item.url} style={{
                                            color: '#888885', fontSize: '0.9rem', textDecoration: 'none',
                                            display: 'flex', alignItems: 'center', gap: '0.4rem',
                                            transition: 'color 0.2s',
                                        }}
                                            onMouseEnter={e => { e.currentTarget.style.color = '#c5a880'; }}
                                            onMouseLeave={e => { e.currentTarget.style.color = '#888885'; }}
                                        >
                                            <ArrowRight size={13} style={{ opacity: 0.5, color: '#c5a880' }} />
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 3: Contact */}
                        <div>
                            <h4 style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c5a880', marginBottom: '1.25rem', fontFamily: 'var(--font-body)' }}>
                                Get in Touch
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                                <a href={`mailto:${email}`} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', color: '#888885', textDecoration: 'none', fontSize: '0.88rem', transition: 'color 0.2s', lineHeight: 1.5 }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#c5a880'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#888885'}
                                >
                                    <Mail size={15} style={{ marginTop: '2px', flexShrink: 0, color: '#c5a880' }} />
                                    {email}
                                </a>
                                <a href={`tel:${phone}`} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', color: '#888885', textDecoration: 'none', fontSize: '0.88rem', transition: 'color 0.2s', lineHeight: 1.5 }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#c5a880'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#888885'}
                                >
                                    <Phone size={15} style={{ marginTop: '2px', flexShrink: 0, color: '#c5a880' }} />
                                    {phone}
                                </a>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', color: '#888885', fontSize: '0.88rem', lineHeight: 1.5 }}>
                                    <MapPin size={15} style={{ marginTop: '2px', flexShrink: 0, color: '#c5a880' }} />
                                    {address}
                                </div>
                            </div>
                        </div>

                        {/* Column 4: Newsletter */}
                        <div>
                            <h4 style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#c5a880', marginBottom: '1.25rem', fontFamily: 'var(--font-body)' }}>
                                Stay Updated
                            </h4>
                            <p style={{ color: '#888885', fontSize: '0.88rem', marginBottom: '1rem', lineHeight: 1.6 }}>
                                Get exclusive event previews, behind-the-scenes content, and early access.
                            </p>
                            <form onSubmit={e => e.preventDefault()} style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                                <input
                                    type="email"
                                    placeholder="your@email.com"
                                    style={{
                                        padding: '0.65rem 0.9rem',
                                        background: 'rgba(255,255,255,0.03)',
                                        border: '1px solid rgba(197,168,128,0.2)',
                                        borderRadius: '4px', color: '#fff',
                                        fontSize: '0.85rem', outline: 'none',
                                        transition: 'border-color 0.2s',
                                    }}
                                    onFocus={e => e.currentTarget.style.borderColor = 'rgba(197,168,128,0.6)'}
                                    onBlur={e => e.currentTarget.style.borderColor = 'rgba(197,168,128,0.2)'}
                                />
                                <button type="submit" style={{
                                    padding: '0.65rem',
                                    background: '#c5a880',
                                    color: '#111110', borderRadius: '4px',
                                    border: 'none', fontWeight: 700, fontSize: '0.8rem',
                                    letterSpacing: '0.08em', textTransform: 'uppercase',
                                    cursor: 'pointer', transition: 'opacity 0.2s',
                                }}
                                    onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                                >
                                    Subscribe
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Footer Bottom Copyright Bar */}
                    <div style={{
                        borderTop: '1px solid rgba(255,255,255,0.06)',
                        padding: '1.25rem 2rem',
                    }}>
                        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                            <p style={{ color: '#666663', fontSize: '0.8rem', margin: 0 }}>
                                {settings?.footer_text || `© ${new Date().getFullYear()} ${siteName}. All Rights Reserved.`}
                            </p>
                            <p style={{ color: '#666663', fontSize: '0.78rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>

                                <span style={{ opacity: 0.5 }}>•</span>
                                <span>Built with</span>
                                <Heart size={12} style={{ color: '#c5a880' }} />
                                <span>by the FST QATAR </span>
                            </p>
                        </div>
                    </div>
                </footer>
            )}

            {/* Responsive styles injected inline */}
            <style>{`
                @media (max-width: 868px) {
                    .mobile-menu-toggle { display: flex !important; }
                    .desktop-nav-menu { display: none !important; }
                    .desktop-nav-actions a:not(.mobile-menu-toggle) { display: none !important; }
                }
                @media (min-width: 869px) {
                    .mobile-menu-toggle { display: none !important; }
                }
            `}</style>
        </div>
    );
}
