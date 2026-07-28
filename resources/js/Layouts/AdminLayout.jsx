import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
    LayoutDashboard, Layers, Menu as MenuIcon, Calendar, 
    MessageSquare, Settings as SettingsIcon, ShieldCheck, ExternalLink, 
    Sun, Moon, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react';


export default function AdminLayout({ children }) {
    const { auth, flash, settings } = usePage().props;
    const { url } = usePage();
    const [showFlash, setShowFlash] = useState(true);

    const initialTheme = () => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('lumira_admin_theme');
            if (stored) return stored;
        }
        return 'dark';
    };

    const initialCollapsed = () => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('lumira_admin_sidebar_collapsed') === 'true';
        }
        return false;
    };

    const [adminTheme, setAdminTheme] = useState(initialTheme);
    const [isCollapsed, setIsCollapsed] = useState(initialCollapsed);

    useEffect(() => {
        document.documentElement.setAttribute('data-admin-theme', adminTheme);
        localStorage.setItem('lumira_admin_theme', adminTheme);
    }, [adminTheme]);

    const toggleAdminTheme = () => {
        setAdminTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const toggleSidebar = () => {
        setIsCollapsed(prev => {
            const next = !prev;
            localStorage.setItem('lumira_admin_sidebar_collapsed', String(next));
            return next;
        });
    };

    const siteName = settings?.site_name || 'Lumira Media';

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    const navItems = [
        { label: 'Dashboard', url: '/admin', icon: LayoutDashboard, exact: true },
        { label: 'Pages Manager', url: '/admin/pages', icon: Layers },
        { label: 'Menus Manager', url: '/admin/menus', icon: MenuIcon },
        { label: 'Events Manager', url: '/admin/events', icon: Calendar },
        { label: 'Inquiries', url: '/admin/inquiries', icon: MessageSquare },
        { label: 'Security & Audit', url: '/admin/security', icon: ShieldCheck },
        { label: 'Settings', url: '/admin/settings', icon: SettingsIcon },
    ];

    return (
        <div className={`admin-layout ${isCollapsed ? 'collapsed' : ''}`}>
            {/* Sidebar */}
            <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
                <div>
                    {/* Header / Logo bar */}
                    <div className="admin-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0, overflow: 'hidden' }}>
                            {isCollapsed ? (
                                <span style={{ fontWeight: 900, color: 'var(--accent-gold)', fontSize: '1.2rem' }}>L</span>
                            ) : (
                                <span>LUMIRA <span style={{ color: 'var(--accent-gold)' }}>CTRL</span></span>
                            )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <button
                                type="button"
                                onClick={toggleAdminTheme}
                                title={`Switch to ${adminTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
                                style={{
                                    background: 'rgba(184, 134, 11, 0.1)',
                                    border: '1px solid rgba(184, 134, 11, 0.35)',
                                    color: '#b8860b',
                                    borderRadius: '50%',
                                    width: '30px',
                                    height: '30px',
                                    padding: 0,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    outline: 'none',
                                    flexShrink: 0,
                                    transition: 'transform 0.2s ease'
                                }}
                            >
                                {adminTheme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                            </button>

                            <button
                                type="button"
                                onClick={toggleSidebar}
                                title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                                style={{
                                    background: 'var(--bg-card, rgba(255,255,255,0.05))',
                                    border: '1px solid var(--border-color, rgba(255,255,255,0.15))',
                                    color: 'var(--text-primary)',
                                    borderRadius: '50%',
                                    width: '30px',
                                    height: '30px',
                                    padding: 0,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    outline: 'none',
                                    flexShrink: 0,
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
                            </button>
                        </div>
                    </div>
                    
                    {/* Nav Items */}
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

                        <li style={{ marginTop: '1rem' }}>
                            <Link 
                                href="/" 
                                className="admin-nav-link" 
                                style={{ color: '#b8860b' }}
                                title={isCollapsed ? 'View Public Site' : undefined}
                            >
                                <ExternalLink size={16} style={{ flexShrink: 0 }} />
                                <span>View Public Site</span>
                            </Link>
                        </li>
                    </ul>
                </div>

                {/* Sidebar Footer */}
                <div className="admin-sidebar-footer">
                    {!isCollapsed && (
                        <div className="user-info-text" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            Admin: {auth?.user?.name}
                        </div>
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

            {/* Main Area */}
            <main className="admin-main">
                {/* Flash Messages */}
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
