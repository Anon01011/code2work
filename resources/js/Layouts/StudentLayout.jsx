import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import ThemeProvider from '@/Components/ThemeProvider';
import { getSiteName } from '@/lib/branding';
import {
    LayoutDashboard, BookOpen, ClipboardCheck, FolderGit2,
    Library, TrendingUp, Award, User, ExternalLink, LogOut,
    Terminal, Menu, X, CheckCircle2, CreditCard, ShoppingCart
} from 'lucide-react';

export default function StudentLayout({ children, title }) {
    const { auth, flash, cartCount = 0, settings } = usePage().props;
    const { url } = usePage();
    const siteName = getSiteName(settings);
    const [showFlash, setShowFlash] = useState(true);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    useEffect(() => {
        setMobileNavOpen(false);
    }, [url]);

    const navItems = [
        { label: 'Student Dashboard', url: '/student',              icon: LayoutDashboard, exact: true },
        { label: 'My Courses',        url: '/student/courses',      icon: BookOpen },
        { label: 'Course Cart',       url: '/student/cart',         icon: ShoppingCart, badge: cartCount },
        { label: 'Assignments',       url: '/student/assignments',  icon: ClipboardCheck },
        { label: 'Projects',          url: '/student/projects',     icon: FolderGit2 },
        { label: 'Learning Materials',url: '/student/materials',    icon: Library },
        { label: 'Progress',          url: '/student/progress',     icon: TrendingUp },
        { label: 'Certificates',      url: '/student/certificates', icon: Award },
        { label: 'Payments',          url: '/student/payments',     icon: CreditCard },
        { label: 'Profile',           url: '/student/profile',      icon: User },
    ];

    const SidebarContent = () => (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
            <div>
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none', marginBottom: '2rem' }}>
                    {settings?.header_logo ? (
                        <img src={settings.header_logo} alt={siteName} style={{ maxHeight: '38px', maxWidth: '170px', objectFit: 'contain' }} />
                    ) : (
                        <>
                            <div style={{
                                width: '38px', height: '38px', borderRadius: '9px',
                                background: 'var(--brand-gradient)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0,
                            }}>
                                <Terminal size={19} strokeWidth={2.5} />
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-title)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {siteName}
                                </div>
                                <div style={{ fontSize: '0.62rem', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                    Student Portal
                                </div>
                            </div>
                        </>
                    )}
                </Link>

                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    {navItems.map(item => {
                        const active = item.exact ? url === item.url : url.startsWith(item.url);
                        const Icon = item.icon;
                        return (
                            <li key={item.url}>
                                <Link
                                    href={item.url}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '0.7rem',
                                        padding: '0.7rem 0.9rem', borderRadius: '9px',
                                        textDecoration: 'none', fontSize: '0.86rem', fontWeight: active ? 700 : 500,
                                        background: active ? 'var(--accent-gold-subtle)' : 'transparent',
                                        color: active ? 'var(--accent-gold-bright)' : '#cbd5e1',
                                        border: active ? '1px solid var(--accent-soft-border)' : '1px solid transparent',
                                        transition: 'all 0.15s',
                                    }}
                                >
                                    <Icon size={17} />
                                    <span style={{ flex: 1 }}>{item.label}</span>
                                    {item.badge > 0 && (
                                        <span style={{
                                            padding: '0.1rem 0.45rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 800,
                                            background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                        }}>
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8', fontSize: '0.82rem', textDecoration: 'none', padding: '0.35rem 0.5rem' }}>
                    <ExternalLink size={15} /> Back to {siteName}
                </Link>
                {auth?.user?.is_admin && (
                    <Link href="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-gold-bright)', fontSize: '0.82rem', textDecoration: 'none', padding: '0.35rem 0.5rem' }}>
                        Switch to Admin CMS
                    </Link>
                )}
                <div style={{ padding: '0.65rem 0.75rem', background: 'rgba(255,255,255,0.04)', borderRadius: '9px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc' }}>{auth?.user?.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis' }}>{auth?.user?.cohort || auth?.user?.email}</div>
                </div>
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    style={{
                        width: '100%', padding: '0.6rem', borderRadius: '8px',
                        border: '1px solid rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.1)',
                        color: '#fca5a5', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                    }}
                >
                    <LogOut size={15} /> Log Out
                </Link>
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
            <ThemeProvider />
            {/* Desktop Sidebar */}
            <aside className="student-sidebar-desktop" style={{
                width: '268px', flexShrink: 0,
                background: 'linear-gradient(180deg, #0b1120 0%, #0f172a 100%)',
                padding: '1.5rem 1.15rem',
                borderRight: '1px solid #1e293b',
                position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
            }}>
                <SidebarContent />
            </aside>

            {/* Mobile Topbar + Drawer */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <header className="student-mobile-topbar" style={{
                    display: 'none', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.85rem 1.25rem', background: '#0b1120', color: '#fff',
                    borderBottom: '1px solid #1e293b', position: 'sticky', top: 0, zIndex: 50,
                }}>
                    <Link href="/student" style={{ color: '#fff', textDecoration: 'none', fontWeight: 800, fontFamily: 'var(--font-title)' }}>
                        {siteName} Portal
                    </Link>
                    <button onClick={() => setMobileNavOpen(v => !v)} style={{ background: 'none', border: '1px solid #334155', borderRadius: '6px', color: 'var(--accent-gold-bright)', padding: '0.35rem', cursor: 'pointer' }}>
                        {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </header>

                {mobileNavOpen && (
                    <div style={{ background: '#0b1120', padding: '1.25rem', borderBottom: '1px solid #1e293b' }}>
                        <SidebarContent />
                    </div>
                )}

                <main className="student-portal-main" style={{ flex: 1, padding: '2rem', maxWidth: '1280px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
                    {title && (
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-title)' }}>{title}</h1>
                        </div>
                    )}

                    {showFlash && (flash?.success || flash?.error) && (
                        <div style={{
                            marginBottom: '1.5rem', padding: '0.85rem 1.15rem', borderRadius: '10px',
                            background: flash.success ? '#ecfdf5' : '#fef2f2',
                            border: `1px solid ${flash.success ? '#10b981' : '#ef4444'}`,
                            color: flash.success ? '#065f46' : '#991b1b',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600,
                        }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                {flash.success && <CheckCircle2 size={16} color="#10b981" />}
                                {flash.success || flash.error}
                            </span>
                            <button onClick={() => setShowFlash(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: 'inherit' }}>×</button>
                        </div>
                    )}

                    {children}
                </main>
            </div>

            <style>{`
                @media (max-width: 960px) {
                    .student-sidebar-desktop { display: none !important; }
                    .student-mobile-topbar { display: flex !important; }
                }
            `}</style>
        </div>
    );
}
