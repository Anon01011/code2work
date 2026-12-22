import React, { useState, useEffect, useRef } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import ThemeProvider from '@/Components/ThemeProvider';
import BlockRenderer from '@/Components/BlockRenderer';
import { getSiteName, resolveBrandTokens } from '@/lib/branding';
import {
    Edit3, Plus, LogOut, User, Terminal,
    Sliders, Layers, Menu, X, ChevronDown, Mail, Phone,
    MapPin, ArrowRight, GraduationCap, ShieldCheck, CheckCircle2, ShoppingCart
} from 'lucide-react';

function formatDynamicCopyright(rawText, siteName) {
    const year = String(new Date().getFullYear());
    if (!rawText || !String(rawText).trim()) {
        return `© ${year} ${siteName}. All Rights Reserved.`;
    }
    return String(rawText)
        .replace(/\{year\}/gi, year)
        .replace(/\{site_name\}/gi, siteName)
        .replace(/©\s*\d{4}/, `© ${year}`);
}

export default function PublicLayout({ children, page }) {
    const {
        settings,
        menus,
        legalPages = [],
        flash,
        auth,
        cartCount = 0,
        headerBlocks = [],
        footerBlocks = [],
        courses = [],
    } = usePage().props;
    const { url } = usePage();
    const [showFlash, setShowFlash] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [mobileExpanded, setMobileExpanded] = useState({});
    const [scrolled, setScrolled] = useState(false);
    const headerRef = useRef(null);

    const newsletterForm = useForm({ email: '' });

    const currentPage = page || usePage().props.page;
    const siteName = getSiteName(settings);
    const siteTagline = settings?.site_tagline || '';
    const email = settings?.contact_email || 'admissions@example.com';
    const phone = settings?.contact_phone || '+1 (800) 555-0248';
    const address = settings?.address || '450 Mission Street, Suite 400, San Francisco, CA';

    const defaultHeaderMenu = [
        { label: 'Home', url: '/' },
        {
            label: 'Programs',
            url: '/programs',
            children: [
                { label: 'Full Stack Development', url: '/programs/full-stack-development', description: '24-week React, Node, Java & SQL track' },
                { label: 'Data Science', url: '/programs/data-science', description: '20-week Python, ML & Applied AI track' },
                { label: 'Pricing & Scholarships', url: '/pricing-scholarships', description: 'Tuition plans, 0% EMI & up to 40% merit aid' },
            ],
        },
        {
            label: 'Experience',
            url: '/learning-experience',
            children: [
                { label: 'How It Works', url: '/learning-experience/how-it-works', description: 'Weekly concept sprints & code reviews' },
                { label: 'Live Projects', url: '/learning-experience/live-projects', description: 'Production codebases & team capstones' },
                { label: 'Hybrid Learning', url: '/learning-experience/hybrid-learning', description: 'Live classes + flexible portal labs' },
                { label: 'Mentors', url: '/learning-experience/mentors', description: 'Learn from senior engineers & data leads' },
            ],
        },
        {
            label: 'Career Support',
            url: '/career-support',
            children: [
                { label: 'Career Preparation', url: '/career-support/career-preparation', description: 'Mock interviews & system design prep' },
                { label: 'Resume Building', url: '/career-support/resume-building', description: 'ATS resumes & GitHub portfolio polish' },
                { label: 'Student Success Stories', url: '/career-support/student-success-stories', description: 'Verified alumni placements & outcomes' },
            ],
        },
        {
            label: 'Resources',
            url: '/learning-resources',
            children: [
                { label: 'Python', url: '/learning-resources/python', description: 'Backend scripting & Pandas' },
                { label: 'JavaScript', url: '/learning-resources/javascript', description: 'ES2024 & async Node.js' },
                { label: 'React', url: '/learning-resources/react', description: 'Hooks & UI architecture' },
                { label: 'Java', url: '/learning-resources/java', description: 'OOP & Spring Boot APIs' },
                { label: 'SQL', url: '/learning-resources/sql', description: 'CTEs, joins & indexing' },
                { label: 'Data Science', url: '/learning-resources/data-science', description: 'ML modeling & MLOps' },
                { label: 'Engineering Blog', url: '/blog', description: 'Articles & hiring deep dives' },
                { label: 'Workshops & Demo Days', url: '/events', description: 'Free live clinics & demos' },
            ],
        },
        {
            label: 'About',
            url: '/about',
            children: [
                { label: 'About Us', url: '/about', description: 'Mission, academy story & values' },
                { label: 'Pricing & Scholarships', url: '/pricing-scholarships', description: 'Tuition tiers & financial aid' },
                { label: 'Contact Admissions', url: '/contact', description: 'Schedule a 1-on-1 counselor call' },
            ],
        },
    ];

    const headerMenuItems = Array.isArray(menus?.header) && menus.header.length > 0 ? menus.header : defaultHeaderMenu;

    const cleanUrl = (url || '/').split('?')[0];
    const sectionSubNav = cleanUrl.startsWith('/programs') || cleanUrl === '/pricing-scholarships'
        ? {
            title: 'Programs & Tuition',
            links: [
                { label: 'All Programs', url: '/programs' },
                { label: 'Full Stack Development', url: '/programs/full-stack-development' },
                { label: 'Data Science & AI', url: '/programs/data-science' },
                { label: 'Pricing & Scholarships', url: '/pricing-scholarships' },
            ],
        }
        : cleanUrl.startsWith('/learning-experience')
        ? {
            title: 'Learning Experience',
            links: [
                { label: 'Overview', url: '/learning-experience' },
                { label: 'How It Works', url: '/learning-experience/how-it-works' },
                { label: 'Live Projects', url: '/learning-experience/live-projects' },
                { label: 'Hybrid Learning', url: '/learning-experience/hybrid-learning' },
                { label: 'Mentors', url: '/learning-experience/mentors' },
            ],
        }
        : cleanUrl.startsWith('/career-support')
        ? {
            title: 'Career Support',
            links: [
                { label: 'Overview', url: '/career-support' },
                { label: 'Career Preparation', url: '/career-support/career-preparation' },
                { label: 'Resume Building', url: '/career-support/resume-building' },
                { label: 'Student Success Stories', url: '/career-support/student-success-stories' },
            ],
        }
        : cleanUrl.startsWith('/learning-resources') || cleanUrl.startsWith('/blog') || cleanUrl.startsWith('/events')
        ? {
            title: cleanUrl.startsWith('/learning-resources') ? 'Learning Library' : 'Resources & Community',
            links: cleanUrl.startsWith('/learning-resources') ? [
                { label: 'All Tracks', url: '/learning-resources' },
                { label: 'Python', url: '/learning-resources/python' },
                { label: 'JavaScript', url: '/learning-resources/javascript' },
                { label: 'React', url: '/learning-resources/react' },
                { label: 'Java', url: '/learning-resources/java' },
                { label: 'SQL', url: '/learning-resources/sql' },
                { label: 'Data Science', url: '/learning-resources/data-science' },
            ] : [
                { label: 'Learning Resources', url: '/learning-resources' },
                { label: 'Engineering Blog', url: '/blog' },
                { label: 'Workshops & Demo Days', url: '/events' },
            ],
        }
        : cleanUrl === '/about' || cleanUrl === '/contact'
        ? {
            title: siteName,
            links: [
                { label: 'About Us', url: '/about' },
                { label: 'Pricing & Scholarships', url: '/pricing-scholarships' },
                { label: 'Contact Admissions', url: '/contact' },
            ],
        }
        : null;

    const rawFooterMenu = Array.isArray(menus?.footer) && menus.footer.length > 0 ? menus.footer : [
        { label: 'Programs', url: '/programs' },
        { label: 'Full Stack Track', url: '/programs/full-stack-development' },
        { label: 'Data Science & AI', url: '/programs/data-science' },
        { label: 'Learning Resources', url: '/learning-resources' },
        { label: 'About Us', url: '/about' },
        { label: 'Contact', url: '/contact' },
    ];
    const footerMenuItems = rawFooterMenu.slice(0, 8);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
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

    const isActive = (itemUrl) => url === itemUrl || (itemUrl !== '/' && url.startsWith(itemUrl));
    const isAdmin = Boolean(auth?.user?.is_admin);

    useEffect(() => {
        setMobileOpen(false);
        setOpenDropdown(null);
    }, [url]);

    useEffect(() => {
        const idx = headerMenuItems.findIndex(
            item => Array.isArray(item.children) && item.children.some(sub => isActive(sub.url))
        );
        if (idx !== -1) {
            setMobileExpanded(prev => ({ ...prev, [idx]: true }));
        }
    }, [url]);

    useEffect(() => {
        const handleOutside = (e) => {
            if (headerRef.current && !headerRef.current.contains(e.target)) {
                setOpenDropdown(null);
                setMobileOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                setOpenDropdown(null);
                setMobileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, []);

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        newsletterForm.post('/newsletter/subscribe', {
            preserveScroll: true,
            onSuccess: () => newsletterForm.reset(),
        });
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}>
            <ThemeProvider />

            {/* ─── Admin-Only Sticky CMS Bar ─── */}
            {isAdmin && (
                <div style={{
                    height: '38px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f1f5f9',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 1rem', fontSize: '0.78rem', fontWeight: 500,
                    position: 'sticky', top: 0, zIndex: 99999,
                    borderBottom: '1px solid #1e293b', gap: '1rem',
                    overflowX: 'auto', whiteSpace: 'nowrap', scrollbarWidth: 'none',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexShrink: 0 }}>
                        <Link href="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-gold-bright)', textDecoration: 'none', fontWeight: 700, flexShrink: 0 }}>
                            <ShieldCheck size={14} /><span>{siteName} Admin</span>
                        </Link>
                        <div style={{ height: '14px', width: '1px', backgroundColor: '#334155', flexShrink: 0 }} />
                        {currentPage?.route_key ? (
                            <a href={`/admin/pages/${currentPage.route_key}/edit`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#4ade80', textDecoration: 'none', fontWeight: 600 }}>
                                <Edit3 size={13} /><span>Edit Page ↗</span>
                            </a>
                        ) : (
                            <Link href="/admin/pages" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#cbd5e1', textDecoration: 'none' }}>
                                <Layers size={13} /><span>Pages</span>
                            </Link>
                        )}
                        <Link href="/admin/lms/students" style={{ color: '#cbd5e1', textDecoration: 'none' }}>LMS</Link>
                        <Link href="/admin/blog" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Blog</Link>
                        <Link href="/admin/menus" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#cbd5e1', textDecoration: 'none' }}>
                            <Sliders size={13} /><span>Menus</span>
                        </Link>
                        <Link href="/admin/pages/create" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#cbd5e1', textDecoration: 'none' }}>
                            <Plus size={13} /><span>New Page</span>
                        </Link>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexShrink: 0 }}>
                        <span className="c2w-admin-user-label" style={{ color: '#94a3b8', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <User size={12} /> <strong style={{ color: '#fff' }}>{auth.user.name}</strong>
                        </span>
                        <Link href="/logout" method="post" as="button" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }}>
                            <LogOut size={12} /> Log Out
                        </Link>
                    </div>
                </div>
            )}

            {/* ─── Main CODE2WORK Header (Dynamic Page-Builder Blocks or Simple Header) ─── */}
            {!currentPage?.hide_header && (
                Array.isArray(headerBlocks) && headerBlocks.length > 0 ? (
                    <header className="c2w-site-header" style={{ position: 'sticky', top: isAdmin ? '38px' : '0', zIndex: 9000 }}>
                        <BlockRenderer blocks={headerBlocks} courses={courses} isPublic={true} />
                    </header>
                ) : (
                <header ref={headerRef} className="c2w-site-header" style={{
                    position: 'sticky',
                    top: isAdmin ? '38px' : '0',
                    zIndex: 9000,
                    transition: 'background 0.25s ease, box-shadow 0.25s ease',
                    background: scrolled
                        ? 'rgba(255, 255, 255, 0.97)'
                        : '#ffffff',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    borderBottom: '1px solid #e2e8f0',
                    boxShadow: scrolled ? '0 8px 24px rgba(15, 23, 42, 0.08)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                }}>
                    {/* Clean Single-Row Simple White Header */}
                    <div className="c2w-header-inner" style={{
                        maxWidth: '1320px', margin: '0 auto', padding: '0 clamp(1rem, 2.5vw, 2rem)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        height: '66px', gap: '1.25rem',
                    }}>
                        {/* Brand Logo */}
                        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
                            {settings?.header_logo ? (
                                <img src={settings.header_logo} alt={siteName} style={{ maxHeight: '38px', maxWidth: '165px', objectFit: 'contain' }} />
                            ) : (
                                <>
                                    <div style={{
                                        width: '34px', height: '34px', borderRadius: '9px',
                                        background: 'var(--brand-gradient)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: '#ffffff', flexShrink: 0,
                                    }}>
                                        <Terminal size={17} strokeWidth={2.5} />
                                    </div>
                                    <span style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.04em', color: '#0f172a', fontFamily: 'var(--font-title)', whiteSpace: 'nowrap' }}>
                                        {siteName}
                                    </span>
                                </>
                            )}
                        </Link>

                        {/* Clean Flat Navigation */}
                        <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', flex: 1, minWidth: 0 }} className="desktop-nav-menu" aria-label="Main navigation">
                            {headerMenuItems.map((item, idx) => {
                                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                                const active = isActive(item.url) || (hasChildren && item.children.some(sub => isActive(sub.url)));
                                const isOpen = openDropdown === idx;
                                const alignRight = idx >= headerMenuItems.length - 2;

                                return (
                                    <div
                                        key={idx}
                                        style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
                                        onMouseEnter={() => hasChildren && setOpenDropdown(idx)}
                                        onMouseLeave={() => hasChildren && setOpenDropdown(null)}
                                    >
                                        <div style={{
                                            display: 'inline-flex', alignItems: 'center', borderRadius: '8px',
                                            background: active ? 'var(--accent-gold-subtle)' : 'transparent',
                                            transition: 'background 0.15s ease',
                                        }}>
                                            <Link
                                                href={item.url}
                                                style={{
                                                    display: 'inline-flex', alignItems: 'center',
                                                    padding: hasChildren ? '0.42rem 0.3rem 0.42rem 0.72rem' : '0.42rem 0.75rem',
                                                    fontSize: '0.86rem', fontWeight: active ? 700 : 600,
                                                    color: active ? 'var(--accent-gold)' : '#1e293b',
                                                    textDecoration: 'none', whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {item.label}
                                            </Link>
                                            {hasChildren && (
                                                <button
                                                    type="button"
                                                    aria-label={`Toggle ${item.label} submenu`}
                                                    aria-expanded={isOpen}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setOpenDropdown(isOpen ? null : idx);
                                                    }}
                                                    style={{
                                                        background: 'transparent', border: 'none', cursor: 'pointer',
                                                        padding: '0.42rem 0.5rem 0.42rem 0.1rem',
                                                        color: active ? 'var(--accent-gold)' : '#64748b',
                                                        display: 'inline-flex', alignItems: 'center',
                                                    }}
                                                >
                                                    <ChevronDown size={13} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                                </button>
                                            )}
                                        </div>

                                        {hasChildren && isOpen && (
                                            <div
                                                role="menu"
                                                style={{
                                                    position: 'absolute',
                                                    top: '100%',
                                                    left: alignRight ? 'auto' : 0,
                                                    right: alignRight ? 0 : 'auto',
                                                    minWidth: '245px',
                                                    paddingTop: '0.45rem',
                                                    zIndex: 9999,
                                                }}
                                            >
                                                <div style={{
                                                    backgroundColor: '#ffffff',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '12px',
                                                    padding: '0.45rem',
                                                    boxShadow: '0 16px 36px rgba(15, 23, 42, 0.12)',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '0.15rem',
                                                }}>
                                                    {item.children.map((sub, sIdx) => (
                                                        <Link
                                                            key={sIdx}
                                                            href={sub.url}
                                                            style={{
                                                                display: 'block', padding: '0.52rem 0.78rem',
                                                                borderRadius: '8px', textDecoration: 'none',
                                                                fontSize: '0.83rem', fontWeight: isActive(sub.url) ? 700 : 500,
                                                                color: isActive(sub.url) ? 'var(--accent-gold)' : '#1e293b',
                                                                background: isActive(sub.url) ? 'var(--accent-gold-subtle)' : 'transparent',
                                                            }}
                                                        >
                                                            {sub.label}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </nav>

                        {/* Right Action CTA + Mobile Toggle */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexShrink: 0 }} className="desktop-nav-actions">
                            {auth?.user && !isAdmin && cartCount > 0 && (
                                <Link
                                    href="/student/cart"
                                    className="header-portal-cta"
                                    style={{
                                        padding: '0.46rem 0.78rem',
                                        background: 'var(--accent-gold-subtle)',
                                        border: '1px solid var(--accent-soft-border)',
                                        color: 'var(--accent-gold)', borderRadius: '8px',
                                        fontSize: '0.79rem', fontWeight: 700,
                                        textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    <ShoppingCart size={14} />
                                    <span>Cart ({cartCount})</span>
                                </Link>
                            )}
                            <Link
                                href="/contact"
                                className="header-portal-cta"
                                style={{
                                    padding: '0.46rem 0.85rem',
                                    background: '#ffffff',
                                    border: '1px solid #cbd5e1',
                                    color: '#0f172a', borderRadius: '8px',
                                    fontSize: '0.79rem', fontWeight: 600,
                                    textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                <Phone size={13} style={{ color: 'var(--accent-gold)' }} />
                                <span>Admissions</span>
                            </Link>

                            <Link
                                href={auth?.user ? (isAdmin ? '/admin' : '/student') : '/login'}
                                className="header-portal-cta"
                                style={{
                                    padding: '0.48rem 0.95rem',
                                    background: 'var(--btn-primary-bg, var(--brand-gradient))',
                                    color: 'var(--btn-primary-text, #ffffff)', borderRadius: '8px',
                                    fontSize: '0.79rem', fontWeight: 700,
                                    textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                <GraduationCap size={14} />
                                <span>{auth?.user ? (isAdmin ? 'Admin' : 'Portal') : 'Student Login'}</span>
                            </Link>

                            <button
                                type="button"
                                onClick={() => setMobileOpen(v => !v)}
                                aria-label="Toggle mobile menu"
                                aria-expanded={mobileOpen}
                                style={{
                                    display: 'none',
                                    background: '#f8fafc',
                                    border: '1px solid #cbd5e1',
                                    color: '#0f172a', borderRadius: '8px', padding: '0.45rem',
                                    cursor: 'pointer', alignItems: 'center', justifyContent: 'center',
                                }}
                                className="mobile-menu-toggle"
                            >
                                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile / Tablet Slide Drawer */}
                    <div style={{
                        maxHeight: mobileOpen ? 'calc(100vh - 66px)' : '0',
                        overflowY: mobileOpen ? 'auto' : 'hidden',
                        transition: 'max-height 0.28s ease',
                        background: '#ffffff',
                        borderTop: mobileOpen ? '1px solid #e2e8f0' : 'none',
                    }}>
                        <div style={{ padding: '0.9rem 1.25rem 1.5rem', maxWidth: '680px', margin: '0 auto' }}>
                            {headerMenuItems.map((item, idx) => {
                                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                                const expanded = !!mobileExpanded[idx];

                                return (
                                    <div key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                                            <Link
                                                href={item.url}
                                                style={{
                                                    flex: 1, padding: '0.78rem 0.25rem',
                                                    color: isActive(item.url) ? 'var(--accent-gold)' : '#0f172a',
                                                    textDecoration: 'none', fontSize: '0.92rem', fontWeight: isActive(item.url) ? 700 : 600,
                                                }}
                                            >
                                                {item.label}
                                            </Link>
                                            {hasChildren && (
                                                <button
                                                    type="button"
                                                    aria-label={`Expand ${item.label}`}
                                                    onClick={() => setMobileExpanded(prev => ({ ...prev, [idx]: !prev[idx] }))}
                                                    style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', color: '#475569', padding: '0.38rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                                                >
                                                    <ChevronDown size={16} style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                                </button>
                                            )}
                                        </div>
                                        {hasChildren && expanded && (
                                            <div style={{ padding: '0.15rem 0 0.7rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', borderLeft: '2px solid var(--accent-gold)', marginLeft: '0.35rem', marginBottom: '0.45rem' }}>
                                                {item.children.map((sub, sIdx) => (
                                                    <Link key={sIdx} href={sub.url} style={{ color: isActive(sub.url) ? 'var(--accent-gold)' : '#334155', textDecoration: 'none', fontSize: '0.84rem', fontWeight: isActive(sub.url) ? 700 : 500, padding: '0.32rem 0.35rem', borderRadius: '6px', background: isActive(sub.url) ? 'var(--accent-gold-subtle)' : 'transparent' }}>
                                                        → {sub.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                                <Link
                                    href={auth?.user ? (isAdmin ? '/admin' : '/student') : '/login'}
                                    style={{
                                        flex: 1, minWidth: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem',
                                        padding: '0.78rem 1rem', background: 'var(--btn-primary-bg, var(--brand-gradient))',
                                        color: 'var(--btn-primary-text, #ffffff)', borderRadius: '8px', fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none',
                                    }}
                                >
                                    <GraduationCap size={16} />
                                    {auth?.user ? (isAdmin ? 'Open Admin Panel' : 'Open Student Portal') : 'Student Login'}
                                </Link>
                                <Link
                                    href="/contact"
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        padding: '0.78rem 1rem', border: '1px solid #cbd5e1', background: '#ffffff',
                                        color: '#0f172a', borderRadius: '8px', fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none',
                                    }}
                                >
                                    Contact Admissions
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>
                )
            )}

            {/* ─── Flash Messages ─── */}
            {showFlash && (flash?.success || flash?.error) && (
                <div style={{
                    position: 'fixed', top: isAdmin ? '120px' : '84px', right: '1.5rem',
                    zIndex: 9999, maxWidth: '420px', width: '90%',
                }}>
                    <div style={{
                        padding: '0.9rem 1.2rem',
                        background: flash.success ? '#064e3b' : '#7f1d1d',
                        border: `1px solid ${flash.success ? '#10b981' : '#ef4444'}`,
                        borderRadius: '10px', color: '#ffffff',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.28)', fontSize: '0.86rem', fontWeight: 500,
                    }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            {flash.success && <CheckCircle2 size={16} color="#34d399" />}
                            {flash.success || flash.error}
                        </span>
                        <button onClick={() => setShowFlash(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: '1.1rem', lineHeight: 1 }}>×</button>
                    </div>
                </div>
            )}

            {/* ─── Sticky Section Sub-Header Bar ─── */}
            {!currentPage?.hide_header && sectionSubNav && (
                <div
                    className="c2w-section-subheader"
                    style={{
                        position: 'sticky',
                        top: isAdmin ? '104px' : '66px',
                        zIndex: 8500,
                        background: 'rgba(248, 250, 252, 0.96)',
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                        borderBottom: '1px solid #e2e8f0',
                        boxShadow: scrolled ? '0 8px 24px rgba(15, 23, 42, 0.06)' : 'none',
                        padding: '0.62rem 0',
                        transition: 'box-shadow 0.2s ease',
                    }}
                >
                    <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>
                            {sectionSubNav.title}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                            {sectionSubNav.links.map(subLink => {
                                const isSubActive = cleanUrl === subLink.url;
                                return (
                                    <Link
                                        key={subLink.url}
                                        href={subLink.url}
                                        style={{
                                            padding: '0.35rem 0.9rem',
                                            borderRadius: '20px',
                                            fontSize: '0.78rem',
                                            fontWeight: isSubActive ? 700 : 600,
                                            textDecoration: 'none',
                                            background: isSubActive ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-primary)',
                                            color: isSubActive ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-secondary)',
                                            border: `1px solid ${isSubActive ? 'var(--accent-gold)' : 'var(--border-color)'}`,
                                        }}
                                    >
                                        {subLink.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Main Content ─── */}
            <main id="main-content" style={{ flex: 1, minWidth: 0, overflowX: 'clip' }}>
                {children}
            </main>

            {/* ─── CODE2WORK Footer (Dynamic Page-Builder Blocks or Refined 4-Col Footer) ─── */}
            {!currentPage?.hide_footer && (
                Array.isArray(footerBlocks) && footerBlocks.length > 0 ? (
                    <footer style={{ background: '#090e1a', borderTop: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
                        <BlockRenderer blocks={footerBlocks} courses={courses} isPublic={true} />
                        {!footerBlocks.some(b => b.type === 'footer_copyright') && (
                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: '#060a13', padding: '1.15rem 2rem' }}>
                                <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.82rem', color: '#94a3b8' }}>
                                    <span>{formatDynamicCopyright(settings?.footer_text, siteName)}</span>
                                    <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                        <Link href="/programs" style={{ color: '#94a3b8', textDecoration: 'none' }}>Programs</Link>
                                        <Link href="/pricing-scholarships" style={{ color: '#94a3b8', textDecoration: 'none' }}>Scholarships</Link>
                                        <Link href="/contact" style={{ color: '#94a3b8', textDecoration: 'none' }}>Contact Admissions</Link>
                                        {Array.isArray(legalPages) && legalPages.map((lp) => (
                                            <Link key={lp.slug} href={lp.url} style={{ color: '#cbd5e1', textDecoration: 'none' }}>
                                                {lp.title}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </footer>
                ) : (
                <footer style={{
                    background: 'linear-gradient(180deg, #0b1120 0%, #050811 100%)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    paddingTop: '2.75rem',
                    color: '#94a3b8',
                }}>
                    {/* Sleek Top CTA Banner Strip */}
                    <div style={{ maxWidth: '1320px', margin: '0 auto 2.75rem', padding: '0 clamp(1.25rem, 3vw, 2rem)' }}>
                        <div style={{
                            padding: '1.35rem 1.75rem',
                            borderRadius: '16px',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '1rem',
                        }}>
                            <div>
                                <div style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', marginBottom: '0.2rem' }}>
                                    NEXT COHORT ADMISSIONS OPEN
                                </div>
                                <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#ffffff' }}>
                                    Ready to turn real software engineering into your career?
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                                <Link
                                    href="/contact"
                                    style={{
                                        padding: '0.6rem 1.15rem',
                                        borderRadius: '9px',
                                        background: 'var(--btn-primary-bg, var(--brand-gradient))',
                                        color: 'var(--btn-primary-text, #ffffff)',
                                        fontSize: '0.82rem',
                                        fontWeight: 700,
                                        textDecoration: 'none',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.4rem',
                                    }}
                                >
                                    <span>Enroll / Talk to Advisor</span>
                                    <ArrowRight size={14} />
                                </Link>
                                <Link
                                    href={auth?.user ? (isAdmin ? '/admin' : '/student') : '/login'}
                                    style={{
                                        padding: '0.6rem 1.05rem',
                                        borderRadius: '9px',
                                        border: '1px solid rgba(255,255,255,0.18)',
                                        color: '#f8fafc',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                    }}
                                >
                                    {auth?.user ? (isAdmin ? 'Admin Panel' : 'Student Portal') : 'Student Login'}
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="c2w-footer-grid" style={{ maxWidth: '1320px', margin: '0 auto', padding: '0 clamp(1.25rem, 3vw, 2rem) 2.75rem', gap: '2.25rem' }}>
                        {/* Column 1: Brand & Social */}
                        <div>
                            <div style={{ marginBottom: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                {settings?.footer_logo ? (
                                    <img src={settings.footer_logo} alt={siteName} style={{ maxHeight: '36px', objectFit: 'contain' }} />
                                ) : (
                                    <>
                                        <div style={{
                                            width: '36px', height: '36px', borderRadius: '9px',
                                            background: 'var(--brand-gradient)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff',
                                        }}>
                                            <Terminal size={18} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '1rem', fontWeight: 800, letterSpacing: '0.06em', color: '#ffffff', fontFamily: 'var(--font-title)' }}>
                                                {siteName}
                                            </div>
                                            <div style={{ fontSize: '0.6rem', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                                {siteTagline}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                            <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.65, marginBottom: '1.15rem', maxWidth: '295px' }}>
                                {settings?.footer_description ? resolveBrandTokens(settings.footer_description, settings) : `${siteName} equips learners with practical engineering skills, mentor guidance, and career support.`}
                            </p>
                            {settings?.show_footer_social !== '0' && (
                                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                                    {[
                                        { label: 'LinkedIn', href: settings?.linkedin_link || settings?.linkedin },
                                        { label: 'Instagram', href: settings?.instagram_link || settings?.instagram },
                                        { label: 'YouTube', href: settings?.youtube_link || settings?.youtube },
                                        { label: 'X', href: settings?.twitter_link || settings?.twitter },
                                    ].filter(s => s.href).map(s => (
                                        <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={{
                                            padding: '0.32rem 0.65rem', borderRadius: '99px',
                                            border: '1px solid rgba(255,255,255,0.14)',
                                            background: 'rgba(255,255,255,0.04)',
                                            color: '#e2e8f0', fontSize: '0.72rem', fontWeight: 600, textDecoration: 'none',
                                        }}>
                                            {s.label}
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Column 2: Compact Quick Links (Proper Footer Menu) */}
                        <div>
                            <h4 style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', marginBottom: '0.95rem' }}>
                                Quick Links
                            </h4>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.62rem' }}>
                                {footerMenuItems.map((item, idx) => (
                                    <li key={idx}>
                                        <Link href={item.url} className="c2w-footer-link" style={{ color: '#cbd5e1', fontSize: '0.84rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                                            <ArrowRight size={11} style={{ color: 'var(--accent-gold-bright)', opacity: 0.78, flexShrink: 0 }} />
                                            <span>{item.label}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 3: Admissions & Support */}
                        <div>
                            <h4 style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', marginBottom: '0.95rem' }}>
                                Admissions &amp; Campus
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.84rem' }}>
                                <a href={`mailto:${email}`} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#cbd5e1', textDecoration: 'none' }}>
                                    <Mail size={14} style={{ color: 'var(--accent-gold-bright)', flexShrink: 0 }} /> {email}
                                </a>
                                <a href={`tel:${phone}`} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#cbd5e1', textDecoration: 'none' }}>
                                    <Phone size={14} style={{ color: 'var(--accent-gold-bright)', flexShrink: 0 }} /> {phone}
                                </a>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', color: '#94a3b8', lineHeight: 1.5 }}>
                                    <MapPin size={14} style={{ color: 'var(--accent-gold-bright)', flexShrink: 0, marginTop: '3px' }} /> {address}
                                </div>
                            </div>
                        </div>

                        {/* Column 4: Carded Newsletter */}
                        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '14px', padding: '1.25rem' }}>
                            <h4 style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', margin: '0 0 0.55rem' }}>
                                Weekly Tech Digest
                            </h4>
                            <p style={{ color: '#94a3b8', fontSize: '0.81rem', marginBottom: '0.85rem', lineHeight: 1.5 }}>
                                Free Python, React &amp; SQL guides, workshops, and scholarship alerts.
                            </p>
                            <form onSubmit={handleNewsletterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                                <input
                                    type="email"
                                    required
                                    value={newsletterForm.data.email}
                                    onChange={e => newsletterForm.setData('email', e.target.value)}
                                    placeholder="you@domain.com"
                                    style={{
                                        padding: '0.62rem 0.9rem',
                                        background: 'rgba(15,23,42,0.7)',
                                        border: '1px solid rgba(255,255,255,0.14)',
                                        borderRadius: '8px', color: '#fff', fontSize: '0.84rem', outline: 'none',
                                    }}
                                />
                                {newsletterForm.errors.email && (
                                    <span style={{ color: '#f87171', fontSize: '0.75rem' }}>{newsletterForm.errors.email}</span>
                                )}
                                <button
                                    type="submit"
                                    disabled={newsletterForm.processing}
                                    style={{
                                        padding: '0.64rem',
                                        background: 'var(--btn-primary-bg, var(--brand-gradient))',
                                        color: 'var(--btn-primary-text, #ffffff)', borderRadius: '8px', border: 'none',
                                        fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
                                    }}
                                >
                                    {newsletterForm.processing ? 'Subscribing...' : 'Subscribe Free'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Dedicated Bottom Footer Bar with Dynamic Year, Legal Policies & All Rights Reserved */}
                    <div className="c2w-subfooter-bar" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: '#03060c', padding: '1.15rem clamp(1.25rem, 3vw, 2rem)' }}>
                        <div className="c2w-subfooter-inner" style={{ maxWidth: '1320px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem 1.5rem', fontSize: '0.8rem', color: '#94a3b8' }}>
                            <span>{formatDynamicCopyright(settings?.footer_text, siteName)}</span>
                            <div className="c2w-subfooter-links" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem 1.15rem', flexWrap: 'wrap' }}>
                                <Link href="/blog" className="c2w-footer-link" style={{ color: '#94a3b8', textDecoration: 'none' }}>Blog</Link>
                                <Link href="/events" className="c2w-footer-link" style={{ color: '#94a3b8', textDecoration: 'none' }}>Workshops</Link>
                                <Link href="/pricing-scholarships" className="c2w-footer-link" style={{ color: '#94a3b8', textDecoration: 'none' }}>Scholarships</Link>
                                <Link href="/contact" className="c2w-footer-link" style={{ color: '#94a3b8', textDecoration: 'none' }}>Admissions</Link>
                                {Array.isArray(legalPages) && legalPages.length > 0 && (
                                    <>
                                        <span className="c2w-subfooter-divider" aria-hidden="true" style={{ color: 'rgba(148,163,184,0.35)' }}>|</span>
                                        {legalPages.map((lp) => (
                                            <Link key={lp.slug} href={lp.url} className="c2w-footer-link" style={{ color: '#cbd5e1', textDecoration: 'none', fontWeight: 500 }}>
                                                {lp.title}
                                            </Link>
                                        ))}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </footer>
                )
            )}
        </div>
    );
}
