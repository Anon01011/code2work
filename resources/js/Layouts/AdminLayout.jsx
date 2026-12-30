import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import ThemeProvider from '@/Components/ThemeProvider';
import { getBrandInitials, getSiteName } from '@/lib/branding';
import {
    LayoutDashboard, Layers, Menu as MenuIcon, Calendar, CalendarClock, BarChart3,
    MessageSquare, Settings as SettingsIcon, ShieldCheck, ExternalLink,
    LogOut, ChevronLeft, ChevronRight, Search, User, BookOpen,
    GraduationCap, Library, ClipboardCheck, Award, X, UserCheck, CreditCard, ShoppingCart,
    Bell, CheckCheck
} from 'lucide-react';

export default function AdminLayout({ children }) {
    const { auth, flash, settings, adminNotifications } = usePage().props;
    const { url } = usePage();
    const siteName = getSiteName(settings);
    const brandInitials = getBrandInitials(siteName);
    const [showFlash, setShowFlash] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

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
    const [collapsedTooltip, setCollapsedTooltip] = useState(null);

    useEffect(() => {
        document.documentElement.setAttribute('data-admin-theme', adminTheme);
        localStorage.setItem('c2w_admin_theme', adminTheme);
    }, [adminTheme]);

    const toggleSidebar = () => {
        setIsCollapsed(prev => {
            const next = !prev;
            localStorage.setItem('c2w_admin_sidebar_collapsed', String(next));
            if (!next) setCollapsedTooltip(null);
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

    const navGroups = [
        {
            title: 'Overview & CRM',
            items: [
                { label: 'Dashboard', url: '/admin', icon: LayoutDashboard, exact: true },
                { label: 'Reports Center', url: '/admin/reports', icon: BarChart3 },
                { label: 'Students & LMS', url: '/admin/lms/students', icon: User },
                { label: 'Payments', url: '/admin/lms/payments', icon: CreditCard },
                { label: 'Installments Due', url: '/admin/lms/installments', icon: CalendarClock },
                { label: 'Abandoned Carts', url: '/admin/lms/cart-checkouts', icon: ShoppingCart },
                { label: 'Inquiries', url: '/admin/inquiries', icon: MessageSquare },
            ],
        },
        {
            title: 'Academy LMS',
            items: [
                { label: 'Courses Manager', url: '/admin/lms/courses', icon: GraduationCap },
                { label: 'Instructors', url: '/admin/lms/instructors', icon: UserCheck },
                { label: 'Course Materials', url: '/admin/lms/materials', icon: Library },
                { label: 'Assignments', url: '/admin/lms/assignments', icon: ClipboardCheck },
                { label: 'Certificates', url: '/admin/lms/certificates', icon: Award },
            ],
        },
        {
            title: 'CMS & Growth',
            items: [
                { label: 'Pages Manager', url: '/admin/pages', icon: Layers },
                { label: 'Blog Posts', url: '/admin/blog', icon: BookOpen },
                { label: 'Workshops', url: '/admin/events', icon: Calendar },
                { label: 'SEO & Sitemap', url: '/admin/seo', icon: Search },
                { label: 'Menus Manager', url: '/admin/menus', icon: MenuIcon },
            ],
        },
        {
            title: 'Security & Config',
            items: [
                { label: 'Security & Audit', url: '/admin/security', icon: ShieldCheck },
                { label: 'Admin Profile', url: '/admin/profile', icon: User },
                { label: 'Settings', url: '/admin/settings', icon: SettingsIcon },
            ],
        },
    ];

    const userInitials = (auth?.user?.name || 'AD')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join('');

    return (
        <div className={`admin-layout ${isCollapsed ? 'collapsed' : ''}`}>
            <ThemeProvider />
            <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                    <div
                        className="admin-logo"
                        style={{
                            display: 'flex',
                            flexDirection: isCollapsed ? 'column' : 'row',
                            alignItems: 'center',
                            justifyContent: isCollapsed ? 'center' : 'space-between',
                            gap: isCollapsed ? '0.65rem' : '0.5rem',
                            flexShrink: 0,
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'flex-start', gap: '0.5rem', minWidth: 0, overflow: 'hidden' }}>
                            {settings?.header_logo ? (
                                isCollapsed ? (
                                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}>
                                        <img src={settings.header_logo} alt={siteName} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                                        <img src={settings.header_logo} alt={siteName} style={{ maxHeight: '28px', maxWidth: '126px', objectFit: 'contain' }} />
                                        <span style={{ fontSize: '0.64rem', color: 'var(--accent-gold-bright)', background: 'rgba(255,255,255,0.08)', padding: '0.12rem 0.42rem', borderRadius: '999px', fontWeight: 800, letterSpacing: '0.08em' }}>CMS</span>
                                    </div>
                                )
                            ) : (
                                isCollapsed ? (
                                    <div style={{
                                        width: '38px', height: '38px', borderRadius: '10px',
                                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                                        color: 'var(--btn-primary-text, #ffffff)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: 900, fontSize: '0.92rem', letterSpacing: '0.04em',
                                        boxShadow: '0 6px 16px color-mix(in srgb, var(--accent-gold, #ff0000) 35%, transparent)',
                                    }}>
                                        {brandInitials}
                                    </div>
                                ) : (
                                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                        <span style={{ fontWeight: 800 }}>{siteName}</span>
                                        <span style={{ fontSize: '0.64rem', color: 'var(--accent-gold-bright)', background: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.42rem', borderRadius: '999px', fontWeight: 700 }}>CMS</span>
                                    </span>
                                )
                            )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <button
                                type="button"
                                className="admin-collapse-btn"
                                onClick={toggleSidebar}
                                aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                                title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.08)',
                                    border: '1px solid rgba(255, 255, 255, 0.16)',
                                    color: '#f8fafc', borderRadius: '8px',
                                    width: isCollapsed ? '36px' : '28px',
                                    height: '28px', padding: 0, cursor: 'pointer',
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
                            {navGroups.map((group, gIdx) => (
                                <React.Fragment key={group.title}>
                                    {!isCollapsed ? (
                                        <li className="admin-nav-group-label" style={{ marginTop: gIdx === 0 ? 0 : '0.65rem' }}>
                                            {group.title}
                                        </li>
                                    ) : (
                                        gIdx > 0 && <li aria-hidden="true" className="admin-nav-divider" />
                                    )}
                                    {group.items.map((item) => {
                                        const isActive = item.exact ? url === item.url : url.startsWith(item.url);
                                        const Icon = item.icon;
                                        return (
                                            <li key={item.url}>
                                                <Link
                                                    href={item.url}
                                                    className={`admin-nav-link ${isActive ? 'active' : ''}`}
                                                    title={isCollapsed ? item.label : undefined}
                                                    onMouseEnter={(e) => {
                                                        if (!isCollapsed) return;
                                                        const rect = e.currentTarget.getBoundingClientRect();
                                                        setCollapsedTooltip({ label: item.label, top: rect.top + rect.height / 2, left: rect.right + 10 });
                                                    }}
                                                    onMouseLeave={() => setCollapsedTooltip(null)}
                                                >
                                                    <Icon size={17} style={{ flexShrink: 0 }} />
                                                    <span>{item.label}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </React.Fragment>
                            ))}

                            <li style={{ marginTop: '0.65rem', paddingTop: '0.55rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                                <Link
                                    href="/"
                                    className="admin-nav-link"
                                    style={{ color: 'var(--accent-gold-bright)' }}
                                    title={isCollapsed ? 'View Public Site' : undefined}
                                    onMouseEnter={(e) => {
                                        if (!isCollapsed) return;
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setCollapsedTooltip({ label: 'View Public Site', top: rect.top + rect.height / 2, left: rect.right + 10 });
                                    }}
                                    onMouseLeave={() => setCollapsedTooltip(null)}
                                >
                                    <ExternalLink size={16} style={{ flexShrink: 0 }} />
                                    <span>View Public Site</span>
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="admin-sidebar-footer">
                    {
                        isCollapsed ? (
                            <Link
                                href="/admin/profile"
                                title={auth?.user?.name || 'Admin Profile'}
                                style={{
                                    width: '38px', height: '38px', borderRadius: '10px',
                                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)',
                                    color: '#f8fafc', textDecoration: 'none',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    margin: '0 auto 0.55rem', fontSize: '0.74rem', fontWeight: 800,
                                }}
                            >
                                {userInitials}
                            </Link>
                        ) : (
                            <Link
                                href="/admin/profile"
                                className="user-info-text"
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.55rem',
                                    fontSize: '0.8rem', color: '#e2e8f0',
                                    textDecoration: 'none', marginBottom: '0.7rem',
                                    padding: '0.45rem 0.55rem', borderRadius: '8px',
                                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                                }}
                            >
                                <span style={{
                                    width: '26px', height: '26px', borderRadius: '7px', flexShrink: 0,
                                    background: 'var(--btn-primary-bg, var(--accent-gold))',
                                    color: 'var(--btn-primary-text, #ffffff)',
                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '0.68rem', fontWeight: 800,
                                }}>
                                    {userInitials}
                                </span>
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>
                                    {auth?.user?.name}
                                </span>
                            </Link>
                        )}
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="btn btn-danger btn-small"
                        title={isCollapsed ? 'Logout' : undefined}
                        style={{
                            width: isCollapsed ? '40px' : '100%',
                            margin: isCollapsed ? '0 auto' : undefined,
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                            padding: isCollapsed ? '0.52rem 0' : '0.52rem 0.75rem', borderRadius: '8px',
                        }}
                    >
                        <LogOut size={14} />
                        {!isCollapsed && <span>Logout</span>}
                    </Link>
                </div>
            </aside>

            {isCollapsed && collapsedTooltip && (
                <div
                    role="tooltip"
                    style={{
                        position: 'fixed',
                        top: `${collapsedTooltip.top}px`,
                        left: `${collapsedTooltip.left}px`,
                        transform: 'translateY(-50%)',
                        background: '#0f172a',
                        color: '#ffffff',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        padding: '0.38rem 0.75rem',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        zIndex: 9999,
                        pointerEvents: 'none',
                        boxShadow: '0 10px 26px rgba(2, 6, 23, 0.38)',
                    }}
                >
                    {collapsedTooltip.label}
                </div>
            )}

            <main className="admin-main">
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '0.75rem', position: 'relative' }}>
                    <button
                        type="button"
                        onClick={() => setNotifOpen(v => !v)}
                        aria-label="Admin Notifications"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                            padding: '0.42rem 0.78rem', borderRadius: '999px',
                            background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border-subtle, #e2e8f0)',
                            color: 'var(--text-primary, #0f172a)', fontSize: '0.78rem', fontWeight: 700,
                            cursor: 'pointer', boxShadow: '0 2px 6px rgba(15,23,42,0.05)',
                        }}
                    >
                        <Bell size={15} />
                        <span>Notifications</span>
                        {(adminNotifications?.unread_count || 0) > 0 && (
                            <span style={{
                                background: 'var(--btn-primary-bg, var(--accent-gold, #ff0000))',
                                color: 'var(--btn-primary-text, #ffffff)',
                                borderRadius: '999px', padding: '0.08rem 0.45rem', fontSize: '0.68rem', fontWeight: 800,
                            }}>
                                {adminNotifications.unread_count}
                            </span>
                        )}
                    </button>

                    {notifOpen && (
                        <div style={{
                            position: 'absolute', top: 'calc(100% + 6px)', right: 0, width: '360px', maxWidth: '92vw',
                            background: 'var(--bg-card, #ffffff)', border: '1px solid var(--border-subtle, #e2e8f0)',
                            borderRadius: '12px', boxShadow: '0 18px 40px rgba(15, 23, 42, 0.16)',
                            zIndex: 999, overflow: 'hidden',
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0.95rem', borderBottom: '1px solid var(--border-subtle, #e2e8f0)' }}>
                                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-primary, #0f172a)' }}>
                                    Admin Alerts ({adminNotifications?.unread_count || 0} unread)
                                </span>
                                {(adminNotifications?.unread_count || 0) > 0 && (
                                    <Link
                                        href="/admin/notifications/read-all"
                                        method="post"
                                        as="button"
                                        onClick={() => setNotifOpen(false)}
                                        style={{ background: 'none', border: 'none', color: 'var(--accent-gold, #ff0000)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                                    >
                                        <CheckCheck size={13} /> Mark all read
                                    </Link>
                                )}
                            </div>
                            <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
                                {(!adminNotifications?.items || adminNotifications.items.length === 0) ? (
                                    <div style={{ padding: '1.25rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>
                                        No installment or payment alerts yet.
                                    </div>
                                ) : (
                                    adminNotifications.items.map((n) => (
                                        <div
                                            key={n.id}
                                            style={{
                                                padding: '0.7rem 0.95rem',
                                                borderBottom: '1px solid var(--border-subtle, #f1f5f9)',
                                                background: n.is_read ? 'transparent' : 'var(--accent-soft-bg, rgba(255,0,0,0.03))',
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.2rem' }}>
                                                <strong style={{ fontSize: '0.78rem', color: 'var(--text-primary, #0f172a)' }}>{n.title}</strong>
                                                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted, #64748b)', whiteSpace: 'nowrap' }}>{n.created_at_human}</span>
                                            </div>
                                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.4 }}>{n.message}</div>
                                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.35rem' }}>
                                                {n.action_url && (
                                                    <Link href={n.action_url} onClick={() => setNotifOpen(false)} style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold, #ff0000)', textDecoration: 'none' }}>
                                                        Open &rarr;
                                                    </Link>
                                                )}
                                                {!n.is_read && (
                                                    <Link href={`/admin/notifications/${n.id}/read`} method="post" as="button" style={{ background: 'none', border: 'none', padding: 0, fontSize: '0.72rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                                                        Mark read
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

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
