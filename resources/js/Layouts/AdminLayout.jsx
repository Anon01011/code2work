import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
    LayoutDashboard, Layers, Menu as MenuIcon, Calendar, 
    MessageSquare, Settings as SettingsIcon, ShieldCheck, ExternalLink, 
    Sun, Moon, LogOut 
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
    const [adminTheme, setAdminTheme] = useState(initialTheme);

    useEffect(() => {
        document.documentElement.setAttribute('data-admin-theme', adminTheme);
        localStorage.setItem('lumira_admin_theme', adminTheme);
    }, [adminTheme]);

    const toggleAdminTheme = () => {
        setAdminTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const siteName = settings?.site_name || 'Lumira Media';

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>LUMIRA <span style={{ color: 'var(--accent-gold)' }}>CTRL</span></span>
                    <button
                        type="button"
                        onClick={toggleAdminTheme}
                        title={`Switch to ${adminTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
                        style={{
                            background: 'rgba(184, 134, 11, 0.1)',
                            border: '1px solid rgba(184, 134, 11, 0.35)',
                            color: '#b8860b',
                            borderRadius: '50%',
                            width: '34px',
                            height: '34px',
                            padding: 0,
                            margin: 0,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            outline: 'none',
                            flexShrink: 0,
                            lineHeight: 1,
                            boxSizing: 'border-box',
                            transition: 'transform 0.2s ease'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                    >
                        {adminTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </button>
                </div>
                
                <ul className="admin-nav">
                    <li>
                        <Link 
                            href="/admin" 
                            className={`admin-nav-link ${url === '/admin' ? 'active' : ''}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                        >
                            <LayoutDashboard size={17} />
                            <span>Dashboard</span>
                        </Link>
                    </li>
                    <li>
                        <Link 
                            href="/admin/pages" 
                            className={`admin-nav-link ${url.startsWith('/admin/pages') ? 'active' : ''}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                        >
                            <Layers size={17} />
                            <span>Pages Manager</span>
                        </Link>
                    </li>
                    <li>
                        <Link 
                            href="/admin/menus" 
                            className={`admin-nav-link ${url.startsWith('/admin/menus') ? 'active' : ''}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                        >
                            <MenuIcon size={17} />
                            <span>Menus Manager</span>
                        </Link>
                    </li>
                    <li>
                        <Link 
                            href="/admin/events" 
                            className={`admin-nav-link ${url.startsWith('/admin/events') ? 'active' : ''}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                        >
                            <Calendar size={17} />
                            <span>Events Manager</span>
                        </Link>
                    </li>
                    <li>
                        <Link 
                            href="/admin/inquiries" 
                            className={`admin-nav-link ${url.startsWith('/admin/inquiries') ? 'active' : ''}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                        >
                            <MessageSquare size={17} />
                            <span>Inquiries</span>
                        </Link>
                    </li>
                    <li>
                        <Link 
                            href="/admin/security" 
                            className={`admin-nav-link ${url.startsWith('/admin/security') ? 'active' : ''}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                        >
                            <ShieldCheck size={17} />
                            <span>Security &amp; Audit</span>
                        </Link>
                    </li>
                    <li>
                        <Link 
                            href="/admin/settings" 
                            className={`admin-nav-link ${url.startsWith('/admin/settings') ? 'active' : ''}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                        >
                            <SettingsIcon size={17} />
                            <span>Settings</span>
                        </Link>
                    </li>

                    <li style={{ marginTop: '1rem' }}>
                        <Link href="/" className="admin-nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#b8860b' }}>
                            <ExternalLink size={16} />
                            <span>View Public Site</span>
                        </Link>
                    </li>
                </ul>

                <div className="admin-sidebar-footer">
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                        Admin: {auth?.user?.name}
                    </div>
                    <Link 
                        href="/logout" 
                        method="post" 
                        as="button" 
                        className="btn btn-danger btn-small"
                        style={{ width: '100%', cursor: 'pointer' }}
                    >
                        Logout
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
