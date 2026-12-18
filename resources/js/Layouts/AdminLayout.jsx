import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import ThemeProvider from '@/Components/ThemeProvider';
import { getBrandInitials, getSiteName } from '@/lib/branding';
import {
    LayoutDashboard, Layers, Menu as MenuIcon, Calendar,
    MessageSquare, Settings as SettingsIcon, ShieldCheck, ExternalLink,
    LogOut, ChevronLeft, ChevronRight, Search, User, BookOpen,
    GraduationCap, Library, ClipboardCheck, Award, X, UserCheck, CreditCard, ShoppingCart
} from 'lucide-react';

export default function AdminLayout({ children }) {
    const { auth, flash, settings } = usePage().props;
    const { url } = usePage();
    const siteName = getSiteName(settings);
    const brandInitials = getBrandInitials(siteName);
    const [showFlash, setShowFlash] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [url]);

    const initialTheme = () => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('c2w_admin_theme');
            if (stored) return stored;
        }
        return 'dark';
    };

    const initialCollapsed = () => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('c2w_admin_sidebar_collapsed') === 'true';
        }
        return false;
    };

    const [adminTheme] = useState(initialTheme);
    const [isCollapsed, setIsCollapsed] = useState(initialCollapsed);

    useEffect(() => {
        document.documentElement.setAttribute('data-admin-theme', adminTheme);
        localStorage.setItem('c2w_admin_theme', adminTheme);
    }, [adminTheme]);

    const toggleSidebar = () => {
        setIsCollapsed(prev => {
            const next = !prev;
            localStorage.setItem('c2w_admin_sidebar_collapsed', String(next));
            return next;
        });
    };

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    const navItems = [
        { label: 'Dashboard',        url: '/admin',                 icon: LayoutDashboard, exact: true },
        { label: 'Students & LMS',   url: '/admin/lms/students',    icon: User },
        { label: 'Payments',         url: '/admin/lms/payments',       icon: CreditCard },
        { label: 'Abandoned Carts',  url: '/admin/lms/cart-checkouts', icon: ShoppingCart },
        { label: 'Courses Manager',  url: '/admin/lms/courses',     icon: GraduationCap },
        { label: 'Instructors',      url: '/admin/lms/instructors', icon: UserCheck },
        { label: 'Course Materials', url: '/admin/lms/materials',   icon: Library },
        { label: 'Assignments',      url: '/admin/lms/assignments', icon: ClipboardCheck },
        { label: 'Certificates',     url: '/admin/lms/certificates',icon: Award },
        { label: 'Pages Manager',    url: '/admin/pages',           icon: Layers },
        { label: 'Blog Posts',       url: '/admin/blog',            icon: BookOpen },
        { label: 'SEO & Sitemap',    url: '/admin/seo',             icon: Search },
        { label: 'Menus Manager',    url: '/admin/menus',           icon: MenuIcon },
        { label: 'Workshops',        url: '/admin/events',          icon: Calendar },
        { label: 'Inquiries',        url: '/admin/inquiries',       icon: MessageSquare },
        { label: 'Security & Audit', url: '/admin/security',        icon: ShieldCheck },
        { label: 'Admin Profile',    url: '/admin/profile',         icon: User },
        { label: 'Settings',         url: '/admin/settings',        icon: SettingsIcon },
    ];

    return (
        <div className={`admin-layout ${isCollapsed ? 'collapsed' : ''}`}>
            <ThemeProvider />
            <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                    <div className="admin-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0, overflow: 'hidden' }}>
                            {settings?.header_logo ? (
                                isCollapsed ? (
                                    <img src={settings.header_logo} alt={siteName} style={{ width: '28px', height: '28px', objectFit: 'contain', borderRadius: '6px' }} />
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                                        <img src={settings.header_logo} alt={siteName} style={{ maxHeight: '26px', maxWidth: '120px', objectFit: 'contain' }} />
                                        <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 700 }}>CMS</span>
                                    </div>
                                )
                            ) : (
                                isCollapsed ? (
                                    <span style={{ fontWeight: 900, color: 'var(--accent-gold-bright)', fontSize: '1.05rem' }}>{brandInitials}</span>
                                ) : (
                                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {siteName} <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>CMS</span>
                                    </span>
                                )
                            )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <button
                                type="button"
                                className="admin-collapse-btn"
                                onClick={toggleSidebar}
                                title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.06)',
                                    border: '1px solid rgba(255, 255, 255, 0.15)',
                                    color: '#e2e8f0', borderRadius: '6px',
                                    width: '28px', height: '28px', padding: 0, cursor: 'pointer',
                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                }}
                            >
                                {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
                            </button>

                            <button
                                type="button"
                                className="admin-mobile-toggle"
                                onClick={() => setMobileMenuOpen(v => !v)}
                                aria-label="Toggle admin menu"
                                style={{
                                    background: 'rgba(255, 255, 255, 0.08)',
                                    border: '1px solid var(--accent-soft-border)',
                                    color: 'var(--accent-gold-bright)', borderRadius: '6px',
                                    padding: '0.38rem', cursor: 'pointer', alignItems: 'center', justifyContent: 'center',
                                }}
                            >
                                {mobileMenuOpen ? <X size={18} /> : <MenuIcon size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="admin-sidebar-body">
                        <ul className="admin-nav">
                            {navItems.map((item) => {
                                const isActive = item.exact ? url === item.url : url.startsWith(item.url);
                                const Icon = item.icon;
                                return (
                                    <li key={item.url}>
                                        <Link
                                            href={item.url}
                                            className={`admin-nav-link ${isActive ? 'active' : ''}`}
                                            title={isCollapsed ? item.label : undefined}
                                        >
                                            <Icon size={17} style={{ flexShrink: 0 }} />
                                            <span>{item.label}</span>
                                        </Link>
                                    </li>
                                );
                            })}

                            <li style={{ marginTop: '0.75rem' }}>
                                <Link
                                    href="/"
                                    className="admin-nav-link"
                                    style={{ color: 'var(--accent-gold-bright)' }}
                                    title={isCollapsed ? 'View Public Site' : undefined}
                                >
                                    <ExternalLink size={16} style={{ flexShrink: 0 }} />
                                    <span>View Public Site</span>
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="admin-sidebar-footer">
                    {!isCollapsed && (
                        <Link
                            href="/admin/profile"
                            className="user-info-text"
                            style={{
                                display: 'block', fontSize: '0.8rem', color: '#e2e8f0',
                                textDecoration: 'none', marginBottom: '0.75rem', whiteSpace: 'nowrap',
                                overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600,
                            }}
                        >
                            {auth?.user?.name}
                        </Link>
                    )}
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="btn btn-danger btn-small"
                        title={isCollapsed ? 'Logout' : undefined}
                        style={{ width: '100%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: isCollapsed ? '0.5rem 0' : '0.5rem 0.75rem' }}
                    >
                        <LogOut size={14} />
                        {!isCollapsed && <span>Logout</span>}
                    </Link>
                </div>
            </aside>

            <main className="admin-main">
                {showFlash && (flash?.success || flash?.error) && (
                    <div className={`flash-message ${flash.success ? 'flash-success' : 'flash-error'}`} style={{ marginBottom: '2rem' }}>
                        <span>{flash.success || flash.error}</span>
                        <span className="flash-close" onClick={() => setShowFlash(false)}>&times;</span>
                    </div>
                )}

                {children}
            </main>
        </div>
    );
}
