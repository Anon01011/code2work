import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import DOMPurify from 'dompurify';
import { safeHttpUrl } from '@/utils/safeUrl';
import { getBrandInitials, getContactEmail, getSiteName, resolveBrandTokens } from '@/lib/branding';

import {
    Sparkles, Zap, Globe, Star, Crown, ShieldCheck, Award,
    Music, Calendar, MapPin, User, CheckCircle2, ArrowRight,
    ChevronRight, Clock, Mail, Phone, Share2, Heart, Sliders,
    Layers, Search, Plus, ExternalLink, X, ChevronDown, Check,
    Quote, Tag, TrendingUp, Ticket, GraduationCap, BookOpen, Code2, FileCode2, PlayCircle, Terminal, ShoppingCart
} from 'lucide-react';

function CourseEnrollModal({
    open,
    onClose,
    courses = [],
    initialCourse = null,
    modalTitle = '',
    modalSubtitle = '',
    contactPhone = '+1 (800) 555-0248',
    contactEmail = 'admissions@example.com',
}) {
    const defaultCourseId = initialCourse?.id ? String(initialCourse.id) : (courses[0]?.id ? String(courses[0].id) : '');
    const { data, setData, post, processing, errors, reset, wasSuccessful } = useForm({
        name: '',
        email: '',
        phone: '',
        course_id: defaultCourseId,
        subject: initialCourse?.title ? `Course Enrollment & Details Inquiry — ${initialCourse.title}` : 'Course Enrollment & Details Inquiry',
        message: initialCourse?.title
            ? `Hi Admissions team, please send me the full syllabus, upcoming cohort dates, and enrollment steps for ${initialCourse.title}.`
            : 'Hi Admissions team, please contact me with course details and enrollment guidance.',
    });

    React.useEffect(() => {
        if (!open) return;
        const cid = initialCourse?.id ? String(initialCourse.id) : (courses[0]?.id ? String(courses[0].id) : '');
        const chosen = courses.find(c => String(c.id) === cid) || initialCourse;
        setData(prev => ({
            ...prev,
            course_id: cid,
            subject: chosen?.title ? `Course Enrollment & Details Inquiry — ${chosen.title}` : prev.subject,
            message: chosen?.title
                ? `Hi Admissions team, please send me the full syllabus, upcoming cohort dates, and enrollment steps for ${chosen.title}.`
                : prev.message,
        }));
    }, [open, initialCourse?.id]);

    if (!open) return null;

    const selectedCourse = courses.find(c => String(c.id) === String(data.course_id)) || initialCourse;
    const safePhoneHref = `tel:${String(contactPhone || '+18005550248').replace(/[^0-9+]/g, '')}`;

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/contact/submit', {
            preserveScroll: true,
            onSuccess: () => {
                reset('name', 'email', 'phone');
            },
        });
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(2, 6, 23, 0.72)',
                backdropFilter: 'blur(5px)',
                zIndex: 99999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
                overflowY: 'auto',
            }}
        >
            <div
                onClick={e => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '820px',
                    maxHeight: '92vh',
                    overflowY: 'auto',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-primary, #0f172a)',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    borderRadius: '18px',
                    padding: '1.65rem',
                    boxShadow: '0 25px 60px rgba(2, 6, 23, 0.45)',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-gold, #ff0000)' }}>
                            COURSE DETAILS &amp; ADMISSIONS ENQUIRY
                        </span>
                        <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.35rem', fontWeight: 800, fontFamily: 'var(--font-title)' }}>
                            {modalTitle || (selectedCourse ? `Enroll in ${selectedCourse.title}` : 'Request Course Details & Enrollment')}
                        </h3>
                        <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary, #475569)' }}>
                            {modalSubtitle || 'Submit your details below. Your inquiry will be emailed to our admissions team and saved for enrollment assignment.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close enrollment form"
                        style={{ background: 'transparent', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '8px', padding: '0.4rem', cursor: 'pointer', color: 'var(--text-secondary)' }}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: selectedCourse ? 'minmax(230px, 0.9fr) 1.25fr' : '1fr', gap: '1.35rem', alignItems: 'start' }} className="c2w-template-customizer-grid">
                    {selectedCourse && (
                        <div style={{ background: 'var(--hero-surface, #0f172a)', color: '#f8fafc', borderRadius: '14px', padding: '1.25rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-gold-bright, #34d399)', marginBottom: '0.3rem' }}>
                                {selectedCourse.category}
                            </div>
                            <h4 style={{ margin: '0 0 0.65rem', fontSize: '1.08rem', fontWeight: 800, color: '#ffffff' }}>
                                {selectedCourse.title}
                            </h4>
                            <p style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.55, margin: '0 0 0.9rem' }}>
                                {selectedCourse.description}
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.8rem', color: '#e2e8f0', marginBottom: '1rem' }}>
                                <div><Clock size={13} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-gold-bright)' }} /> Duration: <strong>{selectedCourse.duration}</strong></div>
                                <div><Layers size={13} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-gold-bright)' }} /> {selectedCourse.total_lessons} Lessons • {selectedCourse.level}</div>
                                <div><User size={13} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--accent-gold-bright)' }} /> Faculty: {selectedCourse.instructor_name}</div>
                            </div>
                            {Array.isArray(selectedCourse.modules) && selectedCourse.modules.length > 0 && (
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '0.75rem' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#94a3b8', marginBottom: '0.4rem' }}>Key Modules</div>
                                    {selectedCourse.modules.slice(0, 4).map((m, i) => (
                                        <div key={i} style={{ fontSize: '0.76rem', color: '#cbd5e1', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                            <CheckCircle2 size={12} color="#10b981" style={{ flexShrink: 0 }} /> <span>{m}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.78rem' }}>
                                <a href={safePhoneHref} style={{ color: 'var(--accent-gold-bright, #34d399)', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <Phone size={13} /> Call Admissions: {contactPhone}
                                </a>
                                <span style={{ color: '#94a3b8', fontSize: '0.74rem' }}>Notifies {contactEmail}</span>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        {wasSuccessful && (
                            <div style={{ padding: '0.75rem 0.9rem', borderRadius: '10px', background: 'rgba(16,185,129,0.12)', border: '1px solid #10b981', color: '#065f46', fontSize: '0.82rem', fontWeight: 600 }}>
                                Inquiry received! An email has been dispatched to our admissions team ({contactEmail}) and your enrollment request is queued.
                            </div>
                        )}

                        <div>
                            <label className="form-label">Full Name *</label>
                            <input type="text" required className="form-control" value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Your full name" />
                            {errors.name && <div style={{ color: 'var(--error)', fontSize: '0.76rem' }}>{errors.name}</div>}
                        </div>

                        <div className="c2w-modal-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                            <div>
                                <label className="form-label">Email Address *</label>
                                <input type="email" required className="form-control" value={data.email} onChange={e => setData('email', e.target.value)} placeholder="you@example.com" />
                                {errors.email && <div style={{ color: 'var(--error)', fontSize: '0.76rem' }}>{errors.email}</div>}
                            </div>
                            <div>
                                <label className="form-label">Phone Number *</label>
                                <input type="text" required className="form-control" value={data.phone} onChange={e => setData('phone', e.target.value)} placeholder="+1 (555) 012-3456" />
                                {errors.phone && <div style={{ color: 'var(--error)', fontSize: '0.76rem' }}>{errors.phone}</div>}
                            </div>
                        </div>

                        {courses.length > 0 && (
                            <div>
                                <label className="form-label">Select Course Program *</label>
                                <select
                                    className="form-control"
                                    value={data.course_id}
                                    onChange={e => {
                                        const cid = e.target.value;
                                        const c = courses.find(item => String(item.id) === cid);
                                        setData(prev => ({
                                            ...prev,
                                            course_id: cid,
                                            subject: c ? `Course Enrollment & Details Inquiry — ${c.title}` : prev.subject,
                                        }));
                                    }}
                                >
                                    <option value="">General Program Guidance</option>
                                    {courses.map(c => (
                                        <option key={c.id} value={c.id}>{c.title} ({c.duration})</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="form-label">Enrollment Questions / Preferred Batch</label>
                            <textarea rows={3} required className="form-control" value={data.message} onChange={e => setData('message', e.target.value)} />
                            {errors.message && <div style={{ color: 'var(--error)', fontSize: '0.76rem' }}>{errors.message}</div>}
                        </div>

                        <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', flexWrap: 'wrap', paddingTop: '0.25rem' }}>
                            <a href={safePhoneHref} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}>
                                <Phone size={13} /> Call Now
                            </a>
                            <button type="submit" disabled={processing} className="btn btn-primary" style={{ flex: 1, minWidth: '200px' }}>
                                {processing ? 'Sending Inquiry...' : 'Submit Enrollment Inquiry'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

// Icon Map helper for icon_box
const ICON_MAP = {
    Sparkles, Zap, Globe, Star, Crown, ShieldCheck, Award,
    Music, Calendar, MapPin, User, CheckCircle2, ArrowRight,
    Clock, Mail, Phone, Share2, Heart, Sliders, Layers, Ticket
};

function getIconComponent(iconName) {
    if (!iconName) return Sparkles;
    return ICON_MAP[iconName] || Sparkles;
}

// Helper to render plain text or HTML formatted strings safely
function renderHTML(content, style = {}) {
    if (content === null || content === undefined || content === '') return null;
    if (typeof content !== 'string') return content;

    const hasHtmlTags = /<[a-z][\s\S]*>/i.test(content);
    if (hasHtmlTags) {
        // Sanitize HTML to prevent XSS — strip dangerous tags/attributes
        const cleanHtml = DOMPurify.sanitize(content, {
            ALLOWED_TAGS: ['b', 'i', 'u', 'strong', 'em', 'br', 'p', 'ul', 'ol',
                'li', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                'span', 'div', 'blockquote', 'code', 'pre'],
            ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'style', 'id'],
            FORBID_SCRIPTS: true,
            ALLOW_UNKNOWN_PROTOCOLS: false,
        });
        return (
            <span
                style={{ display: 'inline-block', width: '100%', ...style }}
                dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
        );
    }

    if (content.includes('\n')) {
        const lines = content.split('\n');
        return lines.map((line, idx) => (
            <React.Fragment key={idx}>
                {line}
                {idx < lines.length - 1 && <br />}
            </React.Fragment>
        ));
    }

    return content;
}

export default function BlockRenderer({
    blocks,
    featuredEvents,
    events,
    courses,
    latestPosts,
    instructors,
    materials,
    lmsStats,
    filters,
    contactForm,
    onSearchChange,
    onSearchSubmit,
    onSearchClear,
    isPublic = false,
    blockIndex = null,
    onColumnDrop = null,
    onSelectWidget = null,
    selectedWidgetId = null
}) {
    const pageProps = usePage().props;
    const { settings, auth } = pageProps;
    const siteName = getSiteName(settings);
    const brandInitials = getBrandInitials(siteName);
    const brandEmail = getContactEmail(settings);
    const liveCourses = Array.isArray(courses) ? courses : (pageProps.courses || []);
    const liveInstructors = Array.isArray(instructors) ? instructors : (Array.isArray(pageProps.instructors) ? pageProps.instructors : []);
    const livePosts = Array.isArray(latestPosts) ? latestPosts : (pageProps.latestPosts || []);
    const liveFeaturedEvents = Array.isArray(featuredEvents) ? featuredEvents : (pageProps.featuredEvents || []);
    const liveMaterials = Array.isArray(materials) ? materials : (pageProps.materials || []);
    const liveLmsStats = lmsStats || pageProps.lmsStats || {};
    const liveSelectedCourse = pageProps.selectedCourse || null;
    const liveSectionSlug = pageProps.sectionSlug || null;
    const liveActiveTopic = pageProps.activeTopic || null;

    // Keep track of expanded FAQ questions. Key format: `${blockId}-${itemIndex}`
    const [expandedFaqs, setExpandedFaqs] = useState({});

    // Slide index state: key format: `${blockId}`
    const [slideIndices, setSlideIndices] = useState({});

    // Interactive LMS Hero / Student Journey / Course Grid UI states
    const [activeJourneySteps, setActiveJourneySteps] = useState({});
    const [courseFilters, setCourseFilters] = useState({});

    // Interactive Course Details & Enrollment Inquiry Modal state
    const [enrollModal, setEnrollModal] = useState({
        open: false,
        course: null,
        modalTitle: '',
        modalSubtitle: '',
        phone: '',
    });

    const openEnrollModal = (courseObj = null, opts = {}) => {
        setEnrollModal({
            open: true,
            course: courseObj || liveSelectedCourse || liveCourses[0] || null,
            modalTitle: opts.modalTitle || '',
            modalSubtitle: opts.modalSubtitle || '',
            phone: opts.phone || '',
        });
    };

    if (!blocks || !Array.isArray(blocks)) return null;

    const toggleFaq = (blockId, idx) => {
        const key = `${blockId}-${idx}`;
        setExpandedFaqs(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const handleNextSlide = (blockId, totalSlides) => {
        setSlideIndices(prev => {
            const current = prev[blockId] || 0;
            return {
                ...prev,
                [blockId]: (current + 1) % totalSlides
            };
        });
    };

    const handlePrevSlide = (blockId, totalSlides) => {
        setSlideIndices(prev => {
            const current = prev[blockId] || 0;
            return {
                ...prev,
                [blockId]: (current - 1 + totalSlides) % totalSlides
            };
        });
    };

    // Safe URL normalizer rejecting javascript:/vbscript:/data: URIs across links and CSS urls
    const safeUrl = (url, fallback = '#') => safeHttpUrl(url, fallback, true);

    const getHexLuminance = (hex) => {
        if (!hex || typeof hex !== 'string') return null;
        const clean = hex.trim().replace('#', '');
        const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
        if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
        const r = parseInt(full.slice(0, 2), 16);
        const g = parseInt(full.slice(2, 4), 16);
        const b = parseInt(full.slice(4, 6), 16);
        return r * 0.299 + g * 0.587 + b * 0.114;
    };

    // Helper to format YouTube watch URL into safe embed URLs
    const getEmbedUrl = (url, options = {}) => {
        const clean = safeUrl(url, '');
        if (!clean || (!/^https?:\/\//i.test(clean) && !clean.startsWith('/'))) return '';
        let embed = clean;
        let id = '';
        let isYouTube = false;
        let isVimeo = false;

        if (clean.includes('youtube.com/watch?v=')) {
            id = (clean.split('v=')[1]?.split('&')[0] || '').replace(/[^a-zA-Z0-9_-]/g, '');
            embed = `https://www.youtube.com/embed/${id}`;
            isYouTube = true;
        } else if (clean.includes('youtu.be/')) {
            id = (clean.split('youtu.be/')[1]?.split('?')[0] || '').replace(/[^a-zA-Z0-9_-]/g, '');
            embed = `https://www.youtube.com/embed/${id}`;
            isYouTube = true;
        } else if (clean.includes('vimeo.com/')) {
            id = (clean.split('vimeo.com/')[1]?.split('?')[0] || '').replace(/[^a-zA-Z0-9_-]/g, '');
            embed = `https://player.vimeo.com/video/${id}`;
            isVimeo = true;
        }

        const params = [];
        if (options.autoplay) {
            params.push('autoplay=1');
            params.push('mute=1');
        } else if (options.muted) {
            params.push('mute=1');
        }
        if (options.loop) {
            params.push('loop=1');
            if (isYouTube && id) {
                params.push(`playlist=${id}`);
            }
        }
        if (options.show_controls === false) {
            params.push('controls=0');
        } else if (options.show_controls === true) {
            params.push('controls=1');
        }

        if (params.length > 0) {
            embed += (embed.includes('?') ? '&' : '?') + params.join('&');
        }

        return embed;
    };

    // Style helper to resolve default vertical paddings for blocks if not overridden
    const getDefaultPadding = (type) => {
        switch (type) {
            case 'hero':
                return { top: '8rem', bottom: '8rem' };
            case 'rich_text':
            case 'features':
            case 'recent_events':
            case 'testimonials':
            case 'faqs':
            case 'pricing':
            case 'video_embed':
            case 'contact_info':
                return { top: '6rem', bottom: '6rem' };
            case 'events_list':
            case 'gallery':
            case 'cta_banner':
                return { top: '4rem', bottom: '4rem' };
            default:
                return { top: '0px', bottom: '0px' };
        }
    };

    return (
        <>
            {blocks.map((block) => {
                const styles = block.data?.styles || {};
                const advanced = block.data?.advanced || {};

                // Compute standard spacings
                const defaultPadding = getDefaultPadding(block.type);

                // Compute Section Height & Min-Height (Elementor Style)
                let minHeight = 'auto';
                if (styles.height_mode === 'fit_screen') {
                    minHeight = '100vh';
                } else if (styles.height_mode === 'custom' && styles.min_height) {
                    minHeight = `${styles.min_height}px`;
                }

                // Compute Vertical Alignment flex styling
                const verticalAlign = styles.vertical_align === 'middle' ? 'center' : styles.vertical_align === 'bottom' ? 'flex-end' : 'flex-start';

                // Box Shadow calculation
                let boxShadow = 'none';
                if (styles.box_shadow === 'subtle') boxShadow = '0 10px 30px rgba(0,0,0,0.3)';
                else if (styles.box_shadow === 'deep') boxShadow = '0 20px 50px rgba(0,0,0,0.6)';
                else if (styles.box_shadow === 'glass') boxShadow = '0 8px 32px 0 rgba(0,0,0,0.37)';
                else if (styles.box_shadow === 'glow') boxShadow = '0 0 25px var(--accent-soft-border)';

                const fontFamily = styles.font_family === 'serif' ? 'var(--font-title, serif)' : styles.font_family === 'mono' ? 'monospace' : styles.font_family === 'sans' ? 'sans-serif' : 'inherit';

                const formatCSSValue = (val, fallback = undefined) => {
                    if (val === undefined || val === null || val === '') return fallback;
                    const str = String(val).trim();
                    if (/^-?\d+(\.\d+)?$/.test(str)) return `${str}px`;
                    return str;
                };

                const resolvedBgColor = styles.bg_color || 'transparent';
                const lowerBg = String(resolvedBgColor).toLowerCase().trim();
                const bgLum = getHexLuminance(lowerBg);
                const isBgDarkByLuminance = bgLum !== null ? bgLum < 140 : false;
                const isBgLightExplicit = bgLum !== null ? bgLum >= 190 : false;

                const rawBgImgOpacity = styles.bg_image_opacity;
                const resolvedBgImgOpacity = rawBgImgOpacity !== undefined && rawBgImgOpacity !== ''
                    ? Math.min(1, Math.max(0, Number(rawBgImgOpacity) > 1 ? Number(rawBgImgOpacity) / 100 : Number(rawBgImgOpacity)))
                    : 1;

                const hasCustomOverlay = !!(
                    (styles.bg_overlay_color && styles.bg_overlay_color !== 'transparent') ||
                    styles.bg_overlay_image ||
                    (styles.bg_overlay_opacity !== undefined && styles.bg_overlay_opacity !== '')
                );
                const rawOverlayOpacity = styles.bg_overlay_opacity;
                const resolvedOverlayOpacity = rawOverlayOpacity !== undefined && rawOverlayOpacity !== ''
                    ? Math.min(1, Math.max(0, Number(rawOverlayOpacity) > 1 ? Number(rawOverlayOpacity) / 100 : Number(rawOverlayOpacity)))
                    : (styles.bg_image ? 0.62 : (hasCustomOverlay ? 0.55 : 0));

                const resolvedOverlayColor = (styles.bg_overlay_color && styles.bg_overlay_color !== 'transparent')
                    ? styles.bg_overlay_color
                    : (styles.bg_image && !styles.bg_overlay_image && (!styles.bg_gradient || !/rgba?\(|hsla?\(/i.test(styles.bg_gradient)) ? '#0b1120' : 'transparent');

                const overlayLum = getHexLuminance(resolvedOverlayColor);
                const isLightOverlay = overlayLum !== null
                    ? (overlayLum >= 185 && resolvedOverlayOpacity >= 0.4)
                    : (/rgba?\(\s*255\s*,\s*255\s*,\s*255/i.test(String(resolvedOverlayColor)) && resolvedOverlayOpacity >= 0.4);
                const isDarkOverlay = overlayLum !== null
                    ? (overlayLum < 140 && resolvedOverlayOpacity >= 0.35)
                    : (resolvedOverlayColor !== 'transparent' && !isLightOverlay && resolvedOverlayOpacity >= 0.35);

                const isGradientTranslucent = !!(styles.bg_gradient && /rgba?\(|hsla?\(/i.test(styles.bg_gradient) && !/,\s*1\)/.test(styles.bg_gradient));
                const safeOverlayImage = safeUrl(styles.bg_overlay_image, '');
                const resolvedOverlayBgImage = safeOverlayImage
                    ? `url(${safeOverlayImage})`
                    : (styles.bg_image && isGradientTranslucent ? styles.bg_gradient : 'none');

                const safeSectionBgImage = safeUrl(styles.bg_image, '');
                const hasBgOverlayLayer = Boolean(
                    (safeSectionBgImage && resolvedOverlayOpacity > 0) ||
                    (styles.bg_overlay_color && styles.bg_overlay_color !== 'transparent' && resolvedOverlayOpacity > 0) ||
                    (safeOverlayImage && resolvedOverlayOpacity > 0)
                );

                const resolvedBgImage = (!safeSectionBgImage && styles.bg_gradient) ? styles.bg_gradient : 'none';

                const isDarkBg = !!(
                    isDarkOverlay ||
                    (safeSectionBgImage && !isLightOverlay && !isBgLightExplicit) ||
                    (styles.bg_gradient && !isLightOverlay && (styles.bg_gradient.includes('#1') || styles.bg_gradient.includes('#2') || styles.bg_gradient.includes('#0'))) ||
                    ['#161412', '#121210', '#161614', '#1a1a18', '#000000', '#111110', '#251f18', '#0e0c08', '#141412', '#161107', '#221c11', '#1c1712', '#1a1410'].includes(lowerBg) ||
                    (!isLightOverlay && isBgDarkByLuminance)
                );

                const isDarkBlockBg = isDarkBg;

                const hasCustomTextColor = !!(styles.text_color && styles.text_color !== 'inherit');
                const userTextColor = hasCustomTextColor ? styles.text_color : null;

                const isDefaultTransparent = resolvedBgColor === 'transparent' && !styles.bg_image && !styles.bg_gradient && !hasCustomOverlay;

                const resolvedTextColor = userTextColor
                    ? userTextColor
                    : (isDarkBlockBg ? '#fcfbfa' : (isDefaultTransparent ? 'var(--text-primary)' : '#0f172a'));

                const primaryColor = userTextColor
                    ? userTextColor
                    : (isDarkBlockBg ? '#fcfbfa' : (isDefaultTransparent ? 'var(--text-primary)' : '#0f172a'));

                const secondaryColor = userTextColor
                    ? (userTextColor.startsWith('#') && userTextColor.length === 7 ? `${userTextColor}cc` : userTextColor)
                    : (isDarkBlockBg ? '#cbd5e1' : (isDefaultTransparent ? 'var(--text-secondary)' : '#475569'));

                const borderColor = isDarkBlockBg ? 'rgba(255,255,255,0.14)' : 'var(--border-color, #e2e8f0)';

                const resolvedBgPosition = styles.bg_position === 'custom'
                    ? `${styles.bg_pos_x !== undefined ? styles.bg_pos_x : 50}% ${styles.bg_pos_y !== undefined ? styles.bg_pos_y : 50}%`
                    : (styles.bg_position || 'center');

                const rawOpacity = styles.opacity;
                const resolvedOpacity = rawOpacity !== undefined && rawOpacity !== ''
                    ? Math.min(1, Math.max(0.05, Number(rawOpacity) > 1 ? Number(rawOpacity) / 100 : Number(rawOpacity)))
                    : undefined;

                const resolvedBackdropBlur = styles.backdrop_blur && Number(styles.backdrop_blur) > 0
                    ? `blur(${Math.min(40, Math.max(0, parseInt(styles.backdrop_blur, 10) || 0))}px)`
                    : undefined;

                const rawCustomWidth = parseInt(styles.custom_width || 1200, 10);
                const resolvedContainerWidth = styles.content_width === 'full_width'
                    ? '100%'
                    : styles.content_width === 'custom' && !Number.isNaN(rawCustomWidth)
                        ? `${Math.max(400, Math.min(1920, rawCustomWidth))}px`
                        : undefined;

                const wrapperStyle = {
                    backgroundColor: resolvedBgColor,
                    backgroundImage: resolvedBgImage,
                    backgroundSize: styles.bg_size || 'cover',
                    backgroundPosition: resolvedBgPosition,
                    backgroundRepeat: styles.bg_repeat || 'no-repeat',
                    backgroundAttachment: styles.bg_attachment || 'scroll',
                    fontFamily: fontFamily,
                    color: resolvedTextColor,
                    fontSize: formatCSSValue(styles.font_size, undefined),
                    paddingTop: formatCSSValue(styles.padding_top, defaultPadding.top),
                    paddingBottom: formatCSSValue(styles.padding_bottom, defaultPadding.bottom),
                    paddingLeft: formatCSSValue(styles.padding_left, undefined),
                    paddingRight: formatCSSValue(styles.padding_right, undefined),
                    marginTop: formatCSSValue(styles.margin_top, '0px'),
                    marginBottom: formatCSSValue(styles.margin_bottom, '0px'),
                    marginLeft: formatCSSValue(styles.margin_left, undefined),
                    marginRight: formatCSSValue(styles.margin_right, undefined),
                    borderRadius: formatCSSValue(styles.border_radius, '0px'),
                    border: styles.border_style && styles.border_style !== 'none'
                        ? `${formatCSSValue(styles.border_width, '1px')} ${styles.border_style} ${styles.border_color || 'var(--border-color, #e2e8f0)'}`
                        : 'none',
                    boxShadow: boxShadow,
                    textAlign: styles.align || 'left',
                    letterSpacing: styles.letter_spacing || undefined,
                    lineHeight: styles.line_height || undefined,
                    position: 'relative',
                    overflow: styles.overflow === 'visible' ? 'visible' : 'hidden',
                    opacity: resolvedOpacity,
                    backdropFilter: resolvedBackdropBlur,
                    WebkitBackdropFilter: resolvedBackdropBlur,
                    ...(resolvedContainerWidth ? { '--block-container-width': resolvedContainerWidth } : {}),
                    ...(styles.btn_bg_color && styles.btn_bg_color !== 'transparent' ? { '--btn-primary-bg': styles.btn_bg_color } : {}),
                    ...(styles.btn_text_color && styles.btn_text_color !== 'inherit' ? { '--btn-primary-text': styles.btn_text_color } : {}),
                    ...(styles.btn_radius !== undefined && styles.btn_radius !== '' ? { '--widget-btn-radius': `${parseInt(styles.btn_radius, 10) || 8}px` } : {}),
                    ...(styles.card_bg_color && styles.card_bg_color !== 'transparent' ? { '--widget-card-bg': styles.card_bg_color } : {}),
                    ...(styles.heading_color && styles.heading_color !== 'inherit' ? { '--widget-heading-color': styles.heading_color } : {}),
                    minHeight: minHeight,
                    display: minHeight !== 'auto' ? 'flex' : 'block',
                    flexDirection: 'column',
                    justifyContent: styles.justify_content || (minHeight !== 'auto' ? verticalAlign : undefined),
                    alignItems: styles.align_items || undefined,
                    gap: (styles.row_gap || styles.col_gap) ? `${styles.row_gap || '0'} ${styles.col_gap || '0'}` : undefined,
                    zIndex: advanced.z_index !== undefined && advanced.z_index !== '' ? parseInt(advanced.z_index) : undefined,
                };





                // Compute animation & responsive visibility utilities
                const animationClass = advanced.animation && advanced.animation !== 'none'
                    ? `animate-${advanced.animation}`
                    : '';

                const hideDesktopClass = (advanced.hide_desktop || styles.hide_desktop) ? 'hide-desktop' : '';
                const hideTabletClass = (advanced.hide_tablet || styles.hide_tablet) ? 'hide-tablet' : '';
                const hideMobileClass = (advanced.hide_mobile || styles.hide_mobile) ? 'hide-mobile' : '';

                const widthClass = styles.content_width === 'full_width' ? 'widget-block-fullwidth' : '';
                const hoverClass = ['lift', 'glow', 'scale'].includes(styles.hover_effect) ? `elem-hover-${styles.hover_effect}` : '';

                const mobileLayoutClass = advanced.mobile_layout === 'horizontal_scroll' ? 'mobile-scroll-container' : advanced.mobile_layout === 'force_stack' ? 'mobile-force-stack' : advanced.mobile_layout === 'keep_grid' ? 'mobile-keep-grid' : '';
                const mobileTextAlignClass = advanced.mobile_text_align === 'center' ? 'mobile-text-center' : advanced.mobile_text_align === 'left' ? 'mobile-text-left' : '';
                const mobilePaddingClass = advanced.mobile_padding === 'compact' ? 'mobile-padding-compact' : advanced.mobile_padding === 'spacious' ? 'mobile-padding-spacious' : '';

                const customClass = advanced.css_class || '';
                const combinedClass = `widget-block-outer ${widthClass} ${hoverClass} ${animationClass} ${hideDesktopClass} ${hideTabletClass} ${hideMobileClass} ${mobileLayoutClass} ${mobileTextAlignClass} ${mobilePaddingClass} ${customClass}`.replace(/\s+/g, ' ').trim();


                const renderInner = () => {
                    switch (block.type) {
                        case 'section_container': {
                            const cols = parseInt(block.data.columns || 2);
                            const gridCols = `repeat(${cols}, 1fr)`;

                            return (
                                <div className={isPublic ? "container" : "container"}>
                                    <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: block.data.gap || '2rem', alignItems: 'stretch' }}
                                        className="section-col-grid"
                                    >
                                        {Array.from({ length: cols }).map((_, cIdx) => {
                                            const colKey = `col${cIdx + 1}_blocks`;
                                            const childBlocks = block.data[colKey] || [];
                                            const colTitle = block.data[`col${cIdx + 1}_title`];
                                            const colText = block.data[`col${cIdx + 1}_text`];
                                            const colCta = block.data[`col${cIdx + 1}_cta`];
                                            const colUrl = block.data[`col${cIdx + 1}_url`];

                                            return (
                                                <div
                                                    key={cIdx}
                                                    onDragOver={e => {
                                                        if (!isPublic && onColumnDrop) {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                        }
                                                    }}
                                                    onDrop={e => {
                                                        if (!isPublic && onColumnDrop) {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            onColumnDrop(e, blockIndex, cIdx);
                                                        }
                                                    }}
                                                    style={isPublic ? {
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                    } : {
                                                        padding: '1.25rem',
                                                        borderRadius: '8px',
                                                        background: 'rgba(255,255,255,0.02)',
                                                        border: '1px solid rgba(255,255,255,0.07)',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        justifyContent: 'space-between',
                                                        minHeight: '160px',
                                                        position: 'relative'
                                                    }}
                                                >

                                                    {childBlocks.length > 0 ? (
                                                        <BlockRenderer
                                                            blocks={childBlocks}
                                                            isPublic={isPublic}
                                                            onSelectWidget={onSelectWidget}
                                                            selectedWidgetId={selectedWidgetId}
                                                            onColumnDrop={onColumnDrop}
                                                        />
                                                    ) : (colTitle || colText || colCta) ? (

                                                        <div>
                                                            {colTitle && (
                                                                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent-gold)', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>
                                                                    {colTitle}
                                                                </h3>
                                                            )}
                                                            {colText && (
                                                                <p style={{ fontSize: '0.9rem', color: secondaryColor, lineHeight: 1.6, marginBottom: '1rem' }}>
                                                                    {colText}
                                                                </p>
                                                            )}
                                                            {colCta && (
                                                                <Link href={colUrl || '#'} className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.4rem 1rem' }}>
                                                                    {colCta}
                                                                </Link>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div
                                                            style={{
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                minHeight: '120px',
                                                                border: '2px dashed var(--accent-soft-border)',
                                                                borderRadius: '6px',
                                                                padding: '1rem',
                                                                textAlign: 'center',
                                                                background: 'var(--accent-gold-subtle)',
                                                                color: 'var(--accent-gold)',
                                                                transition: 'all 0.2s',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <div style={{
                                                                width: '34px',
                                                                height: '34px',
                                                                borderRadius: '50%',
                                                                border: '1.5px solid var(--accent-gold)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '1.3rem',
                                                                marginBottom: '0.35rem',
                                                                fontWeight: 400
                                                            }}>
                                                                +
                                                            </div>
                                                            <span style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.02em' }}>
                                                                Drag Widget Here
                                                            </span>
                                                        </div>
                                                    )}

                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        }


                        case 'hero': {
                            const hasBgImg = !!safeSectionBgImage;
                            const badgeText = resolveBrandTokens(block.data.badge || `${siteName.toUpperCase()} • TECH ACADEMY`, settings);
                            const heroDarkSurface = isDarkBlockBg;
                            return (
                                <div className="container" style={{ position: 'relative', zIndex: 2, textAlign: styles.align || 'center', maxWidth: '1050px', margin: '0 auto' }}>
                                    {badgeText && (
                                        <div className="pulse-badge" style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '0.55rem',
                                            padding: '0.45rem 1.25rem',
                                            borderRadius: '30px',
                                            background: heroDarkSurface ? 'rgba(255, 255, 255, 0.12)' : 'var(--accent-gold-subtle)',
                                            backdropFilter: 'blur(12px)',
                                            border: heroDarkSurface ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid var(--accent-soft-border)',
                                            color: heroDarkSurface ? '#ffffff' : 'var(--accent-gold)',
                                            fontSize: '0.76rem',
                                            fontWeight: 700,
                                            letterSpacing: '0.12em',
                                            textTransform: 'uppercase',
                                            marginBottom: '1.5rem',
                                            boxShadow: heroDarkSurface ? '0 4px 20px rgba(0,0,0,0.15)' : '0 4px 14px rgba(15,23,42,0.06)'
                                        }}>
                                            <Sparkles size={14} className="spin-slow" />
                                            <span>{badgeText}</span>
                                        </div>
                                    )}
                                    <h1 className="hero-title" style={{
                                        fontFamily: 'var(--font-title)',
                                        fontSize: 'clamp(2.3rem, 4.6vw, 4.1rem)',
                                        fontWeight: 800,
                                        lineHeight: 1.12,
                                        letterSpacing: '-0.02em',
                                        color: userTextColor || (heroDarkSurface ? '#ffffff' : '#0f172a'),
                                        textShadow: (heroDarkSurface && hasBgImg) ? '0 2px 24px rgba(0, 0, 0, 0.85)' : 'none',
                                        marginBottom: '1.25rem'
                                    }}>
                                        {renderHTML(block.data.title)}
                                    </h1>
                                    <div className="hero-subtitle" style={{
                                        fontSize: 'clamp(1rem, 1.8vw, 1.2rem)',
                                        lineHeight: 1.75,
                                        fontWeight: heroDarkSurface ? 300 : 400,
                                        color: userTextColor ? secondaryColor : (heroDarkSurface ? 'rgba(255, 255, 255, 0.92)' : '#475569'),
                                        margin: styles.align === 'left' ? '0 0 2.5rem 0' : styles.align === 'right' ? '0 0 2.5rem auto' : '0 auto 2.5rem auto',
                                        maxWidth: '780px',
                                        textShadow: (heroDarkSurface && hasBgImg) ? '0 2px 12px rgba(0, 0, 0, 0.75)' : 'none'
                                    }}>
                                        {renderHTML(block.data.subtitle)}
                                    </div>
                                    {(block.data.cta_text || block.data.secondary_cta_text) && (
                                        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', justifyContent: styles.align === 'left' ? 'flex-start' : styles.align === 'right' ? 'flex-end' : 'center' }}>
                                            {block.data.cta_text && (
                                                block.data.cta_action === 'enroll_modal' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => isPublic && openEnrollModal(liveSelectedCourse || liveCourses[0] || null)}
                                                        className="btn btn-primary btn-shimmer hover-float c2w-widget-btn"
                                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', padding: '0.9rem 2.2rem', fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}
                                                    >
                                                        <span>{renderHTML(block.data.cta_text)}</span>
                                                        <ArrowRight size={16} />
                                                    </button>
                                                ) : block.data.cta_action === 'call' ? (
                                                    <a href={`tel:${String(settings?.contact_phone || '+18005550248').replace(/[^0-9+]/g, '')}`} className="btn btn-primary btn-shimmer hover-float c2w-widget-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', padding: '0.9rem 2.2rem', fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                                        <span>{renderHTML(block.data.cta_text)}</span>
                                                        <Phone size={16} />
                                                    </a>
                                                ) : (
                                                    <Link href={safeUrl(block.data.cta_url)} className="btn btn-primary btn-shimmer hover-float c2w-widget-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', padding: '0.9rem 2.2rem', fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                                        <span>{renderHTML(block.data.cta_text)}</span>
                                                        <ArrowRight size={16} />
                                                    </Link>
                                                )
                                            )}
                                            {block.data.secondary_cta_text && (
                                                <Link
                                                    href={safeUrl(block.data.secondary_cta_url, '/contact')}
                                                    className="btn btn-secondary c2w-widget-btn"
                                                    style={{
                                                        display: 'inline-flex', alignItems: 'center', gap: '0.55rem', padding: '0.9rem 1.8rem', fontSize: '0.85rem',
                                                        background: heroDarkSurface ? 'rgba(255,255,255,0.1)' : '#ffffff',
                                                        color: heroDarkSurface ? '#ffffff' : '#0f172a',
                                                        border: heroDarkSurface ? '1px solid rgba(255,255,255,0.28)' : '1px solid #cbd5e1',
                                                    }}
                                                >
                                                    <span>{renderHTML(block.data.secondary_cta_text)}</span>
                                                </Link>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        case 'rich_text':
                            return (
                                <div className="container" style={{ textAlign: styles.align || 'left' }}>
                                    {block.data.title && (
                                        <div style={{ marginBottom: '1.5rem' }}>
                                            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-title)', color: primaryColor, letterSpacing: '0.02em', position: 'relative', display: 'inline-block' }}>
                                                {renderHTML(block.data.title)}
                                                <div style={{ height: '3px', width: '50px', background: 'linear-gradient(90deg, var(--accent-gold), transparent)', marginTop: '0.5rem', borderRadius: '2px' }} />
                                            </h2>
                                        </div>
                                    )}
                                    <div style={{ color: secondaryColor, fontSize: '1.08rem', lineHeight: '1.85', fontWeight: 400 }}>
                                        {renderHTML(block.data.text)}
                                    </div>
                                </div>
                            );

                        case 'features': {
                            const { title, subtitle, features, layout } = block.data || {};
                            const list = features || [];

                            if (layout === 'list') {
                                return (
                                    <div className="container">
                                        {title && <h2 className="section-title" style={{ textAlign: styles.align || 'center' }}>{renderHTML(title)}</h2>}
                                        {subtitle && <p className="section-subtitle" style={{ textAlign: styles.align || 'center' }}>{renderHTML(subtitle)}</p>}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '2.5rem', maxWidth: '900px', margin: '2.5rem auto 0' }}>
                                            {list.map((feat, idx) => (
                                                <div key={idx} className="hover-float" style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '1.5rem',
                                                    background: 'var(--bg-card, #ffffff)',
                                                    border: '1px solid var(--border-color, #e6e4df)',
                                                    borderRadius: '16px',
                                                    padding: '1.5rem 1.75rem',
                                                    boxShadow: '0 8px 25px -5px rgba(0,0,0,0.04)'
                                                }}>
                                                    <div style={{
                                                        width: '50px',
                                                        height: '50px',
                                                        borderRadius: '12px',
                                                        background: 'var(--btn-primary-bg, var(--brand-gradient, var(--accent-gold)))',
                                                        color: 'var(--btn-primary-text, #ffffff)',
                                                        fontWeight: 900,
                                                        fontSize: '1.1rem',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        fontFamily: 'var(--font-title)'
                                                    }}>
                                                        {String(idx + 1).padStart(2, '0')}
                                                    </div>
                                                    <div>
                                                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary, #1a1a18)', marginBottom: '0.35rem', fontFamily: 'var(--font-title)' }}>{renderHTML(feat.title)}</h3>
                                                        <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary, #555550)', margin: 0, lineHeight: 1.6 }}>{renderHTML(feat.desc)}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div className="container">
                                    {title && <h2 className="section-title" style={{ textAlign: styles.align || 'center' }}>{renderHTML(title)}</h2>}
                                    {subtitle && <p className="section-subtitle" style={{ textAlign: styles.align || 'center' }}>{renderHTML(subtitle)}</p>}
                                    <div className="features-grid">
                                        {list.map((feat, idx) => (
                                            <div className="feature-card card hover-float" key={idx} style={{ position: 'relative', overflow: 'hidden' }}>
                                                <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: 'radial-gradient(circle at top right, var(--accent-gold-subtle), transparent 70%)', pointerEvents: 'none' }} />
                                                <div className="feature-icon-wrapper">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </div>
                                                <h3 className="feature-card-title">{renderHTML(feat.title)}</h3>
                                                <div className="feature-card-desc">{renderHTML(feat.desc)}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'recent_events':
                            return (
                                <div className="container">
                                    {block.data.title && <h2 className="section-title" style={{ textAlign: styles.align || 'center', color: primaryColor }}>{block.data.title}</h2>}
                                    {(block.data.subtitle || 'Explore some of our major upcoming experiences.') && (
                                        <p className="section-subtitle" style={{ textAlign: styles.align || 'center', color: secondaryColor }}>{block.data.subtitle || 'Explore some of our major upcoming experiences.'}</p>
                                    )}
                                    <div className="event-grid">
                                        {featuredEvents && featuredEvents.length > 0 ? (
                                            featuredEvents.map((event) => (
                                                <div className="event-card" key={event.id} style={{
                                                    background: isDarkBlockBg ? '#221c11' : 'var(--bg-card, #ffffff)',
                                                    borderColor: isDarkBlockBg ? '#3b3520' : 'var(--border-color, #e6e4df)'
                                                }}>
                                                    <div className="event-card-img-wrapper">
                                                        {event.image_path ? (
                                                            <img src={event.image_path} alt={event.title} className="event-card-img" />
                                                        ) : (
                                                            <div className="event-card-placeholder">
                                                                <Calendar size={28} style={{ marginBottom: '0.4rem', color: 'var(--accent-gold)' }} />
                                                                <span>{siteName.toUpperCase()} WORKSHOP</span>
                                                            </div>
                                                        )}
                                                        <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: isDarkBlockBg ? '#0f172a' : 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)', border: `1px solid ${isDarkBlockBg ? 'var(--accent-soft-border)' : 'var(--accent-soft-border)'}`, padding: '0.3rem 0.7rem', borderRadius: '20px', fontSize: '0.72rem', color: 'var(--accent-gold)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                                                            <Calendar size={12} />
                                                            <span>{new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                                        </div>
                                                    </div>
                                                    <div className="event-card-body">
                                                        <div className="event-card-meta">
                                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-gold)' }}>
                                                                <MapPin size={13} style={{ color: 'var(--accent-gold)' }} />
                                                                <span style={{ color: secondaryColor }}>{event.location}</span>
                                                            </span>
                                                        </div>
                                                        <h3 className="event-card-title" style={{ color: primaryColor }}>{event.title}</h3>
                                                        <p className="event-card-desc" style={{ color: secondaryColor }}>{event.description}</p>
                                                        <Link href={`/events/${event.slug}`} className="event-card-link" style={{ color: 'var(--accent-gold)' }}>
                                                            <span>View Details</span>
                                                            <ArrowRight size={14} />
                                                        </Link>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: secondaryColor }}>
                                                No upcoming productions listed at the moment.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );

                        case 'contact_info': {
                            const isDark = isDarkBlockBg;
                            const textPrimary = isDark ? '#fcfbfa' : '#1a1612';
                            const textSecond = isDark ? 'rgba(252,251,250,0.68)' : '#4a4540';
                            const cardBg = isDark ? 'rgba(255,255,255,0.05)' : '#ffffff';
                            const cardBorder = isDark ? 'var(--accent-soft-border)' : 'var(--border-color, #e2e8f0)';
                            const iconBg = 'var(--accent-gold-subtle)';
                            const iconColor = 'var(--accent-gold)';
                            const inputBg = isDark ? 'rgba(255,255,255,0.07)' : 'var(--bg-secondary, #f4f4f5)';
                            const inputBorder = isDark ? 'var(--accent-soft-border)' : 'var(--border-color, #e2e8f0)';
                            const accentGold = 'var(--accent-gold-bright)';
                            const burn = 'var(--accent-gold)';

                            const contactItems = [
                                block.data.address ? { icon: <MapPin size={18} />, label: 'Headquarters', value: block.data.address } : null,
                                block.data.phone ? { icon: <Phone size={18} />, label: 'Phone', value: block.data.phone } : null,
                                block.data.email ? { icon: <Mail size={18} />, label: 'Email', value: block.data.email, isEmail: true } : null,
                                block.data.working_hours ? { icon: <Clock size={18} />, label: 'Business Hours', value: block.data.working_hours } : null,
                            ].filter(Boolean);

                            return (
                                <div className="container">
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'start' }} className="contact-grid">

                                        {/* ─ Left: info ─ */}
                                        <div>
                                            {block.data.title && (
                                                <div style={{ marginBottom: '0.75rem' }}>
                                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                                                        <div style={{ width: '24px', height: '1px', background: burn }} />
                                                        <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: burn }}>CONTACT</span>
                                                    </div>
                                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', fontWeight: 400, fontStyle: 'italic', lineHeight: 1.12, color: textPrimary, margin: '0 0 0.5rem' }}>
                                                        {block.data.title}
                                                    </h2>
                                                    <div style={{ width: '44px', height: '2px', background: `linear-gradient(to right, ${burn}, ${accentGold})`, margin: '0 0 1.25rem' }} />
                                                </div>
                                            )}
                                            {block.data.subtitle && (
                                                <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.92rem', lineHeight: 1.8, color: textSecond, fontWeight: 300, margin: '0 0 2.5rem' }}>
                                                    {block.data.subtitle}
                                                </p>
                                            )}

                                            {/* Contact items */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                                {contactItems.map((item, ci) => (
                                                    <div key={ci} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                                        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: iconBg, border: `1px solid ${cardBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: iconColor, flexShrink: 0 }}>
                                                            {item.icon}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: isDark ? 'rgba(214,194,154,0.55)' : '#9e9890', marginBottom: '0.2rem' }}>{item.label}</div>
                                                            {item.isEmail ? (
                                                                <a href={`mailto:${item.value}`} style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.9rem', color: accentGold, textDecoration: 'none', fontWeight: 500 }}>{item.value}</a>
                                                            ) : (
                                                                <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.9rem', color: textPrimary, fontWeight: 400, lineHeight: 1.5 }}>{item.value}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            {settings?.show_contact_social !== '0' && (
                                                <div style={{ display: 'flex', gap: '0.65rem', marginTop: '2rem', paddingTop: '1.5rem', borderTop: `1px solid ${cardBorder}` }}>
                                                    {[
                                                        { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0 -5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>, href: settings?.facebook_link, show: settings?.show_facebook_contact !== '0', title: 'Facebook' },
                                                        { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>, href: settings?.instagram_link, show: settings?.show_instagram_contact !== '0', title: 'Instagram' },
                                                        { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" /><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" /></svg>, href: settings?.youtube_link, show: settings?.show_youtube_contact !== '0', title: 'YouTube' },
                                                        { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>, href: settings?.linkedin_link, show: settings?.show_linkedin_contact !== '0', title: 'LinkedIn' },
                                                        { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" /></svg>, href: settings?.twitter_link, show: settings?.show_twitter_contact !== '0', title: 'Twitter' },
                                                    ].filter(i => i.href && i.show).map(({ icon, href, title }) => (
                                                        <a key={title} href={href} target="_blank" rel="noopener noreferrer" title={title} style={{
                                                            width: '38px', height: '38px', borderRadius: '8px',
                                                            background: iconBg, border: `1px solid ${cardBorder}`,
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            color: iconColor, transition: 'all 0.25s',
                                                            textDecoration: 'none'
                                                        }}
                                                            onMouseEnter={e => { e.currentTarget.style.background = burn; e.currentTarget.style.color = '#ffffff'; }}
                                                            onMouseLeave={e => { e.currentTarget.style.background = iconBg; e.currentTarget.style.color = iconColor; }}
                                                        >
                                                            {icon}
                                                        </a>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* ─ Right: form ─ */}
                                        <div>
                                            {contactForm ? contactForm : (
                                                <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '2.5rem', backdropFilter: isDark ? 'blur(12px)' : 'none', boxShadow: isDark ? '0 24px 48px rgba(0,0,0,0.35)' : '0 20px 40px rgba(0,0,0,0.06)' }}>
                                                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 400, fontStyle: 'italic', color: isDark ? accentGold : '#1a1612', margin: '0 0 0.35rem' }}>
                                                        {block.data.form_title || 'Send Us a Message'}
                                                    </h3>
                                                    {block.data.form_subtitle && (
                                                        <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.82rem', color: textSecond, margin: '0 0 1.75rem', fontWeight: 300 }}>{block.data.form_subtitle}</p>
                                                    )}
                                                    <form onSubmit={e => {
                                                        e.preventDefault();
                                                        const fd = new FormData(e.currentTarget);
                                                        router.post('/contact/submit', {
                                                            name: fd.get('name'),
                                                            email: fd.get('email'),
                                                            phone: fd.get('phone') || '',
                                                            course_id: fd.get('course_id') || '',
                                                            subject: fd.get('subject'),
                                                            message: fd.get('message'),
                                                        }, {
                                                            preserveScroll: true,
                                                            onSuccess: () => e.currentTarget.reset(),
                                                        });
                                                    }}>
                                                        {[
                                                            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Your full name' },
                                                            { name: 'email', label: 'Email Address', type: 'email', placeholder: 'your@email.com' },
                                                            { name: 'phone', label: 'Phone (Optional)', type: 'text', placeholder: '+1 (555) 012-3456', optional: true },
                                                            { name: 'subject', label: 'Subject', type: 'text', placeholder: 'Program or inquiry topic' },
                                                        ].map((f, fi) => (
                                                            <div key={fi} style={{ marginBottom: '1rem' }}>
                                                                <label style={{ display: 'block', marginBottom: '0.3rem', fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: isDark ? 'rgba(214,194,154,0.55)' : '#9e9890' }}>{f.label}</label>
                                                                <input name={f.name} type={f.type} required={!f.optional} placeholder={f.placeholder} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: `1px solid ${inputBorder}`, background: inputBg, color: textPrimary, boxSizing: 'border-box', fontFamily: 'Montserrat, sans-serif', fontSize: '0.88rem', outline: 'none' }} />
                                                            </div>
                                                        ))}
                                                        {liveCourses.length > 0 && (
                                                            <div style={{ marginBottom: '1rem' }}>
                                                                <label style={{ display: 'block', marginBottom: '0.3rem', fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: isDark ? 'rgba(214,194,154,0.55)' : '#9e9890' }}>Interested Program</label>
                                                                <select name="course_id" style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: `1px solid ${inputBorder}`, background: inputBg, color: textPrimary, boxSizing: 'border-box', fontFamily: 'Montserrat, sans-serif', fontSize: '0.88rem', outline: 'none' }}>
                                                                    <option value="">General Admissions Inquiry</option>
                                                                    {liveCourses.map(c => (
                                                                        <option key={c.id} value={c.id}>{c.title}</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                        )}
                                                        <div style={{ marginBottom: '1.5rem' }}>
                                                            <label style={{ display: 'block', marginBottom: '0.3rem', fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: isDark ? 'rgba(214,194,154,0.55)' : '#9e9890' }}>Message</label>
                                                            <textarea name="message" required placeholder="Tell us about your learning goals..." style={{ width: '100%', minHeight: '110px', padding: '0.75rem 1rem', borderRadius: '8px', border: `1px solid ${inputBorder}`, background: inputBg, color: textPrimary, boxSizing: 'border-box', fontFamily: 'Montserrat, sans-serif', fontSize: '0.88rem', resize: 'vertical', outline: 'none' }} />
                                                        </div>
                                                        <button type="submit" style={{ width: '100%', padding: '0.88rem', background: 'var(--btn-primary-bg, var(--brand-gradient))', color: 'var(--btn-primary-text, #ffffff)', border: 'none', borderRadius: '8px', fontFamily: 'Montserrat, sans-serif', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', boxShadow: '0 8px 24px var(--accent-soft-border)' }}>
                                                            <span>Send Inquiry</span>
                                                            <ArrowRight size={14} />
                                                        </button>
                                                    </form>
                                                </div>
                                            )}
                                        </div>

                                    </div>
                                </div>
                            );
                        }

                        case 'site_logo': {
                            const { logo_url, logo_image, logo_text, brand_name, tagline, href, logo_link, show_tagline } = block.data || {};
                            const resolvedLogo = logo_url || logo_image || settings?.header_logo;
                            const resolvedName = (logo_text || brand_name) && !['CODE2WORK'].includes((logo_text || brand_name || '').trim())
                                ? (logo_text || brand_name)
                                : siteName;
                            const resolvedLogoInitials = getBrandInitials(resolvedName);
                            return (
                                <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0' }}>
                                    <Link href={href || logo_link || '/'} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                        {resolvedLogo ? (
                                            <img src={resolvedLogo} alt={resolvedName} style={{ maxHeight: '42px', objectFit: 'contain' }} />
                                        ) : (
                                            <>
                                                <div style={{
                                                    width: '38px', height: '38px', borderRadius: '8px',
                                                    background: 'var(--brand-gradient)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontWeight: 900, fontSize: '0.9rem', color: '#ffffff',
                                                    fontFamily: 'var(--font-title)',
                                                }}>{resolvedLogoInitials}</div>
                                                <div>
                                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--text-primary)', fontFamily: 'var(--font-title)', lineHeight: 1 }}>
                                                        {resolvedName}
                                                    </div>
                                                    {show_tagline !== false && tagline && (
                                                        <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: '2px' }}>
                                                            {tagline}
                                                        </div>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </Link>
                                </div>
                            );
                        }

                        case 'navigation_menu': {
                            const { items, cta_text, cta_url } = block.data || {};
                            const menuItems = items || [
                                { label: 'Home', url: '/' },
                                { label: 'Programs', url: '/programs' },
                                { label: 'About Us', url: '/about' },
                                { label: 'Workshops', url: '/events' },
                                { label: 'Contact', url: '/contact' },
                            ];
                            return (
                                <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                                    <nav style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                                        {menuItems.map((item, mi) => (
                                            <a
                                                key={mi}
                                                href={safeUrl(item.url)}
                                                style={{
                                                    padding: '0.45rem 0.8rem', fontSize: '0.82rem', fontWeight: 600,
                                                    letterSpacing: '0.03em', color: primaryColor, textDecoration: 'none',
                                                    borderRadius: '6px', border: '1px solid transparent',
                                                }}
                                            >
                                                {item.label}
                                            </a>
                                        ))}
                                    </nav>
                                    {cta_text && (
                                        <a href={safeUrl(cta_url, '/contact')} style={{ display: 'inline-block', padding: '0.5rem 1.15rem', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--btn-primary-text, #ffffff)', background: 'var(--btn-primary-bg, var(--accent-gold))', borderRadius: '6px', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                                            {cta_text}
                                        </a>
                                    )}
                                </div>
                            );
                        }

                        case 'footer_copyright': {
                            const { copyright, links } = block.data || {};
                            const footerLinks = links || [
                                { label: 'Privacy Policy', url: '/contact' },
                                { label: 'Terms of Service', url: '/about' }
                            ];
                            const textCol = block.data?.styles?.text_color || '#94a3b8';
                            const year = String(new Date().getFullYear());
                            const renderedCopyright = (copyright || `© {year} ${siteName}. All Rights Reserved.`)
                                .replace(/\{year\}/gi, year)
                                .replace(/\{site_name\}/gi, siteName)
                                .replace(/©\s*\d{4}/, `© ${year}`);
                            return (
                                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 1rem', fontSize: '0.8rem', color: textCol, flexWrap: 'wrap', gap: '0.75rem' }}>
                                    <div>{renderedCopyright}</div>
                                    <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                                        {footerLinks.map((l, li) => (
                                            <a key={li} href={safeUrl(l.url)} style={{ color: textCol, textDecoration: 'none', opacity: 0.85 }}>{l.label}</a>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'events_list': {
                            const showSearch = block.data?.show_search !== false;
                            const limit = parseInt(block.data?.limit || 6);
                            return (
                                <div className="container">
                                    {(block.data?.title || block.data?.subtitle) && (
                                        <div style={{ textAlign: styles.align || 'center', marginBottom: '2rem' }}>
                                            {block.data?.title && <h2 className="section-title">{block.data.title}</h2>}
                                            {block.data?.subtitle && <p className="section-subtitle">{block.data.subtitle}</p>}
                                        </div>
                                    )}
                                    {/* Search Bar */}
                                    {showSearch && (
                                        <div className="search-wrapper">
                                            <form onSubmit={onSearchSubmit} className="search-form">
                                                <input
                                                    type="text"
                                                    className="form-control search-input"
                                                    placeholder="Search by title, location, or content..."
                                                    value={filters?.search || ''}
                                                    onChange={onSearchChange}
                                                />
                                                <button type="submit" className="btn btn-primary search-btn">Search</button>
                                                {filters?.search && (
                                                    <button
                                                        type="button"
                                                        onClick={onSearchClear}
                                                        className="btn btn-secondary"
                                                        style={{ marginLeft: '1rem', borderTopLeftRadius: 'var(--border-radius)', borderBottomLeftRadius: 'var(--border-radius)' }}
                                                    >
                                                        Clear
                                                    </button>
                                                )}
                                            </form>
                                        </div>
                                    )}

                                    {/* Events Grid */}
                                    <div className="event-grid">
                                        {events && events.length > 0 ? (
                                            events.slice(0, limit).map((event) => (
                                                <div className="event-card" key={event.id}>
                                                    <div className="event-card-img-wrapper">
                                                        {event.image_path ? (
                                                            <img src={event.image_path} alt={event.title} className="event-card-img" />
                                                        ) : (
                                                            <div className="event-card-placeholder">
                                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginBottom: '0.5rem', color: 'var(--accent-gold)' }}>
                                                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                                                    <line x1="16" y1="2" x2="16" y2="6"></line>
                                                                    <line x1="8" y1="2" x2="8" y2="6"></line>
                                                                    <line x1="3" y1="10" x2="21" y2="10"></line>
                                                                </svg>
                                                                <span>{siteName.toUpperCase()} WORKSHOP</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="event-card-body">
                                                        <div className="event-card-meta">
                                                            <span>{new Date(event.event_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                                                            <span>&bull;</span>
                                                            <span>{event.location}</span>
                                                        </div>
                                                        <h3 className="event-card-title">{event.title}</h3>
                                                        <p className="event-card-desc">{event.description}</p>
                                                        <Link href={`/events/${event.slug}`} className="event-card-link">
                                                            View Details &rarr;
                                                        </Link>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
                                                <p style={{ fontSize: '1.1rem' }}>No events matched your search query.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        }

                        case 'gallery':
                            const layout = block.data.layout || 'grid';
                            const images = block.data.images || [];

                            if (layout === 'slider' && images.length > 0) {
                                const activeIdx = slideIndices[block.id] || 0;
                                const activeImage = images[activeIdx];
                                return (
                                    <div className="container">
                                        {block.data.title && <h2 className="section-title" style={{ textAlign: styles.align || 'center' }}>{block.data.title}</h2>}
                                        <div className="gallery-slider" style={{ position: 'relative', height: '480px', overflow: 'hidden', borderRadius: '16px', border: '1px solid #e6e4df', backgroundColor: '#f4f3ef', boxShadow: '0 15px 40px rgba(0,0,0,0.06)' }}>
                                            <img src={activeImage.url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1200&auto=format&fit=crop'} alt={`Slide ${activeIdx}`} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'all 0.5s ease' }} />
                                            {activeImage.caption && (
                                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(to top, rgba(26,26,24,0.85), transparent)', padding: '2rem 1.5rem 1.25rem 1.5rem', color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}>
                                                    {activeImage.caption}
                                                </div>
                                            )}

                                            {images.length > 1 && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => handlePrevSlide(block.id, images.length)}
                                                        style={{ position: 'absolute', top: '50%', left: '1.5rem', transform: 'translateY(-50%)', background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(8px)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold)', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                    >
                                                        &#9664;
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleNextSlide(block.id, images.length)}
                                                        style={{ position: 'absolute', top: '50%', right: '1.5rem', transform: 'translateY(-50%)', background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(8px)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold)', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                    >
                                                        &#9654;
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div className="container">
                                    {block.data.title && <h2 className="section-title" style={{ textAlign: styles.align || 'center' }}>{block.data.title}</h2>}
                                    <div className="gallery-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '1.25rem', marginTop: '2rem' }}>
                                        {images.map((img, idx) => (
                                            <div className="gallery-card hover-scale" key={idx} style={{ position: 'relative', height: '260px', borderRadius: '14px', overflow: 'hidden', border: '1px solid #e6e4df', background: '#ffffff', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
                                                <img src={img.url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=600&auto=format&fit=crop'} alt={`Gallery Item ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                {img.caption && (
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(to top, rgba(26,26,24,0.85), transparent)', padding: '1.5rem 1rem 0.85rem 1rem', color: '#fff', fontSize: '0.85rem', fontWeight: 600 }}>
                                                        {img.caption}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );

                        case 'cta_banner': {
                            const { title, text, cta_text, cta_url, cta_action, secondary_cta_text, secondary_cta_url, badge_text, layout, image_url } = block.data || {};
                            const hasOuterBgVisual = Boolean(styles.bg_image || styles.bg_overlay_image || (styles.bg_overlay_color && styles.bg_overlay_color !== 'transparent'));
                            const ctaCardBackground = hasOuterBgVisual
                                ? {
                                    background: 'rgba(11, 17, 32, 0.34)',
                                    backdropFilter: 'blur(6px)',
                                    WebkitBackdropFilter: 'blur(6px)',
                                }
                                : {
                                    background: styles.bg_gradient || 'var(--hero-surface)',
                                };
                            const renderPrimaryCtaButton = () => {
                                if (!cta_text) return null;
                                const btnClass = 'btn btn-primary btn-shimmer hover-float c2w-widget-btn';
                                const btnInline = { display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.85rem 2rem', fontSize: '0.95rem' };
                                if (cta_action === 'enroll_modal') {
                                    return (
                                        <button type="button" onClick={() => isPublic && openEnrollModal(liveSelectedCourse || liveCourses[0] || null)} className={btnClass} style={btnInline}>
                                            <GraduationCap size={18} />
                                            <span>{cta_text}</span>
                                        </button>
                                    );
                                }
                                if (cta_action === 'call') {
                                    return (
                                        <a href={`tel:${String(settings?.contact_phone || '+18005550248').replace(/[^0-9+]/g, '')}`} className={btnClass} style={btnInline}>
                                            <Phone size={18} />
                                            <span>{cta_text}</span>
                                        </a>
                                    );
                                }
                                return (
                                    <Link href={cta_url || '#'} className={btnClass} style={btnInline}>
                                        <span>{cta_text}</span>
                                        <ArrowRight size={18} />
                                    </Link>
                                );
                            };

                            if (layout === 'split_hero') {
                                return (
                                    <div className="container">
                                        <div className="cta-split-grid cta-banner-card" style={{
                                            position: 'relative',
                                            borderRadius: '24px',
                                            padding: '3.5rem 3rem',
                                            ...ctaCardBackground,
                                            border: '1px solid var(--accent-soft-border)',
                                            boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
                                            display: 'grid',
                                            gridTemplateColumns: '1.2fr 1fr',
                                            gap: '2.5rem',
                                            alignItems: 'center',
                                            overflow: 'hidden'
                                        }}>
                                            <div style={{ position: 'relative', zIndex: 2 }}>
                                                {badge_text && (
                                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.9rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: '#ffffff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem' }}>
                                                        <Sparkles size={13} color="var(--accent-gold-bright)" /> {badge_text}
                                                    </div>
                                                )}
                                                <h2 style={{ fontSize: '2.4rem', fontWeight: 800, fontFamily: 'var(--font-title)', color: '#ffffff', marginBottom: '1rem', lineHeight: 1.2, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>{renderHTML(title || 'Launch Your Engineering Career')}</h2>
                                                <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '2rem' }}>{renderHTML(text || `Partner with ${siteName} for career-ready engineering skills, mentor reviews, and placement support.`)}</div>
                                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                                    {renderPrimaryCtaButton()}
                                                    {secondary_cta_text && (
                                                        <Link href={secondary_cta_url || '#'} className="btn btn-secondary hover-float c2w-widget-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.85rem 1.8rem', fontSize: '0.95rem', background: 'rgba(255,255,255,0.1)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)' }}>
                                                            <span>{secondary_cta_text}</span>
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="hover-float" style={{ position: 'relative', height: '320px', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--accent-soft-border)', boxShadow: '0 15px 40px rgba(0,0,0,0.3)' }}>
                                                <img src={image_url || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80'} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div className="container">
                                    <div className="cta-banner-card" style={{
                                        position: 'relative',
                                        borderRadius: '20px',
                                        padding: '4rem 2.5rem',
                                        ...ctaCardBackground,
                                        border: '1px solid var(--accent-soft-border)',
                                        boxShadow: '0 20px 50px rgba(0,0,0,0.12)',
                                        textAlign: styles.align || 'center',
                                        overflow: 'hidden'
                                    }}>
                                        <div className="float-gentle" style={{ position: 'absolute', top: '-50%', left: '-20%', width: '300px', height: '300px', background: 'radial-gradient(circle, var(--accent-gold-subtle), transparent 70%)', pointerEvents: 'none' }} />
                                        {badge_text && (
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.9rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: '#ffffff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem' }}>
                                                <Sparkles size={13} color="var(--accent-gold-bright)" /> {badge_text}
                                            </div>
                                        )}
                                        <h2 style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-title)', color: '#fff', marginBottom: '1rem', letterSpacing: '0.02em' }}>{renderHTML(block.data.title)}</h2>
                                        <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.1rem', maxWidth: '650px', margin: styles.align === 'left' ? '0 0 2rem 0' : '0 auto 2rem auto', lineHeight: 1.7 }}>{renderHTML(block.data.text)}</div>
                                        <div style={{ display: 'flex', gap: '1rem', justifyContent: styles.align === 'left' ? 'flex-start' : 'center', flexWrap: 'wrap' }}>
                                            {renderPrimaryCtaButton()}
                                            {secondary_cta_text && (
                                                <Link href={secondary_cta_url || '#'} className="btn btn-secondary hover-float c2w-widget-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.85rem 1.8rem', fontSize: '1rem', background: 'rgba(255,255,255,0.1)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)' }}>
                                                    <span>{secondary_cta_text}</span>
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'pricing':
                            return (
                                <div className="container">
                                    {block.data.title && <h2 className="section-title" style={{ textAlign: 'center' }}>{block.data.title}</h2>}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginTop: '2.5rem', alignItems: 'stretch' }}>
                                        {block.data.plans && block.data.plans.map((plan, idx) => (
                                            <div
                                                key={idx}
                                                className="hover-float"
                                                style={{
                                                    position: 'relative',
                                                    background: 'var(--bg-card)',
                                                    border: plan.highlighted ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                    borderRadius: '18px',
                                                    padding: '2.5rem 2rem',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'space-between',
                                                    boxShadow: plan.highlighted ? '0 20px 45px -5px var(--accent-gold-subtle)' : '0 10px 30px -5px rgba(0,0,0,0.04)',
                                                    transition: 'all 0.3s ease'
                                                }}
                                            >
                                                {plan.highlighted && (
                                                    <div className="pulse-badge" style={{ position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', fontSize: '0.72rem', fontWeight: 800, padding: '0.3rem 1rem', borderRadius: '20px', letterSpacing: '0.08em', textTransform: 'uppercase', boxShadow: '0 4px 12px var(--accent-soft-border)' }}>
                                                        Most Popular
                                                    </div>
                                                )}
                                                <div>
                                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: plan.highlighted ? 'var(--accent-gold)' : 'var(--text-primary)', marginBottom: '0.75rem', fontFamily: 'var(--font-title)' }}>{plan.tier}</h3>
                                                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-title)' }}>{plan.price}</div>
                                                    <div style={{ height: '1px', background: 'var(--border-color)', marginBottom: '1.5rem' }} />
                                                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                                        {plan.features && plan.features.map((feat, featIdx) => (
                                                            <li key={featIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                                                <CheckCircle2 size={16} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                                                                <span>{feat}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                <Link href={plan.cta_url || '/contact'} className={plan.highlighted ? "btn btn-primary btn-shimmer c2w-widget-btn" : "btn btn-secondary c2w-widget-btn"} style={{ width: '100%', textAlign: 'center', padding: '0.8rem 1rem' }}>
                                                    {plan.cta_text || 'Select Plan'}
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );

                        case 'testimonials':
                            return (
                                <div className="container">
                                    {block.data.title && <h2 className="section-title" style={{ textAlign: 'center' }}>{renderHTML(block.data.title)}</h2>}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.75rem', marginTop: '2.5rem' }}>
                                        {block.data.testimonials && block.data.testimonials.map((t, idx) => (
                                            <div key={idx} className="hover-float" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '2rem', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.04)' }}>
                                                <div>
                                                    <Quote size={28} style={{ color: 'var(--accent-gold)', opacity: 0.78, marginBottom: '0.5rem' }} />
                                                    <div style={{ display: 'flex', gap: '3px', marginBottom: '1rem', color: 'var(--accent-gold)' }}>
                                                        {Array.from({ length: parseInt(t.rating || 5) }).map((_, sIdx) => (
                                                            <svg key={sIdx} width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" style={{ display: 'inline-block' }}>
                                                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                                                            </svg>
                                                        ))}
                                                    </div>
                                                    <div style={{ fontSize: '0.98rem', color: 'var(--text-primary)', lineHeight: 1.7, fontStyle: 'italic', marginBottom: '1.5rem' }}>{renderHTML(t.quote)}</div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                                    <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--btn-primary-bg, var(--brand-gradient, var(--accent-gold)))', color: 'var(--btn-primary-text, #ffffff)', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0, boxShadow: '0 4px 10px var(--accent-soft-border)' }}>
                                                        {t.author ? t.author.charAt(0) : 'U'}
                                                    </div>
                                                    <div>
                                                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{renderHTML(t.author)}</h4>
                                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{renderHTML(t.position)}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );

                        case 'faqs': {
                            const isDark = isDarkBlockBg;
                            const textPrimary = isDark ? '#fcfbfa' : '#1a1612';
                            const textSecond = isDark ? 'rgba(252,251,250,0.68)' : '#4a4540';
                            const cardBg = isDark ? 'rgba(255,255,255,0.05)' : '#ffffff';
                            const cardBorder = isDark ? 'var(--accent-soft-border)' : 'var(--border-color, #e2e8f0)';
                            const activeBorder = 'var(--accent-gold)';
                            return (
                                <div className="container" style={{ maxWidth: '820px' }}>
                                    {block.data.title && (
                                        <div style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                                                <div style={{ width: '20px', height: '1px', background: 'var(--accent-gold)' }} />
                                                <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>FAQ</span>
                                                <div style={{ width: '20px', height: '1px', background: 'var(--accent-gold)' }} />
                                            </div>
                                            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontWeight: 400, fontStyle: 'italic', color: textPrimary, margin: '0 0 0.5rem', lineHeight: 1.15 }}>
                                                {renderHTML(block.data.title)}
                                            </h2>
                                            <div style={{ width: '40px', height: '2px', background: 'var(--brand-gradient)', margin: '0 auto 1rem' }} />
                                            {block.data.subtitle && (
                                                <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.9rem', color: textSecond, fontWeight: 300, maxWidth: '560px', margin: '0 auto 2.5rem', lineHeight: 1.75 }}>{renderHTML(block.data.subtitle)}</div>
                                            )}
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: block.data.title ? '0' : '0' }}>
                                        {(block.data.items || []).map((faq, idx) => {
                                            const isOpen = !!expandedFaqs[`${block.id}-${idx}`];
                                            return (
                                                <div key={idx} style={{ background: cardBg, border: `1px solid ${isOpen ? activeBorder : cardBorder}`, borderRadius: '10px', overflow: 'hidden', transition: 'border-color 0.3s ease', backdropFilter: isDark ? 'blur(8px)' : 'none', boxShadow: isOpen ? '0 8px 24px var(--accent-gold-subtle)' : 'none' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleFaq(block.id, idx)}
                                                        style={{ width: '100%', padding: '1.25rem 1.5rem', background: 'transparent', border: 'none', color: textPrimary, fontSize: '0.95rem', fontWeight: 600, fontFamily: 'Montserrat, sans-serif', textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}
                                                    >
                                                        <span>{renderHTML(faq.question)}</span>
                                                        <ChevronDown size={18} style={{ color: 'var(--accent-gold)', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease', flexShrink: 0 }} />
                                                    </button>
                                                    {isOpen && (
                                                        <div className="tab-content-anim" style={{ padding: '0 1.5rem 1.25rem 1.5rem', color: textSecond, fontFamily: 'Montserrat, sans-serif', fontSize: '0.88rem', lineHeight: 1.78, borderTop: `1px solid ${cardBorder}`, fontWeight: 300 }}>
                                                            {renderHTML(faq.answer)}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        }

                        case 'video_embed': {
                            const videoType = block.data.video_type || 'embed';
                            const showControls = block.data.show_controls !== false;
                            const autoplay = !!block.data.autoplay;
                            const loop = !!block.data.loop;
                            const muted = !!block.data.muted || autoplay;
                            const playSpeed = block.data.play_speed || '1';

                            return (
                                <div className="container" style={{ textAlign: 'center' }}>
                                    {block.data.title && <h2 className="section-title" style={{ marginBottom: '1rem' }}>{block.data.title}</h2>}
                                    {block.data.desc && <p style={{ color: 'var(--text-secondary, #555550)', marginBottom: '2.5rem', maxWidth: '620px', margin: '0 auto 2.5rem auto', lineHeight: 1.7 }}>{block.data.desc}</p>}

                                    <div className="hover-float" style={{ position: 'relative', width: '100%', maxWidth: '900px', margin: '0 auto', borderRadius: '20px', overflow: 'hidden', border: '1px solid #e6e4df', boxShadow: '0 20px 50px rgba(0,0,0,0.08)', aspectRatio: '16/9', background: '#000' }}>
                                        {videoType === 'embed' && block.data.embed_url && (
                                            <iframe
                                                src={getEmbedUrl(block.data.embed_url, { autoplay, loop, muted, show_controls: showControls })}
                                                title={block.data.title || "Video player"}
                                                style={{ width: '100%', height: '100%', border: 'none' }}
                                                allowFullScreen
                                            />
                                        )}
                                        {videoType === 'upload' && block.data.upload_url && (
                                            <video
                                                ref={(el) => {
                                                    if (el) {
                                                        el.playbackRate = parseFloat(playSpeed);
                                                    }
                                                }}
                                                src={block.data.upload_url}
                                                controls={showControls}
                                                autoPlay={autoplay}
                                                loop={loop}
                                                muted={muted}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        )}
                                        {!block.data.embed_url && !block.data.upload_url && (
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#666', fontSize: '0.9rem' }}>
                                                Configure video URL in settings
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        }

                        case 'slider': {
                            const slides = block.data.slides || [];
                            if (slides.length === 0) return null;
                            const activeIdx = slideIndices[block.id] || 0;
                            const activeSlide = slides[activeIdx] || slides[0];
                            const textAlign = activeSlide.align || block.data.align || 'left';
                            const justifyMap = { left: 'flex-start', center: 'center', right: 'flex-end' };
                            const layoutPreset = block.data.layout || 'full_slider';

                            // ── PRESET 2: Split Showcase Hero (CODE2WORK Modern Engineering Aesthetic) ──
                            if (layoutPreset === 'split_showcase') {
                                return (
                                    <div className="slider-widget-container" style={{ position: 'relative', width: '100%', minHeight: '88vh', overflow: 'hidden', display: 'flex', alignItems: 'center', background: 'var(--hero-surface)' }}>
                                        <div style={{ position: 'absolute', inset: 0, backgroundImage: activeSlide.bg_image ? `url(${activeSlide.bg_image})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.16, filter: 'blur(6px)' }} />
                                        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at top right, var(--accent-gold-subtle) 0%, rgba(15,23,42,0.92) 65%)' }} />

                                        <div className="container" style={{ position: 'relative', zIndex: 3, paddingTop: '5rem', paddingBottom: '5rem' }}>
                                            <div className="hero-split-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '3.5rem', alignItems: 'center' }}>
                                                {/* Left Column: Content */}
                                                <div>
                                                    {activeSlide.label && (
                                                        <div className="pulse-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.42rem 1rem', borderRadius: '30px', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold-bright)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '1.35rem' }}>
                                                            <Sparkles size={13} />
                                                            <span>{activeSlide.label}</span>
                                                        </div>
                                                    )}
                                                    <h1 style={{ fontFamily: 'var(--font-title)', fontSize: 'clamp(2.4rem, 4.6vw, 4rem)', fontWeight: 800, lineHeight: 1.08, color: activeSlide.text_color || '#f8fafc', margin: '0 0 1rem' }}>
                                                        {renderHTML(activeSlide.title || 'From First Line of Code to Hired Engineer')}
                                                    </h1>
                                                    <div style={{ width: '64px', height: '3px', background: 'var(--brand-gradient)', marginBottom: '1.4rem', borderRadius: '2px' }} />
                                                    <p style={{ fontSize: '1.02rem', lineHeight: 1.75, color: 'rgba(241,245,249,0.84)', marginBottom: '1.75rem', maxWidth: '540px' }}>
                                                        {renderHTML(activeSlide.subtitle || 'Master Full Stack Development & Data Science through live projects, mentor reviews, and career support.')}
                                                    </p>

                                                    {/* Bullet Points List */}
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', marginBottom: '2.25rem' }}>
                                                        {(activeSlide.bullets || [
                                                            'Live Mentor Code Reviews & Hybrid Cohort Sprints',
                                                            'Full Stack (React, Node, Java, SQL) & Data Science (Python, AI)',
                                                            'ATS Resume Engineering, Mock Interviews & 180+ Hiring Partners',
                                                        ]).map((bullet, bi) => (
                                                            <div key={bi} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#e2e8f0', fontSize: '0.88rem', fontWeight: 600 }}>
                                                                <CheckCircle2 size={16} style={{ color: 'var(--accent-gold-bright)' }} />
                                                                <span>{bullet}</span>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {/* CTA Row */}
                                                    <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}>
                                                        {activeSlide.cta_text && (
                                                            <Link href={activeSlide.cta_url || '#'} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', padding: '0.88rem 1.9rem', background: 'var(--btn-primary-bg, var(--brand-gradient))', color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none', fontSize: '0.84rem', fontWeight: 700, letterSpacing: '0.04em', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
                                                                <span>{activeSlide.cta_text}</span>
                                                                <ArrowRight size={15} />
                                                            </Link>
                                                        )}
                                                        {activeSlide.cta2_text && (
                                                            <Link href={activeSlide.cta2_url || '#'} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', padding: '0.88rem 1.7rem', background: 'rgba(255,255,255,0.08)', color: '#ffffff', textDecoration: 'none', fontSize: '0.84rem', fontWeight: 700, borderRadius: '8px', border: '1px solid rgba(255,255,255,0.22)' }}>
                                                                <span>{activeSlide.cta2_text}</span>
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Right Column: Academy Visual Card */}
                                                <div style={{ position: 'relative' }}>
                                                    <div className="hover-float" style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid var(--accent-soft-border)', boxShadow: '0 25px 60px rgba(2,6,23,0.6)', minHeight: '430px', position: 'relative' }}>
                                                        <img src={activeSlide.bg_image || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=900&q=80'} alt={`${siteName} Engineering Cohort`} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} />
                                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.15) 65%)' }} />
                                                        <div style={{ position: 'absolute', bottom: '1.75rem', left: '1.75rem', right: '1.75rem', color: '#fff' }}>
                                                            <div style={{ fontSize: '0.68rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', fontWeight: 700, marginBottom: '0.3rem' }}>{siteName.toUpperCase()}</div>
                                                            <div style={{ fontFamily: 'var(--font-title)', fontSize: '1.45rem', fontWeight: 700, color: '#fff' }}>{activeSlide.title || 'Job-Ready Engineering Cohorts'}</div>
                                                        </div>
                                                    </div>

                                                    {/* Floating Stat Badge */}
                                                    <div style={{ position: 'absolute', bottom: '-1.25rem', right: '-1rem', background: '#0f172a', border: '1px solid var(--accent-soft-border)', borderRadius: '14px', padding: '1rem 1.35rem', boxShadow: '0 15px 35px rgba(2,6,23,0.55)', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(16,185,129,0.18)', border: '1px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399', fontWeight: 800 }}>94%</div>
                                                        <div>
                                                            <div style={{ fontFamily: 'var(--font-title)', fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', lineHeight: 1 }}>2,400+</div>
                                                            <div style={{ fontSize: '0.62rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94a3b8', marginTop: '0.2rem' }}>Graduates Hired</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            // ── PRESET 3: Centered Minimal Luxury Hero ──
                            if (layoutPreset === 'centered_minimal') {
                                return (
                                    <div className="slider-widget-container" style={{ position: 'relative', width: '100%', minHeight: '90vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: '#0e0c07' }}>
                                        <div style={{ position: 'absolute', inset: 0, backgroundImage: activeSlide.bg_image ? `url(${activeSlide.bg_image})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.35 }} />
                                        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(14,12,7,0.7) 0%, rgba(14,12,7,0.95) 100%)' }} />

                                        <div className="container" style={{ position: 'relative', zIndex: 3, paddingTop: '7rem', paddingBottom: '7rem', maxWidth: '900px', margin: '0 auto' }}>
                                            {/* Pulsing Badge */}
                                            <div className="pulse-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', padding: '0.45rem 1.25rem', borderRadius: '30px', background: 'var(--accent-gold-subtle)', backdropFilter: 'blur(12px)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold-bright)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '1.75rem' }}>
                                                <Sparkles size={14} />
                                                <span>{siteName.toUpperCase()} CAREER ACCELERATOR</span>
                                            </div>

                                            {/* Centered Title */}
                                            <h1 style={{ fontFamily: 'var(--font-title)', fontSize: 'clamp(2.6rem, 6vw, 4.8rem)', fontWeight: 800, lineHeight: 1.08, color: '#ffffff', margin: '0 0 1.25rem', letterSpacing: '-0.02em' }}>
                                                {renderHTML(activeSlide.title || 'From Code to Career')}
                                            </h1>

                                            <div style={{ width: '60px', height: '3px', background: 'var(--brand-gradient)', margin: '0 auto 1.75rem' }} />

                                            {/* Centered Subtitle */}
                                            <p style={{ fontFamily: 'var(--font-body)', fontSize: 'clamp(1rem, 1.8vw, 1.15rem)', lineHeight: 1.8, color: 'rgba(252,251,250,0.85)', margin: '0 auto 2.5rem', maxWidth: '720px', fontWeight: 400 }}>
                                                {renderHTML(activeSlide.subtitle || 'Full Stack Development & Data Science cohorts backed by live mentorship and verified outcomes.')}
                                            </p>

                                            {/* CTA Buttons */}
                                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3.5rem' }}>
                                                {activeSlide.cta_text && (
                                                    <Link href={activeSlide.cta_url || '#'} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.95rem 2.5rem', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #fff)', textDecoration: 'none', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', borderRadius: '8px', transition: 'all 0.3s' }}>
                                                        <span>{activeSlide.cta_text}</span>
                                                        <ArrowRight size={15} />
                                                    </Link>
                                                )}
                                                <Link href="/programs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.95rem 2.5rem', background: 'rgba(255,255,255,0.08)', color: '#ffffff', textDecoration: 'none', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.25)', backdropFilter: 'blur(8px)' }}>
                                                    <span>Explore Tracks</span>
                                                </Link>
                                            </div>

                                            {/* Bottom Stat Strip */}
                                            <div className="c2w-responsive-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', borderTop: '1px solid var(--accent-soft-border)', paddingTop: '2rem' }}>
                                                {[
                                                    { num: '2,400+', label: 'Graduates Hired' },
                                                    { num: '94%', label: 'Placement Rate' },
                                                    { num: '35+', label: 'Live Capstones' },
                                                    { num: '180+', label: 'Hiring Partners' },
                                                ].map((st, sti) => (
                                                    <div key={sti} style={{ textAlign: 'center' }}>
                                                        <div style={{ fontFamily: 'var(--font-title)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent-gold-bright)', lineHeight: 1 }}>{st.num}</div>
                                                        <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.65)', marginTop: '0.3rem' }}>{st.label}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            // ── PRESET 4: Video Backdrop Hero ──
                            if (layoutPreset === 'video_hero') {
                                return (
                                    <div className="slider-widget-container" style={{ position: 'relative', width: '100%', minHeight: '95vh', overflow: 'hidden', display: 'flex', alignItems: 'center', background: '#0e0c07' }}>
                                        <div style={{ position: 'absolute', inset: 0, backgroundImage: activeSlide.bg_image ? `url(${activeSlide.bg_image})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }} />
                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(14,12,7,0.94) 0%, rgba(14,12,7,0.6) 60%, rgba(14,12,7,0.3) 100%)' }} />

                                        <div className="container" style={{ position: 'relative', zIndex: 3, paddingTop: '7rem', paddingBottom: '7rem' }}>
                                            <div style={{ maxWidth: '640px' }}>
                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold-bright)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '1.5rem' }}>
                                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-gold)', display: 'inline-block' }} />
                                                    LIVE HYBRID LMS SHOWCASE
                                                </div>

                                                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.8rem, 6vw, 4.8rem)', fontWeight: 400, fontStyle: 'italic', lineHeight: 1.08, color: '#ffffff', margin: '0 0 1rem' }}>
                                                    {renderHTML(activeSlide.title || 'Code. Build. Get Hired.')}
                                                </h1>

                                                <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '1.02rem', lineHeight: 1.8, color: 'rgba(252,251,250,0.85)', marginBottom: '2.5rem', fontWeight: 300 }}>
                                                    {renderHTML(activeSlide.subtitle || 'Master Full Stack engineering & Data Science with live mentor reviews, GitHub workflows, and career coaching.')}
                                                </p>

                                                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                                    {activeSlide.cta_text && (
                                                        <Link href={activeSlide.cta_url || '#'} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.9rem 2.2rem', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none', fontFamily: 'Montserrat, sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', borderRadius: '4px', boxShadow: '0 8px 24px var(--accent-soft-border)' }}>
                                                            <span>{activeSlide.cta_text}</span>
                                                            <ArrowRight size={15} />
                                                        </Link>
                                                    )}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#ffffff', cursor: 'pointer', background: 'rgba(255,255,255,0.1)', padding: '0.6rem 1.2rem', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', paddingLeft: '2px' }}>▶</div>
                                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Explore Cohort Walkthrough</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            // ── PRESET 5: Staggered Masonry Mosaic Hero ──
                            if (layoutPreset === 'masonry_grid') {
                                return (
                                    <div className="slider-widget-container" style={{ position: 'relative', width: '100%', minHeight: '90vh', overflow: 'hidden', display: 'flex', alignItems: 'center', background: '#0e0c07' }}>
                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #0e0c07 0%, #1e1a12 100%)' }} />

                                        <div className="container" style={{ position: 'relative', zIndex: 3, paddingTop: '6rem', paddingBottom: '6rem' }}>
                                            <div className="hero-split-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
                                                <div>
                                                    <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', display: 'block', marginBottom: '1rem' }}>
                                                        {siteName.toUpperCase()}
                                                    </span>
                                                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.8rem, 5.5vw, 4.8rem)', fontWeight: 400, fontStyle: 'italic', lineHeight: 1.08, color: '#ffffff', margin: '0 0 1rem' }}>
                                                        {renderHTML(activeSlide.title || 'Build Production Software')}
                                                    </h1>
                                                    <div style={{ width: '50px', height: '2px', background: 'var(--accent-gold)', marginBottom: '1.5rem' }} />
                                                    <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '1rem', lineHeight: 1.8, color: 'rgba(252,251,250,0.8)', marginBottom: '2rem' }}>
                                                        {renderHTML(activeSlide.subtitle || 'Cohort-based engineering training with interactive lessons, mentor code reviews, and verified completion credentials.')}
                                                    </p>

                                                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                                        {activeSlide.cta_text && (
                                                            <Link href={activeSlide.cta_url || '#'} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.9rem 2.2rem', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none', fontFamily: 'Montserrat, sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', borderRadius: '4px' }}>
                                                                <span>{activeSlide.cta_text}</span>
                                                                <ArrowRight size={15} />
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Right: 3-Photo Staggered Mosaic */}
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                        <div style={{ borderRadius: '60px 60px 0 0', overflow: 'hidden', height: '220px', border: '1px solid var(--accent-soft-border)' }}>
                                                            <img src={activeSlide.bg_image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80'} alt="Mosaic 1" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        </div>
                                                        <div style={{ borderRadius: '16px', overflow: 'hidden', height: '140px', border: '1px solid var(--accent-soft-border)' }}>
                                                            <img src="https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80" alt="Mosaic 2" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        </div>
                                                    </div>
                                                    <div style={{ borderRadius: '16px', overflow: 'hidden', height: '340px', border: '1px solid var(--accent-soft-border)' }}>
                                                        <img src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80" alt="Mosaic 3" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            // ── PRESET 1: Full Cinematic Slider (Default) ──
                            return (
                                <div
                                    className="slider-widget-container"
                                    style={{ position: 'relative', width: '100%', minHeight: '100vh', overflow: 'hidden', display: 'flex', alignItems: 'center' }}
                                >
                                    {/* Background layers with crossfade */}
                                    {slides.map((slide, sIdx) => (
                                        <div
                                            key={sIdx}
                                            style={{
                                                position: 'absolute', inset: 0, zIndex: 1,
                                                backgroundImage: slide.bg_image ? `url(${slide.bg_image})` : 'none',
                                                backgroundSize: 'cover', backgroundPosition: 'center',
                                                backgroundColor: slide.bg_image ? 'transparent' : '#161107',
                                                opacity: sIdx === activeIdx ? 1 : 0,
                                                transition: 'opacity 0.9s cubic-bezier(0.4,0,0.2,1)',
                                            }}
                                        />
                                    ))}

                                    {/* Cinematic directional gradient */}
                                    <div style={{
                                        position: 'absolute', inset: 0, zIndex: 2,
                                        background: textAlign === 'center'
                                            ? 'linear-gradient(to top, rgba(22,17,7,0.88) 0%, rgba(22,17,7,0.5) 50%, rgba(22,17,7,0.25) 100%)'
                                            : textAlign === 'right'
                                                ? 'linear-gradient(to left, rgba(22,17,7,0.94) 0%, rgba(22,17,7,0.65) 45%, rgba(22,17,7,0.1) 100%)'
                                                : 'linear-gradient(to right, rgba(22,17,7,0.94) 0%, rgba(22,17,7,0.65) 45%, rgba(22,17,7,0.1) 100%)',
                                    }} />

                                    {/* Extra overlay */}
                                    {activeSlide.overlay_color && (
                                        <div style={{ position: 'absolute', inset: 0, zIndex: 2, backgroundColor: activeSlide.overlay_color, mixBlendMode: 'multiply' }} />
                                    )}

                                    {/* Top-left brand mark */}
                                    {block.data.show_brand_mark !== false && (
                                        <div style={{ position: 'absolute', top: '2rem', left: '2.5rem', zIndex: 5, display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1.5px solid var(--accent-soft-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-title)', fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-gold-bright)' }}>{brandInitials}</div>
                                            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.22em', color: 'rgba(248,250,252,0.75)', textTransform: 'uppercase' }}>{siteName.toUpperCase()}</div>
                                        </div>
                                    )}

                                    {/* Top-right slide counter */}
                                    {block.data.show_counter !== false && slides.length > 1 && (
                                        <div style={{ position: 'absolute', top: '2rem', right: '3.5rem', zIndex: 5, display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}>
                                            <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-gold-bright)', lineHeight: 1 }}>{String(activeIdx + 1).padStart(2, '0')}</span>
                                            <span style={{ fontSize: '0.6rem', color: 'var(--accent-soft-border)', fontWeight: 300 }}>/ {String(slides.length).padStart(2, '0')}</span>
                                        </div>
                                    )}

                                    {/* Main content */}
                                    <div className="container tab-content-anim" key={activeIdx} style={{
                                        position: 'relative', zIndex: 3,
                                        paddingTop: '8rem', paddingBottom: '8rem',
                                        display: 'flex',
                                        justifyContent: justifyMap[textAlign] || 'flex-start',
                                        textAlign,
                                    }}>
                                        <div style={{ maxWidth: textAlign === 'center' ? '700px' : '560px', width: '100%' }}>

                                            {/* Eyebrow label */}
                                            {activeSlide.label && (
                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
                                                    <div style={{ width: '24px', height: '1px', background: 'var(--accent-gold-bright)' }} />
                                                    <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)' }}>
                                                        {activeSlide.label}
                                                    </span>
                                                </div>
                                            )}

                                            {/* Title */}
                                            {activeSlide.title && (
                                                <h1 style={{
                                                    fontFamily: 'Cormorant Garamond, serif',
                                                    fontSize: 'clamp(2.8rem, 6vw, 5.2rem)',
                                                    fontWeight: 400, lineHeight: 1.08,
                                                    color: activeSlide.text_color || '#fcfbfa',
                                                    margin: '0 0 0.75rem',
                                                    letterSpacing: '-0.01em', fontStyle: 'italic',
                                                }}>
                                                    {renderHTML(activeSlide.title)}
                                                </h1>
                                            )}

                                            {/* Theme accent rule */}
                                            <div style={{
                                                width: '52px', height: '2px',
                                                background: 'var(--brand-gradient)',
                                                margin: textAlign === 'center' ? '0 auto 1.5rem' : '0 0 1.5rem',
                                            }} />

                                            {/* Subtitle */}
                                            {activeSlide.subtitle && (
                                                <div style={{
                                                    fontFamily: 'Montserrat, sans-serif',
                                                    fontSize: 'clamp(0.9rem, 1.5vw, 1.05rem)',
                                                    lineHeight: 1.8, fontWeight: 300,
                                                    color: 'rgba(252,251,250,0.78)',
                                                    margin: textAlign === 'center' ? '0 auto 2.5rem' : '0 0 2.5rem',
                                                    maxWidth: '480px',
                                                }}>
                                                    {renderHTML(activeSlide.subtitle)}
                                                </div>
                                            )}

                                            {/* CTA row */}
                                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: textAlign === 'center' ? 'center' : textAlign === 'right' ? 'flex-end' : 'flex-start' }}>
                                                {activeSlide.cta_text && (
                                                    <Link href={activeSlide.cta_url || '#'} style={{
                                                        display: 'inline-flex', alignItems: 'center', gap: '0.6rem',
                                                        padding: '0.88rem 2.2rem',
                                                        background: 'var(--btn-primary-bg, var(--brand-gradient))',
                                                        color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none',
                                                        fontFamily: 'Montserrat, sans-serif',
                                                        fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em',
                                                        textTransform: 'uppercase', borderRadius: '3px',
                                                        boxShadow: '0 8px 28px var(--accent-soft-border)',
                                                        transition: 'all 0.3s ease',
                                                    }}>
                                                        <span>{activeSlide.cta_text}</span>
                                                        <ArrowRight size={14} />
                                                    </Link>
                                                )}
                                                {activeSlide.cta2_text && (
                                                    <Link href={activeSlide.cta2_url || '#'} style={{
                                                        display: 'inline-flex', alignItems: 'center', gap: '0.6rem',
                                                        padding: '0.88rem 2.2rem', background: 'transparent',
                                                        color: '#fcfbfa', textDecoration: 'none',
                                                        fontFamily: 'Montserrat, sans-serif',
                                                        fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.15em',
                                                        textTransform: 'uppercase', borderRadius: '3px',
                                                        border: '1px solid rgba(252,251,250,0.32)',
                                                        backdropFilter: 'blur(8px)',
                                                        transition: 'all 0.3s ease',
                                                    }}>
                                                        <span>{activeSlide.cta2_text}</span>
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Vertical nav pills (right) */}
                                    {slides.length > 1 && (
                                        <div style={{
                                            position: 'absolute', right: '2rem', top: '50%',
                                            transform: 'translateY(-50%)', display: 'flex',
                                            flexDirection: 'column', gap: '0.55rem', zIndex: 5,
                                        }}>
                                            {slides.map((_, dotIdx) => (
                                                <button
                                                    key={dotIdx}
                                                    type="button"
                                                    onClick={() => setSlideIndices(prev => ({ ...prev, [block.id]: dotIdx }))}
                                                    style={{
                                                        width: '4px',
                                                        height: dotIdx === activeIdx ? '36px' : '12px',
                                                        borderRadius: '2px',
                                                        background: dotIdx === activeIdx ? 'var(--accent-gold-bright)' : 'rgba(252,251,250,0.22)',
                                                        border: 'none', cursor: 'pointer', padding: 0,
                                                        transition: 'all 0.4s cubic-bezier(0.4,0,0.2,1)',
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {/* Bottom: arrows + scroll hint */}
                                    <div style={{ position: 'absolute', bottom: '2.5rem', left: '2.5rem', right: '2.5rem', zIndex: 5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        {/* Scroll indicator */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                            <div style={{ width: '1px', height: '36px', background: 'linear-gradient(to bottom, transparent, var(--accent-soft-border))', position: 'relative', overflow: 'hidden' }}>
                                                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '40%', background: 'var(--accent-gold-bright)', animation: 'scrollPulse 1.8s ease-in-out infinite' }} />
                                            </div>
                                            <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.5rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>SCROLL</span>
                                        </div>

                                        {/* Prev / Next arrows */}
                                        {block.data.show_arrows !== false && slides.length > 1 && (
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button type="button" onClick={() => handlePrevSlide(block.id, slides.length)}
                                                    style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(12px)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold-bright)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', transition: 'all 0.25s' }}>&#9664;</button>
                                                <button type="button" onClick={() => handleNextSlide(block.id, slides.length)}
                                                    style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(12px)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold-bright)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', transition: 'all 0.25s' }}>&#9654;</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        }

                        case 'button': {
                            const {
                                label, url, size, variant, align,
                                action_type, course_id, course_slug,
                                modal_title, modal_subtitle, phone, icon,
                                btn_bg_color, btn_text_color, border_radius, full_width, open_new_tab,
                            } = block.data || {};
                            const paddingMap = { small: '0.5rem 1.2rem', medium: '0.8rem 1.8rem', large: '1.05rem 2.5rem' };
                            const fontSizeMap = { small: '0.82rem', medium: '0.95rem', large: '1.1rem' };

                            const isOutline = variant === 'outline';
                            const isGhost = variant === 'ghost';

                            const IconComp = icon === 'GraduationCap'
                                ? GraduationCap
                                : icon === 'Phone'
                                    ? Phone
                                    : icon === 'Mail'
                                        ? Mail
                                        : ArrowRight;

                            const customBg = (btn_bg_color && btn_bg_color !== 'transparent') ? btn_bg_color : 'var(--btn-primary-bg, var(--accent-gold))';
                            const customText = (btn_text_color && btn_text_color !== 'inherit') ? btn_text_color : 'var(--btn-primary-text, #ffffff)';
                            const customRadius = border_radius !== undefined && border_radius !== ''
                                ? `${parseInt(border_radius, 10) || 8}px`
                                : (styles.btn_radius !== undefined && styles.btn_radius !== '' ? `${parseInt(styles.btn_radius, 10) || 8}px` : '8px');

                            const btnStyle = {
                                display: full_width ? 'flex' : 'inline-flex',
                                width: full_width ? '100%' : 'auto',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: paddingMap[size] || paddingMap.medium,
                                fontSize: fontSizeMap[size] || fontSizeMap.medium,
                                fontWeight: 700,
                                borderRadius: customRadius,
                                textDecoration: 'none',
                                transition: 'all 0.25s ease',
                                cursor: 'pointer',
                                backgroundColor: isGhost ? 'transparent' : isOutline ? 'transparent' : customBg,
                                color: isGhost ? (btn_bg_color || 'var(--accent-gold)') : isOutline ? (btn_bg_color || 'var(--accent-gold)') : customText,
                                border: isGhost ? 'none' : isOutline ? `2px solid ${btn_bg_color || 'var(--accent-gold)'}` : 'none',
                                boxShadow: !isGhost && !isOutline ? '0 8px 22px rgba(15, 23, 42, 0.18)' : 'none',
                            };

                            if (action_type === 'enroll_modal') {
                                const targetCourse = (course_id && liveCourses.find(c => String(c.id) === String(course_id)))
                                    || (course_slug && liveCourses.find(c => c.slug === course_slug))
                                    || liveSelectedCourse
                                    || liveCourses[0]
                                    || null;

                                return (
                                    <div className="container" style={{ textAlign: align || 'center' }}>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                if (!isPublic) return;
                                                e.stopPropagation();
                                                openEnrollModal(targetCourse, {
                                                    modalTitle: modal_title,
                                                    modalSubtitle: modal_subtitle,
                                                    phone,
                                                });
                                            }}
                                            className="btn-shimmer hover-float c2w-widget-btn"
                                            style={btnStyle}
                                        >
                                            <IconComp size={16} />
                                            <span>{label || 'Enroll / Request Course Details'}</span>
                                        </button>
                                    </div>
                                );
                            }

                            if (action_type === 'call') {
                                const telNum = String(phone || settings?.contact_phone || '+18005550248').replace(/[^0-9+]/g, '');
                                return (
                                    <div className="container" style={{ textAlign: align || 'center' }}>
                                        <a href={`tel:${telNum}`} className="btn-shimmer hover-float c2w-widget-btn" style={btnStyle}>
                                            <Phone size={16} />
                                            <span>{label || `Call Admissions: ${phone || settings?.contact_phone || '+1 (800) 555-0248'}`}</span>
                                        </a>
                                    </div>
                                );
                            }

                            return (
                                <div className="container" style={{ textAlign: align || 'center' }}>
                                    <Link
                                        href={safeUrl(url)}
                                        target={open_new_tab ? '_blank' : undefined}
                                        rel={open_new_tab ? 'noopener noreferrer' : undefined}
                                        className="btn-shimmer hover-float c2w-widget-btn"
                                        style={btnStyle}
                                    >
                                        <span>{label || 'Click Here'}</span>
                                        <IconComp size={16} />
                                    </Link>
                                </div>
                            );
                        }

                        case 'image': {
                            const { url, alt, caption, border_radius, link_url } = block.data || {};
                            const imgElem = (
                                <img
                                    src={url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop'}
                                    alt={alt || caption || 'Widget Image'}
                                    className="hover-scale"
                                    style={{
                                        maxWidth: '100%',
                                        height: 'auto',
                                        borderRadius: `${border_radius || 12}px`,
                                        display: 'block',
                                        margin: '0 auto',
                                        boxShadow: '0 12px 35px rgba(0,0,0,0.06)',
                                        border: '1px solid #e6e4df',
                                        transition: 'transform 0.4s ease, box-shadow 0.4s ease'
                                    }}
                                />
                            );

                            return (
                                <div className="container" style={{ textAlign: 'center' }}>
                                    {link_url ? <Link href={safeUrl(link_url)}>{imgElem}</Link> : imgElem}
                                    {caption && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary, #555550)', marginTop: '0.75rem' }}>{caption}</p>}
                                </div>
                            );
                        }

                        case 'icon_box': {
                            const { icon, title, text, align } = block.data || {};
                            const IconComponent = getIconComponent(icon);
                            return (
                                <div className="container" style={{ textAlign: align || 'center' }}>
                                    <div className="hover-float" style={{
                                        background: '#ffffff',
                                        border: '1px solid #e6e4df',
                                        borderRadius: '16px',
                                        padding: '2.2rem 1.8rem',
                                        display: 'inline-block',
                                        maxWidth: '480px',
                                        width: '100%',
                                        boxShadow: '0 10px 30px -5px rgba(0,0,0,0.04)',
                                        transition: 'all 0.3s ease'
                                    }}>
                                        <div style={{
                                            width: '54px',
                                            height: '54px',
                                            borderRadius: '14px',
                                            background: 'var(--accent-gold-subtle)',
                                            border: '1px solid var(--accent-soft-border)',
                                            color: 'var(--accent-gold)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: align === 'left' ? '0 0 1.25rem 0' : '0 auto 1.25rem auto'
                                        }}>
                                            <IconComponent size={26} />
                                        </div>
                                        {title && <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.65rem', fontFamily: 'var(--font-title)' }}>{renderHTML(title)}</h3>}
                                        {text && <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.65, margin: 0 }}>{renderHTML(text)}</div>}
                                    </div>
                                </div>
                            );
                        }

                        case 'divider': {
                            const { style: lineStyle, color, width, thickness } = block.data || {};
                            return (
                                <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
                                    <hr style={{
                                        width: `${width || 100}%`,
                                        border: 'none',
                                        borderTop: `${thickness || 1}px ${lineStyle || 'solid'} ${color || '#e6e4df'}`,
                                        margin: 0
                                    }} />
                                </div>
                            );
                        }

                        case 'spacer': {
                            const { height } = block.data || {};
                            return <div style={{ height: `${height || 60}px` }} />;
                        }

                        case 'tabs_widget': {
                            const tabs = block.data.tabs || [];
                            if (tabs.length === 0) return null;
                            const activeIdx = slideIndices[block.id] || 0;
                            const activeTab = tabs[activeIdx] || tabs[0];

                            return (
                                <div className="container" style={{ maxWidth: '850px' }}>
                                    <div style={{ display: 'flex', gap: '0.65rem', paddingBottom: '0.5rem', marginBottom: '1.75rem', overflowX: 'auto', borderBottom: '1px solid var(--border-color)' }}>
                                        {tabs.map((tab, tIdx) => (
                                            <button
                                                key={tIdx}
                                                type="button"
                                                onClick={() => setSlideIndices(prev => ({ ...prev, [block.id]: tIdx }))}
                                                style={{
                                                    padding: '0.65rem 1.4rem',
                                                    borderRadius: '20px',
                                                    background: tIdx === activeIdx ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-secondary)',
                                                    border: tIdx === activeIdx ? 'none' : '1px solid var(--border-color)',
                                                    color: tIdx === activeIdx ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-secondary)',
                                                    fontWeight: 700,
                                                    fontSize: '0.88rem',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.25s ease',
                                                    whiteSpace: 'nowrap',
                                                    boxShadow: tIdx === activeIdx ? '0 4px 12px var(--accent-soft-border)' : 'none'
                                                }}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="tab-content-anim" key={activeIdx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '2.2rem', fontSize: '1rem', lineHeight: 1.8, color: 'var(--text-primary)', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.04)' }}>
                                        {renderHTML(activeTab.content)}
                                    </div>
                                </div>
                            );
                        }

                        case 'counter': {
                            const { title, end_number, prefix, suffix, description } = block.data || {};
                            return (
                                <div className="container" style={{ textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column' }}>
                                    <div className="hover-float" style={{
                                        background: 'var(--bg-card)',
                                        border: '1px solid var(--accent-soft-border)',
                                        borderRadius: '16px',
                                        padding: '1.5rem 1.15rem',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        minHeight: '160px',
                                        height: '100%',
                                        width: '100%',
                                        boxShadow: '0 10px 28px -6px var(--accent-gold-subtle), 0 2px 5px rgba(0,0,0,0.02)',
                                        transition: 'all 0.3s ease',
                                        boxSizing: 'border-box'
                                    }}>
                                        <div style={{
                                            fontSize: 'clamp(2rem, 3.5vw, 2.8rem)',
                                            fontWeight: 800,
                                            color: 'var(--accent-gold)',
                                            lineHeight: 1,
                                            marginBottom: '0.4rem',
                                            fontFamily: 'var(--font-title)',
                                            letterSpacing: '0.02em'
                                        }}>
                                            {prefix || ''}{end_number || 0}{suffix || ''}
                                        </div>
                                        {title && <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{title}</h4>}
                                        {description && <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0, fontWeight: 500, lineHeight: 1.35 }}>{description}</p>}
                                    </div>
                                </div>
                            );
                        }

                        case 'social_links': {
                            const isDark = isDarkBlockBg;
                            const textPrimary = isDark ? '#fcfbfa' : '#1a1612';
                            const textSecond = isDark ? 'rgba(252,251,250,0.65)' : '#4a4540';
                            const links = block.data.links || [];

                            // Lucide platform icon mapping
                            const platformIcon = (p) => {
                                const name = (p || '').toLowerCase();
                                if (name === 'instagram') return <Share2 size={18} />;
                                if (name === 'facebook') return <Globe size={18} />;
                                if (name === 'linkedin') return <Layers size={18} />;
                                if (name === 'youtube') return <Music size={18} />;
                                if (name === 'twitter' || name === 'x') return <X size={18} />;
                                if (name === 'email') return <Mail size={18} />;
                                return <ExternalLink size={18} />;
                            };

                            return (
                                <div className="container" style={{ textAlign: 'center' }}>
                                    {block.data.title && (
                                        <div style={{ marginBottom: '0.75rem' }}>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                                                <div style={{ width: '20px', height: '1px', background: 'var(--accent-gold)' }} />
                                                <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>CONNECT</span>
                                                <div style={{ width: '20px', height: '1px', background: 'var(--accent-gold)' }} />
                                            </div>
                                            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', fontWeight: 400, fontStyle: 'italic', color: textPrimary, margin: '0 0 0.5rem' }}>
                                                {block.data.title}
                                            </h2>
                                            <div style={{ width: '40px', height: '2px', background: 'var(--brand-gradient)', margin: '0 auto 0.75rem' }} />
                                        </div>
                                    )}
                                    {block.data.subtitle && (
                                        <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.9rem', color: textSecond, fontWeight: 300, maxWidth: '500px', margin: '0 auto 2.5rem', lineHeight: 1.75 }}>
                                            {block.data.subtitle}
                                        </p>
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                                        {links.map((link, lIdx) => (
                                            <a
                                                key={lIdx}
                                                href={safeUrl(link.url)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover-float"
                                                style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.6rem',
                                                    padding: '0.8rem 1.75rem',
                                                    borderRadius: '6px',
                                                    background: isDark ? 'rgba(255,255,255,0.06)' : 'var(--accent-gold-subtle)',
                                                    border: '1px solid var(--accent-soft-border)',
                                                    color: isDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)',
                                                    textDecoration: 'none',
                                                    fontFamily: 'Montserrat, sans-serif',
                                                    fontWeight: 700,
                                                    fontSize: '0.72rem',
                                                    letterSpacing: '0.08em',
                                                    textTransform: 'uppercase',
                                                    transition: 'all 0.25s ease',
                                                    backdropFilter: isDark ? 'blur(8px)' : 'none',
                                                }}
                                            >
                                                {platformIcon(link.platform)}
                                                <span>{link.platform}</span>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'event_schedule_timeline': {
                            const { title, subtitle, items, layout } = block.data || {};
                            const timelineItems = items || [
                                { time: '09:00 AM', title: 'Cohort Onboarding & Environment Setup', speaker: `${siteName} Mentor Team`, location: 'Virtual Cohort Room', tag: 'Kickoff' },
                                { time: '11:00 AM', title: 'Full Stack API & Database Architecture Clinic', speaker: 'Rohan Kulkarni', location: 'Live Lab Room', tag: 'Workshop' },
                                { time: '02:30 PM', title: 'Python & Machine Learning Pipeline Sprint', speaker: 'Dr. Maya Lin', location: 'Data Sandbox', tag: 'Lab' },
                                { time: '05:30 PM', title: 'Live Code Review & Capstone Demo Showcase', speaker: 'Sofia Alvarez & Panel', location: 'Demo Hall', tag: 'Showcase' },
                            ];

                            if (layout === 'grid') {
                                return (
                                    <div className="container">
                                        {title && <h2 className="section-title" style={{ textAlign: 'center' }}>{title}</h2>}
                                        {subtitle && <p className="section-subtitle" style={{ textAlign: 'center' }}>{subtitle}</p>}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.75rem', marginTop: '2.5rem' }}>
                                            {timelineItems.map((item, tIdx) => (
                                                <div key={tIdx} className="hover-float" style={{
                                                    background: 'var(--bg-card, #ffffff)',
                                                    border: '1px solid var(--border-color, #e6e4df)',
                                                    borderRadius: '18px',
                                                    padding: '1.75rem',
                                                    boxShadow: '0 10px 30px -5px rgba(0,0,0,0.04)',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'space-between'
                                                }}>
                                                    <div>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', padding: '0.3rem 0.75rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700 }}>
                                                                <Clock size={12} />
                                                                {item.time}
                                                            </span>
                                                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.tag}</span>
                                                        </div>
                                                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.65rem', fontFamily: 'var(--font-title)', lineHeight: 1.35 }}>{item.title}</h3>
                                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Host: {item.speaker}</div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 600, marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                                                        <MapPin size={13} />
                                                        <span>{item.location}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div className="container" style={{ maxWidth: '900px' }}>
                                    {title && <h2 className="section-title" style={{ textAlign: 'center' }}>{title}</h2>}
                                    {subtitle && <p className="section-subtitle" style={{ textAlign: 'center' }}>{subtitle}</p>}
                                    <div style={{ position: 'relative', marginTop: '3rem', paddingLeft: '1.5rem', borderLeft: '2px solid var(--accent-soft-border)' }}>
                                        {timelineItems.map((item, tIdx) => (
                                            <div key={tIdx} className="hover-float" style={{
                                                position: 'relative',
                                                marginBottom: '2rem',
                                                background: 'var(--bg-card)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '16px',
                                                padding: '1.75rem 2rem',
                                                boxShadow: '0 10px 30px -5px rgba(0,0,0,0.04)',
                                                marginLeft: '1rem'
                                            }}>
                                                <div style={{
                                                    position: 'absolute',
                                                    left: '-2.25rem',
                                                    top: '1.75rem',
                                                    width: '16px',
                                                    height: '16px',
                                                    borderRadius: '50%',
                                                    background: 'var(--accent-gold)',
                                                    border: '3px solid var(--bg-card)',
                                                    boxShadow: '0 0 0 4px var(--accent-gold-subtle)'
                                                }} />
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
                                                    <span
                                                        onClick={() => {
                                                            if (item.time) {
                                                                navigator.clipboard.writeText(item.time);
                                                            }
                                                        }}
                                                        title="Click to copy time chip"
                                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', padding: '0.35rem 0.85rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', userSelect: 'all' }}
                                                    >
                                                        <Clock size={13} />
                                                        {item.time}
                                                    </span>
                                                    <span style={{ background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold)', padding: '0.25rem 0.7rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                                        {item.tag}
                                                    </span>
                                                </div>
                                                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem', fontFamily: 'var(--font-title)' }}>{item.title}</h3>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                                    <span>Speaker: <strong style={{ color: 'var(--text-primary)' }}>{item.speaker}</strong></span>
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                        <MapPin size={14} color="var(--accent-gold)" />
                                                        {item.location}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'event_categories': {
                            const { title, subtitle, categories, card_title_color, card_badge_color, card_badge_text_color } = block.data || {};
                            const catList = categories || [
                                { name: 'Full Stack Clinics', count: '14 Workshops', image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80', link: '/events' },
                                { name: 'Data Science & ML Labs', count: '18 Workshops', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80', link: '/events' },
                                { name: 'System Design Rounds', count: '12 Sessions', image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&q=80', link: '/events' },
                                { name: 'Capstone Demo Days', count: '8 Showcases', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&q=80', link: '/events' },
                            ];

                            return (
                                <div className="container">
                                    {title && <h2 className="section-title" style={{ textAlign: 'center' }}>{title}</h2>}
                                    {subtitle && <p className="section-subtitle" style={{ textAlign: 'center' }}>{subtitle}</p>}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem', marginTop: '2.5rem' }}>
                                        {catList.map((cat, cIdx) => (
                                            <Link href={cat.link || '/events'} key={cIdx} className="hover-float" style={{
                                                position: 'relative',
                                                height: '240px',
                                                borderRadius: '16px',
                                                overflow: 'hidden',
                                                textDecoration: 'none',
                                                display: 'block',
                                                boxShadow: '0 10px 30px -5px rgba(0,0,0,0.08)'
                                            }}>
                                                <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} />
                                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,18,16,0.88) 0%, rgba(18,18,16,0.2) 60%, transparent 100%)' }} />
                                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '1.5rem', color: card_title_color || '#ffffff' }}>
                                                    {cat.count && (
                                                        <div style={{ marginBottom: '0.35rem' }}>
                                                            <span style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                padding: '0.2rem 0.65rem',
                                                                borderRadius: '30px',
                                                                backgroundColor: card_badge_color || 'var(--accent-gold-subtle)',
                                                                border: `1px solid ${card_badge_color || 'var(--accent-soft-border)'}`,
                                                                color: card_badge_text_color || '#ffffff',
                                                                fontSize: '0.68rem',
                                                                fontWeight: 700,
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '0.08em',
                                                                backdropFilter: 'blur(4px)'
                                                            }}>
                                                                {cat.count}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, fontFamily: 'var(--font-title)', color: card_title_color || '#ffffff' }}>{cat.name}</h3>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'brand_partners': {
                            const { title, subtitle, partners, layout } = block.data || {};
                            const brandList = partners || [
                                { name: 'FinPulse Systems', logo: 'FINPULSE', category: 'Fintech Hiring Partner' },
                                { name: 'DataForge AI', logo: 'DATAFORGE', category: 'Applied ML Partner' },
                                { name: 'NovaCommerce', logo: 'NOVACOMMERCE', category: 'Full Stack Hiring Partner' },
                                { name: 'CloudScale Dev', logo: 'CLOUDSCALE', category: 'Cloud Infrastructure Partner' },
                            ];

                            if (layout === 'ribbon') {
                                return (
                                    <div className="container" style={{ textAlign: 'center' }}>
                                        {title && <h2 className="section-title" style={{ textAlign: 'center', marginBottom: '0.5rem' }}>{title}</h2>}
                                        {subtitle && <p className="section-subtitle" style={{ textAlign: 'center', marginBottom: '2rem' }}>{subtitle}</p>}
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-around',
                                            flexWrap: 'wrap',
                                            gap: '2rem',
                                            background: 'var(--accent-gold-subtle)',
                                            border: '1px solid var(--accent-soft-border)',
                                            borderRadius: '20px',
                                            padding: '1.5rem 2rem'
                                        }}>
                                            {brandList.map((b, bIdx) => (
                                                <div key={bIdx} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--accent-gold)', letterSpacing: '0.12em', fontFamily: 'var(--font-title)' }}>
                                                            {b.logo || b.name}
                                                        </div>
                                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.15rem' }}>{b.category || 'Global Partner'}</div>
                                                    </div>
                                                    {bIdx < brandList.length - 1 && (
                                                        <span style={{ color: 'var(--accent-soft-border)', fontSize: '1.2rem', fontWeight: 300 }}>•</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div className="container">
                                    {title && <h2 className="section-title" style={{ textAlign: 'center' }}>{title}</h2>}
                                    {subtitle && <p className="section-subtitle" style={{ textAlign: 'center' }}>{subtitle}</p>}
                                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem', marginTop: '2.5rem' }}>
                                        {brandList.map((b, bIdx) => (
                                            <div key={bIdx} className="hover-float" style={{
                                                flex: '1 1 200px',
                                                maxWidth: '250px',
                                                width: '100%',
                                                background: isDarkBlockBg ? '#1c1712' : 'var(--bg-card, #ffffff)',
                                                border: '1px solid ' + (isDarkBlockBg ? 'var(--accent-soft-border)' : 'var(--border-color, #e2e8f0)'),
                                                borderRadius: '16px',
                                                padding: '1.75rem 1.25rem',
                                                textAlign: 'center',
                                                boxShadow: '0 10px 30px -5px rgba(0,0,0,0.04)',
                                                transition: 'all 0.3s ease',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'center',
                                                alignItems: 'center'
                                            }}>
                                                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--accent-gold)', letterSpacing: '0.1em', fontFamily: 'var(--font-title)', marginBottom: '0.4rem' }}>
                                                    {b.logo || b.name}
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: isDarkBlockBg ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary, #666)', fontWeight: 600 }}>{b.category || 'Global Partner'}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'venue_stage_showcase': {
                            const { title, subtitle, venues, layout, title_color } = block.data || {};
                            const venueList = venues || [
                                { name: 'San Francisco Hybrid Campus', location: '450 Mission St, SF', capacity: '24 Cohort Seats', spec: 'Live Pairing & Demo Stage', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80' },
                                { name: 'Distributed Code Lab', location: 'Global Virtual Room', capacity: '100+ Concurrent Labs', spec: 'Low-Latency Mentorship', image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80' },
                                { name: 'Executive Hiring Lounge', location: 'Demo Day Partner Hub', capacity: '180+ Hiring Teams', spec: 'Live Capstone Pitches', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80' },
                            ];

                            const isDark = isDarkBlockBg;
                            const defaultCardBg = isDark ? '#0f172a' : 'var(--bg-card, #ffffff)';
                            const cardBorderColor = isDark ? 'var(--accent-soft-border)' : 'var(--border-color, #e2e8f0)';
                            const cardTitleColor = isDark ? '#ffffff' : 'var(--text-primary, #1a1a18)';
                            const cardSubColor = isDark ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary, #666660)';

                            if (layout === 'featured_split' && venueList.length > 0) {
                                const mainVenue = venueList[0];
                                const sideVenues = venueList.slice(1);
                                return (
                                    <div className="container">
                                        {title && <h2 className="section-title" style={{ textAlign: 'center', color: title_color || primaryColor }}>{title}</h2>}
                                        {subtitle && <p className="section-subtitle" style={{ textAlign: 'center', color: secondaryColor }}>{subtitle}</p>}
                                        <div className="venue-showcase-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginTop: '2.5rem', alignItems: 'stretch' }}>
                                            <div className="hover-float" style={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', minHeight: '380px', boxShadow: '0 12px 35px -8px rgba(0,0,0,0.3)', border: `1px solid ${cardBorderColor}` }}>
                                                <img src={mainVenue.image} alt={mainVenue.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,18,16,0.92) 0%, rgba(18,18,16,0.4) 65%, transparent 100%)' }} />
                                                <div style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', padding: '0.4rem 0.85rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 800, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                                                    Featured Venue • {mainVenue.capacity}
                                                </div>
                                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2rem', color: '#ffffff', textAlign: styles.align || 'left' }}>
                                                    <h3 style={{ fontSize: '1.7rem', fontWeight: 800, fontFamily: 'var(--font-title)', marginBottom: '0.5rem', color: '#ffffff', textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>{mainVenue.name}</h3>
                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: styles.align === 'center' ? 'center' : (styles.align === 'right' ? 'flex-end' : 'flex-start'), gap: '0.4rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)', marginBottom: '0.85rem', textShadow: '0 1px 5px rgba(0,0,0,0.8)' }}>
                                                        <MapPin size={15} color="var(--accent-gold-bright)" />
                                                        <span>{mainVenue.location}</span>
                                                    </div>
                                                    <div style={{ display: 'inline-block', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-gold)', color: '#ffffff', padding: '0.4rem 0.85rem', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                                                        {mainVenue.spec}
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                                {sideVenues.map((sv, sIdx) => {
                                                    const cardBg = sv.card_bg || defaultCardBg;
                                                    const rowDir = sv.img_align === 'right' ? 'row-reverse' : 'row';
                                                    return (
                                                        <div key={sIdx} className="hover-float" style={{ display: 'flex', flexDirection: rowDir, gap: '1rem', background: cardBg, border: `1px solid ${cardBorderColor}`, borderRadius: '16px', padding: '1rem', alignItems: 'center', transition: 'all 0.3s ease', boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }}>
                                                            <img src={sv.image} alt={sv.name} style={{ width: '110px', height: '90px', borderRadius: '12px', objectFit: 'cover' }} />
                                                            <div style={{ flex: 1, textAlign: sv.img_align === 'right' ? 'right' : 'left' }}>
                                                                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>{sv.capacity}</div>
                                                                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: cardTitleColor, marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>{sv.name}</h4>
                                                                <div style={{ fontSize: '0.78rem', color: cardSubColor }}>{sv.location}</div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div className="container">
                                    {title && <h2 className="section-title" style={{ textAlign: 'center', color: title_color || primaryColor }}>{title}</h2>}
                                    {subtitle && <p className="section-subtitle" style={{ textAlign: 'center', color: secondaryColor }}>{subtitle}</p>}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem', marginTop: '2.5rem' }}>
                                        {venueList.map((v, vIdx) => {
                                            const cardBg = v.card_bg || defaultCardBg;
                                            return (
                                                <div key={vIdx} className="hover-float" style={{
                                                    background: cardBg,
                                                    border: `1px solid ${cardBorderColor}`,
                                                    borderRadius: '18px',
                                                    overflow: 'hidden',
                                                    boxShadow: '0 10px 30px -5px rgba(0,0,0,0.15)'
                                                }}>
                                                    <div style={{ position: 'relative', height: '210px' }}>
                                                        <img src={v.image} alt={v.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(18,18,16,0.85)', backdropFilter: 'blur(8px)', border: '1px solid var(--accent-soft-border)', padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-gold-bright)' }}>
                                                            {v.capacity}
                                                        </div>
                                                    </div>
                                                    <div style={{ padding: '1.5rem', textAlign: styles.align || 'left' }}>
                                                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: cardTitleColor, marginBottom: '0.4rem', fontFamily: 'var(--font-title)' }}>{v.name}</h3>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: styles.align === 'center' ? 'center' : (styles.align === 'right' ? 'flex-end' : 'flex-start'), gap: '0.4rem', color: cardSubColor, fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                                                            <MapPin size={14} color="var(--accent-gold)" />
                                                            <span>{v.location}</span>
                                                        </div>
                                                        <div style={{ display: 'inline-block', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', border: '1px solid var(--accent-soft-border)', padding: '0.3rem 0.7rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700 }}>
                                                            {v.spec}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        }

                        case 'brand_guidelines': {
                            const { title, subtitle, items } = block.data || {};
                            const cards = items || [];
                            return (
                                <div className="container" style={{ color: primaryColor }}>
                                    {title && <h2 className="section-title" style={{ textAlign: 'center', marginBottom: '0.5rem', fontFamily: 'var(--font-title)', color: primaryColor }}>{title}</h2>}
                                    {subtitle && <p className="section-subtitle" style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--accent-gold)' }}>{subtitle}</p>}

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                                        {cards.map((item, cIdx) => (
                                            <div key={cIdx} className="hover-float" style={{
                                                background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)',
                                                border: '1px solid ' + borderColor,
                                                borderRadius: '16px',
                                                padding: '2.5rem 2rem',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'space-between',
                                                minHeight: '400px',
                                                boxShadow: 'var(--shadow-premium)',
                                                transition: 'var(--transition-smooth)'
                                            }}>
                                                <div>
                                                    {item.number && (
                                                        <div style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)', color: 'var(--accent-gold)', opacity: 0.85, marginBottom: '0.5rem' }}>
                                                            {item.number}
                                                        </div>
                                                    )}
                                                    {item.title && (
                                                        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, fontFamily: 'var(--font-title)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem', borderBottom: '1px solid ' + borderColor, paddingBottom: '0.5rem', color: primaryColor }}>
                                                            {item.title}
                                                        </h3>
                                                    )}
                                                    {item.text && (
                                                        <p style={{ fontSize: '0.92rem', lineHeight: 1.7, color: secondaryColor, marginBottom: '1.5rem' }}>
                                                            {item.text}
                                                        </p>
                                                    )}

                                                    {/* Arched image layout */}
                                                    {item.image && item.is_arch && (
                                                        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', margin: '1.5rem 0' }}>
                                                            <div style={{ width: '170px', height: '230px', borderRadius: '120px 120px 0 0', overflow: 'hidden', border: '2px solid var(--accent-gold)', padding: '4px' }}>
                                                                <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '116px 116px 0 0' }} />
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Standard image layout */}
                                                    {item.image && !item.is_arch && (
                                                        <div style={{ width: '100%', margin: '1rem 0', borderRadius: '8px', overflow: 'hidden' }}>
                                                            <img src={item.image} alt={item.title} style={{ width: '100%', height: 'auto', maxHeight: '200px', objectFit: 'cover' }} />
                                                        </div>
                                                    )}

                                                    {/* Color Palette demo – elegant horizontal swatches */}
                                                    {item.is_palette && (
                                                        <div style={{ marginTop: '1.25rem' }}>
                                                            {[
                                                                { hex: '#161107', name: 'Eclipse', light: false },
                                                                { hex: '#3B3520', name: 'Cedar', light: false },
                                                                { hex: '#656E5A', name: 'Moss', light: false },
                                                                { hex: '#B16143', name: 'Hearth', light: false },
                                                                { hex: '#C5BDA8', name: 'Sand', light: true },
                                                                { hex: '#D6C29A', name: 'Gold', light: true }
                                                            ].map((col, idx) => (
                                                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                                                    <div style={{ width: '44px', height: '44px', background: col.hex, borderRadius: '10px', flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }} />
                                                                    <div>
                                                                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: primaryColor, lineHeight: 1.2 }}>{col.name}</div>
                                                                        <div style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: 'var(--accent-gold)', letterSpacing: '0.05em' }}>{col.hex}</div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Typography spec demo */}
                                                    {item.is_typography && (
                                                        <div style={{ border: '1px dashed var(--accent-gold)', borderRadius: '8px', padding: '0.75rem', marginTop: '1rem', background: 'var(--accent-gold-subtle)' }}>
                                                            <div style={{ marginBottom: '0.75rem' }}>
                                                                <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700 }}>Heading (Serif)</span>
                                                                <h4 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.4rem', fontWeight: 700, margin: '2px 0 0', color: primaryColor }}>Cormorant Garamond</h4>
                                                            </div>
                                                            <div>
                                                                <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700 }}>Body (Sans-Serif)</span>
                                                                <p style={{ fontFamily: 'Montserrat', fontSize: '0.85rem', fontWeight: 500, margin: '2px 0 0', color: primaryColor }}>Montserrat Regular & Bold</p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Logo Usage demo */}
                                                    {item.is_logo_demo && (
                                                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'space-around', alignItems: 'center' }}>
                                                            <div style={{ textAlign: 'center', flex: 1, padding: '0.5rem', border: '1px solid ' + borderColor, borderRadius: '8px', background: '#0f172a', color: '#ffffff' }}>
                                                                <span style={{ fontSize: '0.55rem', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', display: 'block', marginBottom: '0.25rem' }}>Primary</span>
                                                                <div style={{ fontFamily: 'var(--font-title)', fontSize: '1rem', fontWeight: 800, letterSpacing: '0.1em' }}>{siteName.toUpperCase()}</div>
                                                            </div>
                                                            <div style={{ textAlign: 'center', flex: 1, padding: '0.5rem', border: '1px solid ' + borderColor, borderRadius: '8px', background: '#ffffff', color: '#0f172a' }}>
                                                                <span style={{ fontSize: '0.55rem', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '0.25rem' }}>Alternate</span>
                                                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid var(--accent-gold)', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 900 }}>L</div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'brand_identity_showcase': {
                            const d = block.data || {};
                            return (
                                <div className="container" style={{ color: primaryColor, fontFamily: 'var(--font-body)' }}>
                                    <div className="brand-showcase-grid" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '3rem', minHeight: 'auto', alignItems: 'stretch' }}>
                                        {/* Left Side: Dark Brand Panel */}
                                        <div style={{
                                            background: '#161107',
                                            border: '1px solid ' + borderColor,
                                            borderRadius: '16px',
                                            padding: '3rem 2rem',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            color: '#fcfbfa',
                                            textAlign: 'left'
                                        }}>
                                            <div>
                                                {/* Logo */}
                                                <div style={{ marginBottom: '2.5rem' }}>
                                                    {d.left_logo ? (
                                                        <img src={d.left_logo} alt="Logo" style={{ width: '80px', height: 'auto' }} />
                                                    ) : (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2.5px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 900, fontFamily: 'var(--font-title)', color: 'var(--accent-gold)' }}>{brandInitials}</div>
                                                            <div style={{ fontFamily: 'var(--font-title)', fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--accent-gold)', marginTop: '0.5rem' }}>{siteName.toUpperCase()}</div>
                                                            <div style={{ fontSize: '0.5rem', letterSpacing: '0.2em', color: '#c5bda8', textTransform: 'uppercase' }}>From Code to Career</div>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Title */}
                                                {d.left_title && (
                                                    <span style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', display: 'block', marginBottom: '1.5rem', fontWeight: 700 }}>
                                                        {d.left_title}
                                                    </span>
                                                )}

                                                {/* Bold Keywords */}
                                                {d.left_keywords && (
                                                    <div style={{
                                                        fontFamily: 'var(--font-title)',
                                                        fontSize: 'clamp(1.05rem, 1.5vw, 1.35rem)',
                                                        fontWeight: 400,
                                                        lineHeight: 1.25,
                                                        color: '#fcfbfa',
                                                        marginBottom: '1.75rem',
                                                        whiteSpace: 'pre-line',
                                                        letterSpacing: '0.03em',
                                                        wordBreak: 'break-word',
                                                        overflowWrap: 'break-word'
                                                    }}>
                                                        {d.left_keywords.split('\n').map((kw, kwi) => (
                                                            <div key={kwi} style={kwi === 3 ? { color: 'var(--accent-gold-bright)', fontStyle: 'italic', fontWeight: 600 } : {}}>{kw}</div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                {/* Desc */}
                                                {d.left_desc && (
                                                    <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: '#cbd5e1', marginBottom: '2rem' }}>
                                                        {d.left_desc}
                                                    </p>
                                                )}

                                                {/* Dec Star */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div style={{ flex: 1, height: '1px', background: 'var(--accent-soft-border)' }} />
                                                    <Sparkles size={16} color="var(--accent-gold-bright)" />
                                                    <div style={{ flex: 1, height: '1px', background: 'var(--accent-soft-border)' }} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Side: Main Guidelines Details */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', textAlign: 'left' }}>

                                            {/* Section A: The Feeling */}
                                            {(d.feeling_tags || d.feeling_desc) && (
                                                <div>
                                                    <div style={{ fontSize: '0.62rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 800, marginBottom: '0.5rem' }}>
                                                        {d.feeling_title || 'THE FEELING'}
                                                    </div>
                                                    {d.feeling_tags && (
                                                        <h3 style={{ fontFamily: 'var(--font-title)', fontSize: 'clamp(1.4rem, 2.5vw, 1.8rem)', fontWeight: 500, letterSpacing: '0.04em', margin: '0 0 1rem', textTransform: 'uppercase', color: primaryColor }}>
                                                            {d.feeling_tags}
                                                        </h3>
                                                    )}
                                                    {d.feeling_desc && (
                                                        <p style={{ fontSize: '0.92rem', lineHeight: 1.7, color: secondaryColor }}>
                                                            {d.feeling_desc}
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {/* Section B: 6 Pillars */}
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem', borderTop: '1px solid ' + borderColor, borderBottom: '1px solid ' + borderColor, padding: '2rem 0' }}>
                                                {(d.pillars || []).map((pil, pi) => {
                                                    const PilIcon = getIconComponent(pil.icon);
                                                    return (
                                                        <div key={pi} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                <PilIcon size={16} color="var(--accent-gold)" />
                                                                <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', fontFamily: 'var(--font-title)', color: primaryColor }}>{pil.title}</span>
                                                            </div>
                                                            <p style={{ fontSize: '0.78rem', color: secondaryColor, lineHeight: 1.5, margin: 0 }}>{pil.desc}</p>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {/* Section C: Visual Direction */}
                                            <div>
                                                <div className="visual-direction-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '2rem', marginBottom: '1.5rem', alignItems: 'center' }}>
                                                    <div>
                                                        <div style={{ fontSize: '0.62rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 800, marginBottom: '0.5rem' }}>VISUAL DIRECTION</div>
                                                        <h4 style={{ fontFamily: 'var(--font-title)', fontSize: '1.25rem', fontWeight: 600, margin: '0 0 0.5rem', color: primaryColor }}>{d.direction_title || 'Visual Feel'}</h4>
                                                        <p style={{ fontSize: '0.78rem', color: secondaryColor, lineHeight: 1.6 }}>{d.direction_desc}</p>
                                                    </div>
                                                    {/* Arched Portrait Images grid */}
                                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between' }}>
                                                        {(d.direction_images || []).slice(0, 5).map((img, imi) => (
                                                            <div key={imi} style={{
                                                                flex: 1,
                                                                height: '150px',
                                                                borderRadius: '40px 40px 0 0',
                                                                overflow: 'hidden',
                                                                border: '1px solid ' + borderColor,
                                                                background: isDarkBlockBg ? '#221c11' : 'var(--bg-secondary)'
                                                            }}>
                                                                <img src={img} alt="Visual Mood" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Section D: Mood, Textures & Style */}
                                            <div className="brand-cards-three-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.25rem', alignItems: 'stretch' }}>

                                                {/* Card 1: Excellence & Impact Highlights */}
                                                <div style={{ border: '1px solid ' + borderColor, borderRadius: '14px', padding: '1.5rem', background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                                                    <div>
                                                        <span style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--accent-gold)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '1rem' }}>
                                                            {d.card1_title || 'EXCELLENCE & IMPACT'}
                                                        </span>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                                            {(d.impact_stats || [
                                                                { icon: 'Crown', stat: '100+', label: 'Global Productions' },
                                                                { icon: 'Award', stat: '15+', label: 'Industry Awards' },
                                                                { icon: 'Star', stat: '99%', label: 'Client Satisfaction' }
                                                            ]).map((item, idx) => {
                                                                const ItemIcon = getIconComponent(item.icon);
                                                                return (
                                                                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.65rem 0.85rem', borderRadius: '10px', background: isDarkBlockBg ? 'rgba(255,255,255,0.03)' : 'var(--accent-gold-subtle)', border: '1px solid ' + (isDarkBlockBg ? 'rgba(255,255,255,0.06)' : 'var(--accent-soft-border)') }}>
                                                                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                                            <ItemIcon size={16} />
                                                                        </div>
                                                                        <div style={{ flex: 1, minWidth: 0 }}>
                                                                            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--accent-gold)', fontFamily: 'var(--font-title)', display: 'block', lineHeight: 1.1 }}>{item.stat}</span>
                                                                            <span style={{ fontSize: '0.72rem', color: secondaryColor, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{item.label}</span>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Card 2: Craft & Materiality */}
                                                <div style={{ border: '1px solid ' + borderColor, borderRadius: '14px', padding: '1.5rem', background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                                                    <div>
                                                        <span style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--accent-gold)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '1rem' }}>
                                                            {d.card2_title || 'CRAFT & MATERIALITY'}
                                                        </span>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                                                            {(d.materials || [
                                                                { title: 'Clean Code', sub: 'TypeScript & Python', icon: 'Sparkles' },
                                                                { title: 'Live Labs', sub: 'Real GitHub PRs', icon: 'Zap' },
                                                                { title: 'SQL Mastery', sub: 'Indexing & Tuning', icon: 'Layers' },
                                                                { title: 'Mentorship', sub: '1-on-1 Code Reviews', icon: 'Crown' }
                                                            ]).map((mat, mi) => {
                                                                const MatIcon = getIconComponent(mat.icon);
                                                                return (
                                                                    <div key={mi} style={{ padding: '0.65rem', borderRadius: '10px', background: isDarkBlockBg ? 'rgba(255,255,255,0.03)' : 'var(--accent-gold-subtle)', border: '1px solid ' + (isDarkBlockBg ? 'rgba(255,255,255,0.06)' : 'var(--accent-soft-border)') }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
                                                                            <MatIcon size={12} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                                                                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: primaryColor, display: 'block', lineHeight: 1.2 }}>{mat.title}</span>
                                                                        </div>
                                                                        <span style={{ fontSize: '0.62rem', color: secondaryColor, display: 'block', lineHeight: 1.2 }}>{mat.sub}</span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Card 3: Tailored Services */}
                                                <div style={{ border: '1px solid ' + borderColor, borderRadius: '14px', padding: '1.5rem', background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)', display: 'flex', gap: '1rem', alignItems: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <span style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--accent-gold)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '0.75rem' }}>
                                                            {d.card3_title || 'SERVICES'}
                                                        </span>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                                            {(d.services_list || ['Full Stack Web Architecture', 'Data Science & ML Systems', '1-on-1 Code Reviews', 'Graded Portal Assignments', 'ATS Resume Engineering', 'Verified Credentials']).slice(0, 6).map((item, ii) => (
                                                                <div key={ii} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: primaryColor, fontWeight: 500 }}>
                                                                    <CheckCircle2 size={12} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
                                                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    {d.services_image ? (
                                                        <img src={d.services_image} alt="Services Showcase" style={{ width: '85px', height: '110px', borderRadius: '10px', objectFit: 'cover', border: '1px solid ' + borderColor, flexShrink: 0 }} />
                                                    ) : (
                                                        <div style={{ width: '85px', height: '110px', borderRadius: '10px', background: 'var(--hero-surface)', border: '1px solid ' + borderColor, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold-bright)', fontSize: '0.68rem', fontWeight: 700, fontFamily: 'var(--font-title)', gap: '0.3rem', flexShrink: 0 }}>
                                                            <Sparkles size={16} color="var(--accent-gold-bright)" />
                                                            <span>{siteName.toUpperCase()}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Bottom Quote Banner */}
                                            {d.bottom_quote && (
                                                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', textAlign: 'center' }}>
                                                    <p style={{ fontFamily: 'var(--font-title)', fontStyle: 'italic', fontSize: '1rem', color: 'var(--accent-gold)', margin: 0 }}>
                                                        {d.bottom_quote}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'brand_voice_showcase': {
                            const d = block.data || {};
                            return (
                                <div className="container" style={{ color: primaryColor, fontFamily: 'var(--font-body)', textAlign: 'left' }}>
                                    {/* Header */}
                                    <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
                                        {d.title && <span style={{ fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '0.5rem', fontWeight: 800 }}>{d.title}</span>}
                                        {d.subtitle && <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.5rem', fontWeight: 400, margin: '0 0 1rem', color: primaryColor }}>{d.subtitle}</h2>}
                                        {d.desc && <p style={{ fontSize: '0.95rem', color: secondaryColor, maxWidth: '640px', margin: '0 auto', lineHeight: 1.75 }}>{d.desc}</p>}
                                    </div>

                                    {/* Row 1: Nutshell, How We Speak, characteristics */}
                                    <div className="brand-voice-row1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                        {/* Nutshell */}
                                        <div style={{ background: '#0f172a', color: '#fcfbfa', border: '1px solid ' + borderColor, borderRadius: '14px', padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                            <div>
                                                <h3 style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>
                                                    {d.nutshell_title}
                                                </h3>
                                                <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: '#cbd5e1' }}>{d.nutshell_text}</p>
                                            </div>
                                            {d.nutshell_badge && (
                                                <div style={{ display: 'inline-block', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold-bright)', border: '1px solid var(--accent-soft-border)', padding: '0.35rem 0.75rem', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '1rem', width: 'fit-content' }}>
                                                    {d.nutshell_badge}
                                                </div>
                                            )}
                                        </div>

                                        {/* How We Speak */}
                                        <div style={{ background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)', border: '1px solid ' + borderColor, borderRadius: '14px', padding: '2rem' }}>
                                            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>
                                                {d.how_speak_title}
                                            </h3>
                                            <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: secondaryColor }}>{d.how_speak_text}</p>
                                        </div>

                                        {/* Voice Is */}
                                        <div style={{ background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)', border: '1px solid ' + borderColor, borderRadius: '14px', padding: '2rem' }}>
                                            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>
                                                OUR VOICE IS
                                            </h3>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                                {(d.voice_is || []).map((ch, ci) => (
                                                    <div key={ci} style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>
                                                        <strong style={{ display: 'block', color: primaryColor, fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.1rem' }}>{ch.title}</strong>
                                                        <span style={{ color: secondaryColor }}>{ch.desc}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Row 2: Communicates vs Communicates NOT */}
                                    <div className="brand-voice-row2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                                        {/* DOs */}
                                        <div style={{ border: '1px solid ' + borderColor, borderRadius: '14px', padding: '2.5rem 2rem', background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)' }}>
                                            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '1.5rem', fontFamily: 'var(--font-title)' }}>
                                                {d.communicate_title || 'HOW WE COMMUNICATE'}
                                            </h3>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                                {(d.communicate_items || []).map((item, ii) => (
                                                    <div key={ii} style={{ display: 'flex', gap: '1rem' }}>
                                                        <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', flexShrink: 0, fontSize: '0.7rem', fontWeight: 900 }}>✓</div>
                                                        <div>
                                                            <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: primaryColor, margin: '0 0 0.2rem' }}>{item.label}</h4>
                                                            <p style={{ fontSize: '0.78rem', color: secondaryColor, margin: 0 }}>{item.desc}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* DONTs */}
                                        <div style={{ border: '1px solid ' + borderColor, borderRadius: '14px', padding: '2.5rem 2rem', background: isDarkBlockBg ? '#1e293b' : 'var(--bg-secondary)' }}>
                                            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '1.5rem', fontFamily: 'var(--font-title)' }}>
                                                {d.voice_not_title || 'OUR VOICE IS NOT'}
                                            </h3>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                                {(d.voice_not_items || []).map((item, ii) => (
                                                    <div key={ii} style={{ display: 'flex', gap: '1rem' }}>
                                                        <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'var(--accent-gold-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold)', flexShrink: 0, fontSize: '0.7rem', fontWeight: 900 }}>✕</div>
                                                        <div>
                                                            <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: isDarkBlockBg ? '#fcfbfa' : '#161107', margin: '0 0 0.2rem' }}>{item.label}</h4>
                                                            <p style={{ fontSize: '0.78rem', color: isDarkBlockBg ? '#c5bda8' : '#5f5a4e', margin: 0 }}>{item.desc}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Row 3: Examples in Action table */}
                                    <div style={{ marginBottom: '3rem' }}>
                                        <h3 style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>
                                            {d.examples_title || 'EXAMPLES IN ACTION'}
                                        </h3>
                                        <div style={{ overflowX: 'auto', border: '1px solid ' + borderColor, borderRadius: '12px' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                                <thead>
                                                    <tr style={{ background: '#161107', color: '#fcfbfa', borderBottom: '1px solid ' + borderColor }}>
                                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 700 }}>SCENARIO</th>
                                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 700 }}>OUR VOICE</th>
                                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 700 }}>EXAMPLE</th>
                                                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 700 }}>WHY IT WORKS</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(d.examples || []).map((ex, ei) => (
                                                        <tr key={ei} style={{ borderBottom: ei !== d.examples.length - 1 ? '1px solid ' + borderColor : 'none', background: isDarkBlockBg ? '#221c11' : '#ffffff' }}>
                                                            <td style={{ padding: '1rem', fontWeight: 700, color: primaryColor }}>{ex.scenario}</td>
                                                            <td style={{ padding: '1rem', color: secondaryColor }}>{ex.voice}</td>
                                                            <td style={{ padding: '1rem', fontStyle: 'italic', color: 'var(--accent-gold)' }}>{ex.example}</td>
                                                            <td style={{ padding: '1rem', color: secondaryColor, fontSize: '0.78rem' }}>{ex.why}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* Row 4: Key Principles & Quote Box */}
                                    <div className="brand-voice-row4" style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '2rem', alignItems: 'stretch' }}>
                                        {/* Key Principles */}
                                        <div style={{ border: '1px solid ' + borderColor, borderRadius: '14px', padding: '2rem', background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)' }}>
                                            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '1.5rem', fontFamily: 'var(--font-title)' }}>
                                                {d.principles_title || 'KEY PRINCIPLES THAT GUIDE OUR VOICE'}
                                            </h3>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1.25rem' }}>
                                                {(d.principles || []).map((pr, pi) => (
                                                    <div key={pi}>
                                                        <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: primaryColor, margin: '0 0 0.25rem', letterSpacing: '0.04em' }}>{pr.title}</h4>
                                                        <p style={{ fontSize: '0.75rem', color: secondaryColor, margin: 0, lineHeight: 1.5 }}>{pr.desc}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Quote Box */}
                                        <div style={{ background: '#0f172a', color: '#fcfbfa', border: '1px solid ' + borderColor, borderRadius: '14px', padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                                            <span style={{ fontSize: '1.6rem', color: 'var(--accent-gold-bright)', display: 'block', marginBottom: '0.5rem', lineHeight: 1 }}>“</span>
                                            <p style={{ fontFamily: 'var(--font-title)', fontStyle: 'italic', fontSize: '1.15rem', lineHeight: 1.6, color: '#fcfbfa', margin: '0 0 1.25rem' }}>
                                                {d.quote_text}
                                            </p>
                                            <div style={{ width: '40px', height: '1px', background: 'var(--accent-gold)', margin: '0 auto 1rem' }} />
                                            <span style={{ fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', fontWeight: 700 }}>
                                                {d.quote_sub}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'brand_mockups_grid': {
                            const d = block.data || {};
                            return (
                                <div className="container" style={{ color: primaryColor, fontFamily: 'var(--font-body)' }}>
                                    {/* Header */}
                                    <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
                                        {d.title && <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.2rem', fontWeight: 400, letterSpacing: '0.06em', margin: '0 0 1rem', textTransform: 'uppercase', color: primaryColor }}>{d.title}</h2>}
                                        {d.subtitle && <p style={{ fontSize: '0.85rem', color: 'var(--accent-gold)', letterSpacing: '0.12em', textTransform: 'uppercase', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{d.subtitle}</p>}
                                    </div>

                                    {/* Grid of Mockups */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                                        {(d.items || []).map((item, ii) => (
                                            <div key={ii} className="hover-float" style={{
                                                background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)',
                                                border: '1px solid ' + borderColor,
                                                borderRadius: '12px',
                                                overflow: 'hidden',
                                                boxShadow: 'var(--shadow-premium)',
                                                transition: 'var(--transition-smooth)',
                                                textAlign: 'left'
                                            }}>
                                                <div style={{ height: '220px', overflow: 'hidden', background: '#0f172a', position: 'relative' }}>
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} className="zoom-hover" />
                                                    ) : (
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--accent-gold)', fontFamily: 'var(--font-title)', fontSize: '1.25rem', fontWeight: 700 }}>{siteName}</div>
                                                    )}
                                                </div>
                                                <div style={{ padding: '1.25rem', borderTop: '1px solid ' + borderColor }}>
                                                    <span style={{ fontSize: '0.62rem', letterSpacing: '0.12em', color: 'var(--accent-gold)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Touchpoint</span>
                                                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700, margin: 0, color: primaryColor, letterSpacing: '0.04em' }}>{item.title}</h3>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        case 'brand_story_quadrants': {
                            const d = block.data || {};
                            return (
                                <div className="container" style={{ color: primaryColor, fontFamily: 'var(--font-body)', textAlign: 'left' }}>
                                    {/* Top Section */}
                                    <div className="brand-story-top" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem', marginBottom: '4rem', alignItems: 'center' }}>
                                        <div>
                                            {d.title && <span style={{ fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '0.5rem', fontWeight: 800 }}>{d.title}</span>}
                                            {d.subtitle && <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.5rem', fontWeight: 400, margin: '0 0 1.25rem', textTransform: 'uppercase', whiteSpace: 'pre-line', color: primaryColor }}>{d.subtitle}</h2>}
                                            <div style={{ width: '60px', height: '2px', background: 'var(--accent-gold)', marginBottom: '1.5rem' }} />
                                            {d.desc && <p style={{ fontSize: '0.98rem', lineHeight: 1.85, color: secondaryColor }}>{d.desc}</p>}
                                        </div>
                                        <div>
                                            {d.top_image ? (
                                                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid ' + borderColor, boxShadow: 'var(--shadow-premium)' }}>
                                                    <img src={d.top_image} alt="Brand Story" style={{ width: '100%', height: 'auto', display: 'block' }} />
                                                </div>
                                            ) : (
                                                <div style={{ height: '300px', background: '#0f172a', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid ' + borderColor }}>
                                                    <span style={{ fontFamily: 'var(--font-title)', fontSize: '2rem', color: 'var(--accent-gold)' }}>{siteName}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* 4 Quadrants Grid */}
                                    <div className="brand-story-quadrants" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', borderTop: '1px solid ' + borderColor, borderBottom: '1px solid ' + borderColor, padding: '3.5rem 0' }}>
                                        {/* Q1: Who We Are */}
                                        <div style={{ paddingRight: '1rem', relative: 'true' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
                                                <User size={20} color="var(--accent-gold)" />
                                                <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.15rem', fontWeight: 700, margin: 0, color: primaryColor }}>{d.q1_title}</h3>
                                            </div>
                                            <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: secondaryColor, whiteSpace: 'pre-line' }}>{d.q1_text}</p>
                                        </div>

                                        {/* Q2: What We Do */}
                                        <div style={{ paddingLeft: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
                                                <Sliders size={20} color="var(--accent-gold)" />
                                                <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.15rem', fontWeight: 700, margin: 0, color: primaryColor }}>{d.q2_title}</h3>
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                                {(d.q2_items || []).map((item, ii) => (
                                                    <div key={ii} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: secondaryColor }}>
                                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-gold)' }} />
                                                        <span>{item}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Q3: Mission & Vision */}
                                        <div style={{ paddingRight: '1rem', borderTop: '1px solid ' + borderColor, paddingTop: '2.5rem' }}>
                                            <div style={{ marginBottom: '2rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                                                    <Sparkles size={18} color="var(--accent-gold)" />
                                                    <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.15rem', fontWeight: 700, margin: 0, color: primaryColor }}>{d.q3_title}</h3>
                                                </div>
                                                <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: secondaryColor, margin: 0 }}>{d.q3_text}</p>
                                            </div>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                                                    <Globe size={18} color="var(--accent-gold)" />
                                                    <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.15rem', fontWeight: 700, margin: 0, color: primaryColor }}>{d.q3_sub_title}</h3>
                                                </div>
                                                <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: secondaryColor, margin: 0 }}>{d.q3_sub_text}</p>
                                            </div>
                                        </div>

                                        {/* Q4: What Makes Us Different */}
                                        <div style={{ paddingLeft: '1rem', borderTop: '1px solid ' + borderColor, paddingTop: '2.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
                                                <Award size={20} color="var(--accent-gold)" />
                                                <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '1.15rem', fontWeight: 700, margin: 0, color: primaryColor }}>{d.q4_title}</h3>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                {(d.q4_items || []).map((diff, ii) => (
                                                    <div key={ii} style={{ fontSize: '0.8rem' }}>
                                                        <strong style={{ display: 'block', color: primaryColor, marginBottom: '0.15rem', letterSpacing: '0.04em' }}>{diff.label}</strong>
                                                        <span style={{ color: secondaryColor, lineHeight: 1.5 }}>{diff.desc}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom Footer Credits */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '2rem', fontSize: '0.68rem', letterSpacing: '0.15rem', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700, flexWrap: 'wrap', gap: '0.5rem' }}>
                                        <span>{d.footer_left}</span>
                                        <span>{d.footer_right}</span>
                                    </div>
                                </div>
                            );
                        }

                        case 'instagram_grid': {
                            const d = block.data || {};
                            const cells = d.cells || [];
                            // Build mosaic: cells 0-5 used; cell 0 is large hero, cells 1-3 tall column, cells 4-5 wide bottom row
                            const imgCells = cells.filter(c => c.type === 'image');
                            const textCells = cells.filter(c => c.type !== 'image');
                            const heroImg = imgCells[0]?.image || '';
                            const img2 = imgCells[1]?.image || '';
                            const img3 = imgCells[2]?.image || '';
                            const img4 = imgCells[3]?.image || '';
                            const quoteCell = textCells.find(c => c.type === 'quote') || textCells[0];
                            const brandCell = textCells.find(c => c.type === 'text' || c.type === 'text_dark') || textCells[1];
                            return (
                                <div className="container">
                                    {d.title && <div style={{ textAlign: 'center', marginBottom: '0.4rem' }}><span style={{ fontFamily: 'var(--font-title)', fontSize: '0.68rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700 }}>{d.title}</span></div>}
                                    {d.subtitle && <p style={{ textAlign: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.7rem', fontWeight: 400, color: primaryColor, marginBottom: '2.5rem', fontStyle: 'italic', letterSpacing: '0.02em' }}>{d.subtitle}</p>}

                                    {/* Mosaic editorial layout */}
                                    <div className="instagram-mosaic-grid" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr', gridTemplateRows: 'auto', gap: '0.75rem' }}>

                                        {/* Row 1 Cell A: Large hero – spans 2 rows */}
                                        <div style={{ gridColumn: '1', gridRow: '1 / 3', borderRadius: '12px', overflow: 'hidden', position: 'relative', minHeight: '340px' }} className="hover-float">
                                            {heroImg ? (
                                                <img src={heroImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                            ) : <div style={{ width: '100%', height: '100%', background: '#0f172a' }} />}
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(15,23,42,0.82) 0%, transparent 50%)' }} />
                                            {brandCell && (
                                                <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem', right: '1.5rem' }}>
                                                    {brandCell.label && <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', fontWeight: 700, marginBottom: '0.3rem' }}>{brandCell.label}</div>}
                                                    <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 700, color: '#fcfbfa', lineHeight: 1.15 }}>{brandCell.text}</div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Row 1 Cell B: Image */}
                                        <div style={{ gridColumn: '2', gridRow: '1', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1', position: 'relative' }} className="hover-float">
                                            {img2 ? <img src={img2} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <div style={{ width: '100%', height: '100%', background: '#0f172a' }} />}
                                        </div>

                                        {/* Row 1 Cell C: Quote card */}
                                        <div style={{ gridColumn: '3', gridRow: '1', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1', background: quoteCell?.bg_color || '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.25rem', textAlign: 'center' }}>
                                            <div style={{ fontSize: '1.8rem', color: 'var(--accent-gold-bright)', lineHeight: 1, marginBottom: '0.3rem', fontFamily: 'Cormorant Garamond, serif' }}>"</div>
                                            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '0.9rem', fontWeight: 400, color: quoteCell?.text_color || '#f8fafc', lineHeight: 1.4, margin: 0, fontStyle: 'italic' }}>{quoteCell?.text || 'Visuals that elevate.'}</p>
                                        </div>

                                        {/* Row 2 Cell B: Logo card */}
                                        <div style={{ gridColumn: '2', gridRow: '2', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', border: '1px solid var(--accent-soft-border)', padding: '0.75rem 0.5rem', textAlign: 'center' }}>
                                            <div style={{ width: '42px', height: '42px', borderRadius: '50%', border: '2px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem', fontWeight: 800, color: 'var(--accent-gold)', flexShrink: 0 }}>{brandInitials}</div>
                                            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.52rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>{siteName.toUpperCase()}</div>
                                            <div style={{ fontSize: '0.48rem', letterSpacing: '0.04em', color: 'rgba(214,194,154,0.65)', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>From Code to Career</div>
                                        </div>

                                        {/* Row 2 Cell C: Image */}
                                        <div style={{ gridColumn: '3', gridRow: '2', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1', position: 'relative' }} className="hover-float">
                                            {img3 ? <img src={img3} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <div style={{ width: '100%', height: '100%', background: '#2a231a' }} />}
                                        </div>

                                        {/* Row 3: Wide bottom image + dark text card */}
                                        <div style={{ gridColumn: '1 / 3', gridRow: '3', borderRadius: '12px', overflow: 'hidden', position: 'relative', height: '240px' }} className="hover-float">
                                            {img4 ? <img src={img4} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <div style={{ width: '100%', height: '100%', background: '#1c160d' }} />}
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(22,17,7,0.7) 0%, transparent 60%)' }} />
                                            <div style={{ position: 'absolute', top: '50%', left: '2rem', transform: 'translateY(-50%)' }}>
                                                <div style={{ fontSize: '0.58rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '0.4rem' }}>ENGINEERING CAREER READINESS</div>
                                                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#fcfbfa', lineHeight: 1.1, fontStyle: 'italic' }}>Build.<br />Ship.<br />Get Hired.</div>
                                            </div>
                                        </div>

                                        {/* Row 3 last cell: accent stat */}
                                        <div style={{ gridColumn: '3', gridRow: '3', borderRadius: '12px', background: 'var(--accent-gold)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '240px', textAlign: 'center', padding: '1.5rem' }}>
                                            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '3rem', fontWeight: 700, color: '#fcfbfa', lineHeight: 1 }}>250+</div>
                                            <div style={{ fontSize: '0.6rem', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700, color: 'rgba(252,251,250,0.85)', marginTop: '0.4rem' }}>CAREER<br />PLACEMENTS</div>
                                        </div>

                                    </div>
                                </div>
                            );
                        }

                        case 'presentation_slide': {
                            const d = block.data || {};
                            return (
                                <div className="container">
                                    {/* 16:9 Slide Card */}
                                    <div style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', border: `1px solid ${borderColor}` }}>
                                        {/* Top header strip */}
                                        <div style={{ background: isDarkBlockBg ? '#0e0c07' : '#161107', padding: '0.85rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1.5px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent-gold)' }}>{brandInitials}</div>
                                                <div>
                                                    <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.18em', color: 'var(--accent-gold)' }}>{d.brand_name || siteName}</div>
                                                    <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '0.52rem', color: 'rgba(214,194,154,0.6)', letterSpacing: '0.08em' }}>{d.brand_tagline || 'From Code to Career'}</div>
                                                </div>
                                            </div>
                                            {d.website && <span style={{ fontSize: '0.52rem', color: 'rgba(214,194,154,0.5)', letterSpacing: '0.06em' }}>{d.website}</span>}
                                        </div>

                                        {/* Main content area */}
                                        <div className="presentation-slide-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '380px' }}>
                                            {/* Left panel: slide content */}
                                            <div style={{ background: isDarkBlockBg ? '#161107' : '#fcfbfa', padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <div>
                                                    {d.slide_label && <div style={{ fontSize: '0.6rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '0.5rem' }}>{d.slide_label}</div>}
                                                    {d.slide_title && <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.8rem', fontWeight: 400, lineHeight: 1.1, color: primaryColor, margin: '0 0 0.25rem' }}>{d.slide_title}</h2>}
                                                    {d.slide_subtitle && <p style={{ fontSize: '0.8rem', color: secondaryColor, letterSpacing: '0.1em', marginBottom: '2rem' }}>{d.slide_subtitle}</p>}
                                                    <div style={{ width: '40px', height: '1px', background: 'var(--accent-gold)', marginBottom: '1.5rem' }} />

                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1.5rem' }}>
                                                        <div>
                                                            {d.mission_title && <h4 style={{ fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '0.5rem' }}>{d.mission_title}</h4>}
                                                            {d.mission_text && <p style={{ fontSize: '0.75rem', lineHeight: 1.65, color: secondaryColor }}>{d.mission_text}</p>}
                                                        </div>
                                                        <div>
                                                            {d.what_we_do_title && <h4 style={{ fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '0.5rem' }}>{d.what_we_do_title}</h4>}
                                                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                                                {(d.what_we_do_items || []).map((item, ii) => (
                                                                    <li key={ii} style={{ fontSize: '0.72rem', color: secondaryColor, padding: '0.15rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent-gold)', flexShrink: 0 }} />
                                                                        {item}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Stats row with configurable alignment */}
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: d.stats_align === 'left' ? 'flex-start' : (d.stats_align === 'center' ? 'center' : (d.stats_align === 'right' ? 'flex-end' : 'space-between')),
                                                    alignItems: 'flex-start',
                                                    gap: d.stats_align === 'space-between' ? '1rem' : '2.5rem',
                                                    paddingTop: '1.5rem',
                                                    borderTop: `1px solid ${borderColor}`,
                                                    marginTop: '1.75rem',
                                                    flexWrap: 'wrap',
                                                    width: '100%'
                                                }}>
                                                    {(d.stats || []).map((stat, si) => (
                                                        <div key={si} style={{ textAlign: d.stats_text_align || 'left', minWidth: '90px' }}>
                                                            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--accent-gold)', lineHeight: 1, marginBottom: '0.35rem', letterSpacing: '-0.01em' }}>{stat.number}</div>
                                                            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.58rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: secondaryColor, whiteSpace: 'pre-line', lineHeight: 1.35, fontWeight: 600 }}>{stat.label}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Right panel: hero image */}
                                            <div style={{ position: 'relative', overflow: 'hidden', minHeight: '280px' }}>
                                                {d.hero_image ? (
                                                    <img src={d.hero_image} alt="slide hero" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <div style={{ position: 'absolute', inset: 0, background: '#2a231a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <span style={{ color: '#555', fontSize: '0.75rem', letterSpacing: '0.1em' }}>HERO IMAGE</span>
                                                    </div>
                                                )}
                                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(22,17,7,0.25), transparent 60%)' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'project_proposal': {
                            const d = block.data || {};
                            const IconMap2 = { Sparkles: '✦', Star: '★', Zap: '⚡', CheckCircle2: '✓', Award: '◆', Crown: '♛', Globe: '◉', Heart: '♥' };
                            return (
                                <div className="container">
                                    <div className="proposal-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
                                        {/* Card 1: Cover */}
                                        <div style={{ borderRadius: '12px', overflow: 'hidden', position: 'relative', minHeight: '340px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
                                            {d.hero_image && <img src={d.hero_image} alt="cover" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(22,17,7,0.55), rgba(22,17,7,0.9))' }} />
                                            <div style={{ position: 'relative', padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <div>
                                                    {d.label && <div style={{ fontSize: '0.55rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', fontWeight: 700, marginBottom: '1rem' }}>{d.label}</div>}
                                                    {d.title && <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#fcfbfa', lineHeight: 1.15, margin: '0 0 0.5rem' }}>{d.title}</h2>}
                                                    {d.subtitle && <p style={{ fontSize: '0.72rem', color: 'rgba(252,251,250,0.65)', letterSpacing: '0.05em' }}>{d.subtitle}</p>}
                                                </div>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1.5px solid var(--accent-gold-bright)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond', fontSize: '1rem', fontWeight: 800, color: 'var(--accent-gold-bright)' }}>L</div>
                                            </div>
                                        </div>

                                        {/* Card 2: Table of Contents */}
                                        <div style={{ background: isDarkBlockBg ? '#0f172a' : 'var(--bg-card)', borderRadius: '12px', padding: '2rem', border: `1px solid ${borderColor}`, boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
                                            {d.toc_title && <h3 style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '1.25rem' }}>{d.toc_title}</h3>}
                                            <ol style={{ listStyle: 'none', padding: 0, margin: 0, counterReset: 'toc' }}>
                                                {(d.toc_items || []).map((item, ii) => (
                                                    <li key={ii} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0', borderBottom: `1px solid ${borderColor}`, fontSize: '0.8rem', color: primaryColor }}>
                                                        <span style={{ minWidth: '1.5rem', fontFamily: 'Cormorant Garamond', fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-gold)' }}>{String(ii + 1).padStart(2, '0')}</span>
                                                        {item}
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>

                                        {/* Card 3: Our Approach */}
                                        <div style={{ background: '#0f172a', borderRadius: '12px', padding: '2rem', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
                                            {d.approach_title && <h3 style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', fontWeight: 700, marginBottom: '0.5rem' }}>{d.approach_title}</h3>}
                                            {d.approach_text && <p style={{ fontSize: '0.75rem', lineHeight: 1.65, color: 'rgba(252,251,250,0.75)', marginBottom: '1.5rem' }}>{d.approach_text}</p>}
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                                {(d.approach_steps || []).map((step, si) => (
                                                    <div key={si} style={{ textAlign: 'center', padding: '0.75rem', border: '1px solid var(--accent-soft-border)', borderRadius: '8px' }}>
                                                        <div style={{ fontSize: '1.2rem', marginBottom: '0.4rem', color: 'var(--accent-gold-bright)' }}>{IconMap2[step.icon] || '✦'}</div>
                                                        <div style={{ fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 700, color: 'var(--accent-gold-bright)', marginBottom: '0.3rem' }}>{step.label}</div>
                                                        <p style={{ fontSize: '0.68rem', color: 'rgba(252,251,250,0.6)', lineHeight: 1.5, margin: 0 }}>{step.desc}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'email_signature': {
                            const d = block.data || {};
                            const isDark = isDarkBlockBg;
                            const cardBg = isDark ? '#1c1610' : '#ffffff';
                            const brandBg = isDark ? '#0b1120' : '#0f172a';
                            return (
                                <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
                                    <div className="email-signature-card" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', border: `1px solid ${borderColor}`, maxWidth: '620px', width: '100%' }}>
                                        {/* Left: Brand badge */}
                                        <div style={{ background: brandBg, padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                                            {d.logo_image ? (
                                                <img src={d.logo_image} alt="logo" style={{ width: '60px', height: '60px', objectFit: 'contain' }} />
                                            ) : (
                                                <div style={{ width: '56px', height: '56px', borderRadius: '50%', border: '2px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-gold)' }}>{brandInitials}</div>
                                            )}
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.16em', color: 'var(--accent-gold)', marginBottom: '0.2rem' }}>{d.brand_name || siteName}</div>
                                                <div style={{ fontSize: '0.62rem', color: 'rgba(248,250,252,0.7)', letterSpacing: '0.08em' }}>{d.brand_tagline || 'FROM CODE TO CAREER'}</div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                                {(d.social_links || []).map((link, li) => (
                                                    <a key={li} href={safeUrl(link.url)} target="_blank" rel="noopener noreferrer" style={{ width: '26px', height: '26px', borderRadius: '50%', border: '1px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', color: 'var(--accent-gold)', textDecoration: 'none' }}>
                                                        {link.platform ? link.platform[0].toUpperCase() : '◉'}
                                                    </a>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Right: Contact details */}
                                        <div style={{ background: cardBg, padding: '1.75rem 1.5rem' }}>
                                            <div style={{ marginBottom: '1rem' }}>
                                                <div style={{ fontFamily: 'var(--font-title)', fontSize: '1.35rem', fontWeight: 700, color: primaryColor, lineHeight: 1.1 }}>{d.person_name || 'Alex Rivera'}</div>
                                                <div style={{ fontSize: '0.65rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 700, marginTop: '0.2rem' }}>{d.person_role || 'Lead Engineering Mentor'}</div>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                                                {d.phone && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: secondaryColor }}>{d.phone}</div>}
                                                {d.email && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: secondaryColor }}>{d.email}</div>}
                                                {d.website && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: secondaryColor }}>{d.website}</div>}
                                                {d.location && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: secondaryColor }}>{d.location}</div>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'portfolio_selected_work': {
                            const d = block.data || {};
                            const accentGold = 'var(--accent-gold-bright)';
                            const burnGold = 'var(--accent-gold)';
                            const dark = '#161107';
                            const mid = '#221c11';
                            const light = '#fcfbfa';
                            return (
                                <div>
                                    {/* ── Section 1: About Us header ────────────────────────── */}
                                    <div style={{ position: 'relative', overflow: 'hidden', minHeight: '520px', display: 'flex', alignItems: 'flex-end' }}>
                                        {/* Full bleed hero image */}
                                        {d.cover_image && (
                                            <img
                                                src={d.cover_image}
                                                alt="about hero"
                                                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }}
                                            />
                                        )}
                                        {/* Dark overlay gradient */}
                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(22,17,7,0.92) 40%, rgba(22,17,7,0.3) 100%)' }} />

                                        {/* Content over image */}
                                        <div className="container" style={{ position: 'relative', zIndex: 1, paddingTop: '5rem', paddingBottom: '4rem' }}>
                                            <div style={{ maxWidth: '640px' }}>
                                                {d.cover_label && (
                                                    <div style={{ fontSize: '0.68rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: accentGold, fontWeight: 700, marginBottom: '1rem', fontFamily: 'Montserrat, sans-serif' }}>
                                                        {d.cover_label}
                                                    </div>
                                                )}
                                                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.8rem, 5vw, 4.5rem)', fontWeight: 400, color: light, lineHeight: 1.1, margin: '0 0 1rem', fontStyle: 'italic' }}>
                                                    {d.cover_title || 'About Us'}
                                                </h1>
                                                {d.brand_name && (
                                                    <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.7rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: accentGold, fontWeight: 700 }}>
                                                        {d.brand_name}
                                                    </div>
                                                )}
                                                {/* Gold rule */}
                                                <div style={{ width: '60px', height: '2px', background: `linear-gradient(to right, ${burnGold}, transparent)`, margin: '1.5rem 0' }} />
                                                {d.about_text && (
                                                    <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '1.05rem', lineHeight: 1.8, color: 'rgba(252,251,250,0.82)', margin: 0, fontWeight: 300 }}>
                                                        {d.about_text}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* ── Section 2: Featured Projects ──────────────────────── */}
                                    {(d.projects || []).length > 0 && (
                                        <div style={{ background: dark, paddingTop: '5rem', paddingBottom: '5rem' }}>
                                            <div className="container">
                                                {d.featured_title && (
                                                    <div style={{ marginBottom: '2.5rem' }}>
                                                        <div style={{ fontSize: '0.68rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: burnGold, fontWeight: 700, marginBottom: '0.5rem', fontFamily: 'Montserrat, sans-serif' }}>
                                                            {d.featured_title}
                                                        </div>
                                                        <div style={{ width: '40px', height: '1px', background: burnGold }} />
                                                    </div>
                                                )}

                                                {/* Projects: big first + 2 smaller */}
                                                <div className="portfolio-projects-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', alignItems: 'stretch' }}>
                                                    {(d.projects || []).map((proj, pi) => (
                                                        <div
                                                            key={pi}
                                                            className="hover-float"
                                                            style={{
                                                                borderRadius: '12px',
                                                                overflow: 'hidden',
                                                                position: 'relative',
                                                                minHeight: pi === 0 ? '380px' : '280px',
                                                                boxShadow: '0 16px 48px rgba(0,0,0,0.45)',
                                                            }}
                                                        >
                                                            {proj.image ? (
                                                                <img src={proj.image} alt={proj.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                                                            ) : (
                                                                <div style={{ position: 'absolute', inset: 0, background: mid }} />
                                                            )}
                                                            {/* Overlay */}
                                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(22,17,7,0.95) 0%, rgba(22,17,7,0.2) 60%)' }} />
                                                            {/* Text */}
                                                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: pi === 0 ? '1.75rem' : '1.25rem' }}>
                                                                <div style={{ fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: accentGold, fontWeight: 700, marginBottom: '0.35rem', fontFamily: 'Montserrat, sans-serif' }}>
                                                                    {proj.category}
                                                                </div>
                                                                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: pi === 0 ? '1.6rem' : '1.15rem', fontWeight: 600, color: light, lineHeight: 1.2 }}>
                                                                    {proj.title}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── Section 3: Stats bar ──────────────────────────────── */}
                                    {(d.highlight_stats || []).length > 0 && (
                                        <div style={{ background: mid, borderTop: `1px solid rgba(214,194,154,0.12)`, borderBottom: `1px solid rgba(214,194,154,0.12)` }}>
                                            <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
                                                <div className="portfolio-stats-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(130px, 1fr))`, gap: '1.5rem' }}>
                                                    {(d.highlight_stats || []).map((stat, si) => (
                                                        <div key={si} style={{ textAlign: 'center' }}>
                                                            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 700, color: accentGold, lineHeight: 1 }}>
                                                                {stat.number}
                                                            </div>
                                                            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(214,194,154,0.65)', marginTop: '0.4rem', fontWeight: 600 }}>
                                                                {stat.label}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── Section 4: Project Highlight ──────────────────────── */}
                                    {(d.highlight_title || d.highlight_challenge) && (
                                        <div style={{ background: dark }}>
                                            <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
                                                <div className="portfolio-highlight-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
                                                    {/* Left: text */}
                                                    <div>
                                                        {d.highlight_title && (
                                                            <div style={{ fontSize: '0.68rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: burnGold, fontWeight: 700, marginBottom: '2rem', fontFamily: 'Montserrat, sans-serif' }}>
                                                                {d.highlight_title}
                                                            </div>
                                                        )}
                                                        {d.highlight_challenge && (
                                                            <div style={{ marginBottom: '2rem' }}>
                                                                <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: accentGold, fontWeight: 700, marginBottom: '0.6rem', fontFamily: 'Montserrat, sans-serif' }}>
                                                                    THE CHALLENGE
                                                                </div>
                                                                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', lineHeight: 1.65, color: 'rgba(252,251,250,0.85)', margin: 0, fontWeight: 400, fontStyle: 'italic' }}>
                                                                    {d.highlight_challenge}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {d.highlight_approach && (
                                                            <div style={{ marginBottom: '2rem', paddingLeft: '1.25rem', borderLeft: `2px solid ${burnGold}` }}>
                                                                <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: accentGold, fontWeight: 700, marginBottom: '0.5rem', fontFamily: 'Montserrat, sans-serif' }}>
                                                                    OUR APPROACH
                                                                </div>
                                                                <p style={{ fontSize: '0.92rem', lineHeight: 1.75, color: 'rgba(252,251,250,0.7)', margin: 0 }}>
                                                                    {d.highlight_approach}
                                                                </p>
                                                            </div>
                                                        )}
                                                        {d.highlight_result && (
                                                            <div style={{ background: 'rgba(177,97,67,0.1)', border: `1px solid rgba(177,97,67,0.25)`, borderRadius: '10px', padding: '1.25rem 1.5rem' }}>
                                                                <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: burnGold, fontWeight: 700, marginBottom: '0.5rem', fontFamily: 'Montserrat, sans-serif' }}>
                                                                    THE RESULT
                                                                </div>
                                                                <p style={{ fontSize: '0.92rem', lineHeight: 1.7, color: 'rgba(252,251,250,0.8)', margin: 0 }}>
                                                                    {d.highlight_result}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Right: highlight image */}
                                                    <div>
                                                        {d.highlight_image && (
                                                            <div style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', position: 'relative' }}>
                                                                <img src={d.highlight_image} alt="project highlight" style={{ width: '100%', height: '420px', objectFit: 'cover', display: 'block' }} />
                                                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(22,17,7,0.15), transparent)' }} />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── Section 5: Call to Action ─────────────────────────── */}
                                    {d.thankyou_title && (
                                        <div style={{ background: 'linear-gradient(135deg, #221c11 0%, #161107 100%)', borderTop: `1px solid rgba(214,194,154,0.12)`, textAlign: 'center', paddingTop: '5rem', paddingBottom: '5rem' }}>
                                            <div className="container">
                                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: `2px solid ${accentGold}`, margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 800, color: accentGold }}>
                                                    L
                                                </div>
                                                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 400, fontStyle: 'italic', color: light, lineHeight: 1.4, margin: '0 auto 0.5rem', maxWidth: '560px' }}>
                                                    {d.thankyou_title}
                                                </p>
                                                {d.brand_name && (
                                                    <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: accentGold, fontWeight: 700, marginTop: '1rem' }}>
                                                        — {d.brand_name} —
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        case 'hero_split': {
                            const d = block.data || {};
                            const layout = d.layout || 'image_right'; // image_right | image_left | image_overlay | split_tall
                            const accent = primaryColor || 'var(--accent-gold, #ff0000)';
                            const burn = 'var(--accent-gold-hover, #cc0000)';
                            const dark = '#0f172a';

                            // --- Layout: image_right / image_left (content + image side by side) ---
                            if (layout === 'image_right' || layout === 'image_left') {
                                const isRight = layout === 'image_right';
                                return (
                                    <div className="hero-split-grid" style={{ display: 'grid', gridTemplateColumns: isRight ? '1fr 1fr' : '1fr 1fr', minHeight: '560px', overflow: 'hidden' }}>
                                        {/* Content side */}
                                        <div style={{
                                            order: isRight ? 1 : 2,
                                            background: d.content_bg || dark,
                                            display: 'flex', flexDirection: 'column', justifyContent: 'center',
                                            padding: 'clamp(2.5rem, 5vw, 6rem)',
                                        }}>
                                            {d.label && (
                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
                                                    <div style={{ width: '28px', height: '1px', background: burn }} />
                                                    <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: burn }}>{renderHTML(d.label)}</span>
                                                </div>
                                            )}
                                            {d.title && (
                                                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 3.6rem)', fontWeight: 400, lineHeight: 1.12, color: d.text_color || '#fcfbfa', margin: '0 0 0.75rem', fontStyle: 'italic', letterSpacing: '-0.01em' }}>
                                                    {renderHTML(d.title)}
                                                </h2>
                                            )}
                                            <div style={{ width: '48px', height: '2px', background: `linear-gradient(to right, ${burn}, ${accent})`, margin: '0 0 1.5rem' }} />
                                            {d.text && (
                                                <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.95rem', lineHeight: 1.8, color: d.text_color ? `${d.text_color}bb` : 'rgba(252,251,250,0.72)', margin: '0 0 2rem', fontWeight: 300 }}>
                                                    {renderHTML(d.text)}
                                                </div>
                                            )}
                                            {/* Feature bullets */}
                                            {(d.features || []).length > 0 && (
                                                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                                    {(d.features || []).map((feat, fi) => (
                                                        <li key={fi} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.82rem', color: 'rgba(252,251,250,0.75)', fontFamily: 'Montserrat, sans-serif' }}>
                                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: burn, flexShrink: 0 }} />
                                                            {renderHTML(feat)}
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                            {/* CTAs */}
                                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                                {d.cta_text && (
                                                    <Link href={safeUrl(d.cta_url)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1.8rem', background: 'var(--btn-primary-bg, var(--brand-gradient))', color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none', fontFamily: 'Montserrat, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', borderRadius: '3px', boxShadow: '0 8px 24px var(--accent-soft-border)' }}>
                                                        <span>{renderHTML(d.cta_text)}</span><ArrowRight size={13} />
                                                    </Link>
                                                )}
                                                {d.cta2_text && (
                                                    <Link href={safeUrl(d.cta2_url)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1.8rem', background: 'transparent', color: accent, textDecoration: 'none', fontFamily: 'Montserrat, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', borderRadius: '3px', border: `1px solid rgba(214,194,154,0.3)` }}>
                                                        <span>{renderHTML(d.cta2_text)}</span>
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                        {/* Image side */}
                                        <div className="hero-split-image-container" style={{ order: isRight ? 2 : 1, position: 'relative', overflow: 'hidden', minHeight: '380px' }}>
                                            {d.image ? (
                                                <img src={d.image} alt={d.title || ''} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: d.image_position || 'center' }} />
                                            ) : (
                                                <div style={{ position: 'absolute', inset: 0, background: '#221c11', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <span style={{ color: 'rgba(214,194,154,0.3)', fontSize: '0.75rem', fontFamily: 'Montserrat, sans-serif', letterSpacing: '0.1em' }}>HERO IMAGE</span>
                                                </div>
                                            )}
                                            {/* Feather edge toward content */}
                                            <div style={{ position: 'absolute', inset: 0, background: isRight ? 'linear-gradient(to right, rgba(22,17,7,0.35), transparent 40%)' : 'linear-gradient(to left, rgba(22,17,7,0.35), transparent 40%)' }} />
                                            {/* Image caption / stat badge */}
                                            {d.image_badge && (
                                                <div className="hero-split-badge" style={{ position: 'absolute', bottom: '2rem', left: '2rem', background: 'rgba(22,17,7,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(214,194,154,0.2)', borderRadius: '10px', padding: '0.85rem 1.35rem' }}>
                                                    <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 700, color: accent, lineHeight: 1 }}>{renderHTML(d.image_badge.number)}</div>
                                                    <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(214,194,154,0.65)', marginTop: '0.25rem' }}>{renderHTML(d.image_badge.label)}</div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            }

                            // --- Layout: split_tall (tall cinematic left text, right multi-image collage) ---
                            if (layout === 'split_tall') {
                                const extraImages = d.images || [];
                                return (
                                    <div className="hero-split-grid" style={{ display: 'grid', gridTemplateColumns: '45% 55%', minHeight: '640px', overflow: 'hidden' }}>
                                        {/* Left dark content */}
                                        <div style={{ background: d.content_bg || dark, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'clamp(3rem,6vw,6rem)' }}>
                                            {d.label && <div style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: burn, fontFamily: 'Montserrat, sans-serif', marginBottom: '1.25rem' }}>{renderHTML(d.label)}</div>}
                                            {d.title && <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.2rem, 4vw, 4rem)', fontWeight: 400, lineHeight: 1.1, color: '#fcfbfa', margin: '0 0 0.75rem', fontStyle: 'italic' }}>{renderHTML(d.title)}</h2>}
                                            <div style={{ width: '48px', height: '2px', background: `linear-gradient(to right, ${burn}, ${accent})`, margin: '0 0 1.5rem' }} />
                                            {d.text && <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.92rem', lineHeight: 1.82, color: 'rgba(252,251,250,0.7)', fontWeight: 300, margin: '0 0 2rem' }}>{renderHTML(d.text)}</div>}
                                            {(d.stats || []).length > 0 && (
                                                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                                                    {(d.stats || []).map((s, si) => (
                                                        <div key={si}>
                                                            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 700, color: accent, lineHeight: 1 }}>{renderHTML(s.number)}</div>
                                                            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(214,194,154,0.55)', marginTop: '0.25rem' }}>{renderHTML(s.label)}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {d.cta_text && (
                                                <Link href={safeUrl(d.cta_url)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.82rem 1.8rem', background: 'var(--btn-primary-bg, var(--brand-gradient))', color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none', fontFamily: 'Montserrat, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', borderRadius: '3px', boxShadow: '0 8px 24px var(--accent-soft-border)', alignSelf: 'flex-start' }}>
                                                    <span>{renderHTML(d.cta_text)}</span><ArrowRight size={13} />
                                                </Link>
                                            )}
                                        </div>
                                        {/* Right: image collage grid */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '4px' }}>
                                            {[d.image, ...extraImages].slice(0, 4).map((imgSrc, ii) => (
                                                <div key={ii} style={{ position: 'relative', overflow: 'hidden' }} className="hover-float">
                                                    {imgSrc ? (
                                                        <img src={imgSrc} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ position: 'absolute', inset: 0, background: ii % 2 === 0 ? '#221c11' : '#1c160d' }} />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }

                            // --- Layout: image_overlay (full bleed image with text overlay) ---
                            return (
                                <div style={{ position: 'relative', minHeight: '580px', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                                    {d.image && <img src={d.image} alt={d.title || ''} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
                                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(22,17,7,0.92) 40%, rgba(22,17,7,0.4) 100%)' }} />
                                    <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                                        <div style={{ maxWidth: '560px' }}>
                                            {d.label && <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: accent, fontFamily: 'Montserrat, sans-serif', marginBottom: '1rem' }}>{renderHTML(d.label)}</div>}
                                            {d.title && <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.2rem, 5vw, 4rem)', fontWeight: 400, lineHeight: 1.1, color: '#fcfbfa', margin: '0 0 0.75rem', fontStyle: 'italic' }}>{renderHTML(d.title)}</h2>}
                                            <div style={{ width: '48px', height: '2px', background: `linear-gradient(to right, ${burn}, ${accent})`, margin: '0 0 1.5rem' }} />
                                            {d.text && <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '1rem', lineHeight: 1.78, color: 'rgba(252,251,250,0.78)', fontWeight: 300, margin: '0 0 2rem' }}>{renderHTML(d.text)}</div>}
                                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                                {d.cta_text && (<Link href={safeUrl(d.cta_url)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.82rem 1.8rem', background: 'var(--btn-primary-bg, var(--brand-gradient))', color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none', fontFamily: 'Montserrat, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', borderRadius: '3px' }}><span>{renderHTML(d.cta_text)}</span><ArrowRight size={13} /></Link>)}
                                                {d.cta2_text && (<Link href={safeUrl(d.cta2_url)} style={{ display: 'inline-flex', alignItems: 'center', padding: '0.82rem 1.8rem', background: 'transparent', color: '#fcfbfa', textDecoration: 'none', fontFamily: 'Montserrat, sans-serif', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', borderRadius: '3px', border: '1px solid rgba(252,251,250,0.3)' }}>{renderHTML(d.cta2_text)}</Link>)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        // ── NEW LMS & CODE2WORK ACADEMY WIDGETS ──
                        case 'lms_hero_portal': {
                            const d = block.data || {};
                            const spotlightCourse = liveCourses.find(c => d.preview_course_slug && c.slug === d.preview_course_slug) || liveCourses[0] || null;
                            const bullets = Array.isArray(d.bullets) && d.bullets.length > 0
                                ? d.bullets
                                : [
                                    'Interactive Lesson Player with real-time completion tracking',
                                    'Downloadable coding labs, graded assignments & mentor code reviews',
                                    'Verifiable completion certificates with customizable credentials',
                                ];

                            const metrics = Array.isArray(d.stats) && d.stats.length > 0
                                ? d.stats
                                : [
                                    { value: `${liveLmsStats.courses_count || liveCourses.length || 4}+`, label: 'Live Programs' },
                                    { value: `${liveLmsStats.lessons_count || 24}+`, label: 'Structured Lessons' },
                                    { value: `${liveLmsStats.instructors_count || liveInstructors.length || 4}+`, label: 'Industry Mentors' },
                                    { value: '100%', label: 'Verified Credentials' },
                                ];

                            const previewTitle = d.preview_title || spotlightCourse?.title || 'Full Stack Software Development';
                            const previewCategory = spotlightCourse?.category || 'Full Stack Development';
                            const previewInstructor = spotlightCourse?.instructor?.name || spotlightCourse?.instructor_name || 'Rohan Kulkarni';
                            const previewDuration = spotlightCourse?.duration || '24 Weeks';
                            const previewLessons = spotlightCourse?.total_lessons || 12;

                            const hasHeroOverlay = Boolean(safeSectionBgImage || safeOverlayImage || (styles.bg_overlay_color && styles.bg_overlay_color !== 'transparent'));
                            const lmsHeroDark = isDarkBlockBg;
                            return (
                                <div style={{
                                    position: 'relative',
                                    background: hasHeroOverlay ? 'transparent' : (lmsHeroDark ? (styles.bg_gradient || 'var(--hero-surface)') : (resolvedBgColor !== 'transparent' ? resolvedBgColor : '#ffffff')),
                                    color: lmsHeroDark ? '#ffffff' : (userTextColor || '#0f172a'),
                                    overflow: 'hidden',
                                    borderBottom: lmsHeroDark ? '1px solid var(--accent-soft-border)' : '1px solid #e2e8f0',
                                }}>
                                    <div style={{
                                        position: 'absolute', inset: 0, pointerEvents: 'none',
                                        background: 'radial-gradient(circle at 82% 20%, var(--accent-gold-subtle) 0%, transparent 55%)',
                                    }} />

                                    <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: '4.75rem', paddingBottom: '4.5rem' }}>
                                        <div className="hero-split-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.12fr) minmax(0, 0.88fr)', gap: '3rem', alignItems: 'center' }}>
                                            {/* Left: Hero Messaging & Direct LMS CTAs */}
                                            <div>
                                                <div style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                                                    padding: '0.38rem 0.95rem', borderRadius: '999px',
                                                    background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)',
                                                    color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)', fontSize: '0.72rem', fontWeight: 800,
                                                    letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1.15rem',
                                                }}>
                                                    <GraduationCap size={14} />
                                                    <span>{resolveBrandTokens(d.badge || `${siteName.toUpperCase()} LMS • COHORT 2026`, settings)}</span>
                                                </div>

                                                <h1 style={{
                                                    fontFamily: 'var(--font-title)',
                                                    fontSize: 'clamp(2.2rem, 4.3vw, 3.65rem)',
                                                    fontWeight: 900,
                                                    lineHeight: 1.08,
                                                    color: userTextColor || (lmsHeroDark ? '#ffffff' : '#0f172a'),
                                                    margin: '0 0 1rem',
                                                    letterSpacing: '-0.02em',
                                                }}>
                                                    {renderHTML(d.title || 'Learn by Building Production Software in Live Mentored Cohorts')}
                                                </h1>

                                                <p style={{
                                                    fontSize: '1.03rem', lineHeight: 1.72, color: userTextColor ? secondaryColor : (lmsHeroDark ? 'rgba(226, 232, 240, 0.9)' : '#475569'),
                                                    margin: '0 0 1.45rem', maxWidth: '580px',
                                                }}>
                                                    {renderHTML(d.subtitle || 'Follow structured weekly modules inside our interactive LMS, master real codebases with senior mentors, and graduate with verified credentials.')}
                                                </p>

                                                <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '1.85rem' }}>
                                                    {bullets.map((item, bi) => (
                                                        <div key={bi} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', fontWeight: 600, color: lmsHeroDark ? '#f1f5f9' : '#1e293b' }}>
                                                            <CheckCircle2 size={16} style={{ color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)', flexShrink: 0 }} />
                                                            <span>{item}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '2.25rem' }}>
                                                    {d.primary_cta_action === 'enroll_modal' ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => isPublic && openEnrollModal(spotlightCourse)}
                                                            style={{
                                                                display: 'inline-flex', alignItems: 'center', gap: '0.55rem',
                                                                padding: '0.92rem 1.75rem', borderRadius: '10px', border: 'none',
                                                                background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                                color: 'var(--btn-primary-text, #ffffff)',
                                                                fontSize: '0.88rem', fontWeight: 800, cursor: 'pointer',
                                                                boxShadow: '0 10px 26px rgba(0,0,0,0.18)',
                                                            }}
                                                        >
                                                            <GraduationCap size={17} />
                                                            <span>{d.primary_cta_text || 'Request Course Details'}</span>
                                                            <ArrowRight size={15} />
                                                        </button>
                                                    ) : (
                                                        <Link
                                                            href={safeUrl(d.primary_cta_url, '/programs')}
                                                            style={{
                                                                display: 'inline-flex', alignItems: 'center', gap: '0.55rem',
                                                                padding: '0.92rem 1.75rem', borderRadius: '10px',
                                                                background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                                color: 'var(--btn-primary-text, #ffffff)',
                                                                textDecoration: 'none', fontSize: '0.88rem', fontWeight: 800,
                                                                boxShadow: '0 10px 26px rgba(0,0,0,0.18)',
                                                            }}
                                                        >
                                                            <GraduationCap size={17} />
                                                            <span>{d.primary_cta_text || 'Explore LMS Programs'}</span>
                                                            <ArrowRight size={15} />
                                                        </Link>
                                                    )}

                                                    <Link
                                                        href={auth?.user ? (auth.user.is_admin ? '/admin' : '/student') : safeUrl(d.secondary_cta_url, '/login')}
                                                        style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                                                            padding: '0.92rem 1.55rem', borderRadius: '10px',
                                                            background: lmsHeroDark ? 'rgba(255,255,255,0.08)' : '#ffffff',
                                                            color: lmsHeroDark ? '#ffffff' : '#0f172a',
                                                            border: lmsHeroDark ? '1px solid rgba(255,255,255,0.22)' : '1px solid #cbd5e1',
                                                            textDecoration: 'none', fontSize: '0.88rem', fontWeight: 700,
                                                        }}
                                                    >
                                                        <PlayCircle size={16} />
                                                        <span>{auth?.user ? 'Open My Portal' : (d.secondary_cta_text || 'Student Portal Login')}</span>
                                                    </Link>
                                                </div>

                                                {/* Live LMS Stats Bar */}
                                                <div style={{
                                                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                                                    gap: '1rem', paddingTop: '1.35rem', borderTop: lmsHeroDark ? '1px solid rgba(255,255,255,0.14)' : '1px solid #e2e8f0',
                                                }}>
                                                    {metrics.map((m, mi) => (
                                                        <div key={mi}>
                                                            <div style={{ fontSize: '1.45rem', fontWeight: 900, color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)', lineHeight: 1.1 }}>{m.value}</div>
                                                            <div style={{ fontSize: '0.74rem', color: lmsHeroDark ? '#cbd5e1' : '#475569', fontWeight: 600, marginTop: '0.2rem' }}>{m.label}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Right: Live LMS Workspace & Course Preview Card */}
                                            <div style={{
                                                background: lmsHeroDark ? 'rgba(15, 23, 42, 0.88)' : '#ffffff',
                                                border: lmsHeroDark ? '1px solid var(--accent-soft-border)' : '1px solid #e2e8f0',
                                                borderRadius: '20px',
                                                padding: '1.5rem',
                                                boxShadow: lmsHeroDark ? '0 26px 65px rgba(0, 0, 0, 0.5)' : '0 22px 55px rgba(15, 23, 42, 0.1)',
                                                backdropFilter: 'blur(12px)',
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1.1rem', paddingBottom: '0.85rem', borderBottom: lmsHeroDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e2e8f0' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        <Terminal size={16} style={{ color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)' }} />
                                                        <span style={{ fontSize: '0.74rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: lmsHeroDark ? '#e2e8f0' : '#334155' }}>
                                                            LMS Course Workspace
                                                        </span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                                        {Number(spotlightCourse?.effective_price ?? 0) > 0 && (
                                                            <span style={{
                                                                padding: '0.2rem 0.6rem', borderRadius: '999px',
                                                                background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.35)',
                                                                color: lmsHeroDark ? '#6ee7b7' : '#059669', fontSize: '0.7rem', fontWeight: 800,
                                                            }}>
                                                                {(() => {
                                                                    const cur = settings?.payment_currency || 'INR';
                                                                    try {
                                                                        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(Number(spotlightCourse.effective_price));
                                                                    } catch {
                                                                        return `${cur} ${spotlightCourse.effective_price}`;
                                                                    }
                                                                })()}
                                                            </span>
                                                        )}
                                                        <span style={{
                                                            padding: '0.2rem 0.6rem', borderRadius: '999px',
                                                            background: 'var(--accent-gold-subtle)', color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)',
                                                            fontSize: '0.7rem', fontWeight: 800,
                                                        }}>
                                                            {previewDuration}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
                                                    {previewCategory}
                                                </div>
                                                <h3 style={{ fontSize: '1.28rem', fontWeight: 800, color: lmsHeroDark ? '#ffffff' : '#0f172a', margin: '0 0 0.4rem', lineHeight: 1.3 }}>
                                                    {previewTitle}
                                                </h3>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', fontSize: '0.78rem', color: lmsHeroDark ? '#cbd5e1' : '#475569', marginBottom: '1.15rem', flexWrap: 'wrap' }}>
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <User size={13} style={{ color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)' }} /> {previewInstructor}
                                                    </span>
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <BookOpen size={13} style={{ color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)' }} /> {previewLessons} Guided Lessons
                                                    </span>
                                                </div>

                                                {/* Sample Curriculum Progress Preview */}
                                                <div style={{ background: lmsHeroDark ? 'rgba(255,255,255,0.04)' : '#f8fafc', border: lmsHeroDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0', borderRadius: '12px', padding: '0.95rem', marginBottom: '1.1rem' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, marginBottom: '0.45rem', color: lmsHeroDark ? '#e2e8f0' : '#1e293b' }}>
                                                        <span>Cohort Milestone Progress</span>
                                                        <span style={{ color: lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)' }}>75% Live Pace</span>
                                                    </div>
                                                    <div style={{ height: '7px', borderRadius: '999px', background: lmsHeroDark ? 'rgba(255,255,255,0.12)' : '#e2e8f0', overflow: 'hidden', marginBottom: '0.9rem' }}>
                                                        <div style={{ width: '75%', height: '100%', background: 'var(--btn-primary-bg, var(--accent-gold))', borderRadius: '999px' }} />
                                                    </div>

                                                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                                                        {[
                                                            { label: '01. Core Architecture & Git Workflows', state: 'Completed' },
                                                            { label: '02. Full Stack REST APIs & SQL Tuning', state: 'In Progress' },
                                                            { label: '03. Production Capstone & Certificate', state: 'Unlocked Next' },
                                                        ].map((mod, mIdx) => (
                                                            <div key={mIdx} style={{
                                                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem',
                                                                padding: '0.5rem 0.65rem', borderRadius: '8px',
                                                                background: lmsHeroDark ? (mIdx === 1 ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)') : '#ffffff',
                                                                border: lmsHeroDark ? 'none' : '1px solid #e2e8f0',
                                                                fontSize: '0.78rem', color: lmsHeroDark ? '#f8fafc' : '#0f172a',
                                                            }}>
                                                                <span style={{ fontWeight: 600 }}>{mod.label}</span>
                                                                <span style={{
                                                                    fontSize: '0.68rem', fontWeight: 800,
                                                                    color: mIdx === 0 ? '#059669' : (mIdx === 1 ? (lmsHeroDark ? 'var(--accent-gold-bright)' : 'var(--accent-gold)') : '#64748b'),
                                                                }}>
                                                                    {mod.state}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                                                    {spotlightCourse?.slug && (settings?.razorpay_enabled === '1' || settings?.offline_payment_enabled !== '0') && Number(spotlightCourse?.effective_price ?? 0) > 0 ? (
                                                        <Link
                                                            href={`/checkout/course/${spotlightCourse.slug}`}
                                                            style={{
                                                                flex: 1, minWidth: '140px',
                                                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                                                padding: '0.72rem 1rem', borderRadius: '9px',
                                                                background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                                color: 'var(--btn-primary-text, #ffffff)',
                                                                fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none',
                                                            }}
                                                        >
                                                            Enroll &amp; Pay
                                                        </Link>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => isPublic && openEnrollModal(spotlightCourse)}
                                                            style={{
                                                                flex: 1, minWidth: '150px',
                                                                padding: '0.72rem 1rem', borderRadius: '9px', border: 'none',
                                                                background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                                color: 'var(--btn-primary-text, #ffffff)',
                                                                fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer',
                                                            }}
                                                        >
                                                            {d.preview_cta_text || 'Enroll / Get Syllabus'}
                                                        </button>
                                                    )}
                                                    {spotlightCourse?.slug && (settings?.razorpay_enabled === '1' || settings?.offline_payment_enabled !== '0') && Number(spotlightCourse?.effective_price ?? 0) > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => isPublic && openEnrollModal(spotlightCourse)}
                                                            style={{
                                                                padding: '0.72rem 0.9rem', borderRadius: '9px',
                                                                background: lmsHeroDark ? 'rgba(255,255,255,0.06)' : '#f8fafc',
                                                                border: lmsHeroDark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #cbd5e1',
                                                                color: lmsHeroDark ? '#ffffff' : '#0f172a', cursor: 'pointer',
                                                                fontSize: '0.78rem', fontWeight: 700,
                                                            }}
                                                        >
                                                            Syllabus
                                                        </button>
                                                    )}
                                                    <Link
                                                        href={spotlightCourse?.slug ? `/programs/${spotlightCourse.slug}` : '/programs'}
                                                        style={{
                                                            padding: '0.72rem 1rem', borderRadius: '9px',
                                                            border: lmsHeroDark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #cbd5e1',
                                                            background: lmsHeroDark ? 'transparent' : '#ffffff',
                                                            color: lmsHeroDark ? '#ffffff' : '#0f172a', textDecoration: 'none',
                                                            fontSize: '0.8rem', fontWeight: 700,
                                                        }}
                                                    >
                                                        View Curriculum
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'lms_student_journey': {
                            const d = block.data || {};
                            const defaultSteps = [
                                {
                                    step: '01',
                                    title: 'Pick Your Track & Enroll',
                                    badge: 'Onboarding',
                                    summary: 'Choose Full Stack Development, Data Science, or Specialized Cloud Engineering and get onboarded into your dedicated cohort.',
                                    highlights: 'Advisor track mapping, Pre-course setup checklist, Instant student portal access',
                                    cta_text: 'Request Track Guidance',
                                    cta_action: 'enroll_modal',
                                },
                                {
                                    step: '02',
                                    title: 'Interactive Lesson Player & Labs',
                                    badge: 'Guided Learning',
                                    summary: `Work through structured lessons inside the ${siteName} Student Player with progress bars, topic notes, and downloadable starter kits.`,
                                    highlights: 'Real lesson completion tracking, Downloadable project briefs, Reference code cheat sheets',
                                    cta_text: 'Explore Free Labs',
                                    cta_url: '/learning-resources',
                                },
                                {
                                    step: '03',
                                    title: 'Graded Assignments & Mentor Reviews',
                                    badge: 'Code Quality',
                                    summary: 'Submit GitHub pull requests and sprint deliverables directly in the portal and receive actionable feedback from senior engineers.',
                                    highlights: 'Rubric-based scoring, Live office hours, Architecture & security review',
                                    cta_text: 'Meet Senior Mentors',
                                    cta_url: '/learning-experience/mentors',
                                },
                                {
                                    step: '04',
                                    title: 'Portfolio Capstone & Verified Certificate',
                                    badge: 'Career Launch',
                                    summary: 'Complete 100% of required lessons to unlock your printable, verification-coded certificate alongside mock interviews & recruiter intros.',
                                    highlights: 'Unique credential verification code, ATS resume calibration, 180+ hiring partner network',
                                    cta_text: 'Open Student Portal',
                                    cta_url: '/login',
                                },
                            ];
                            const steps = Array.isArray(d.steps) && d.steps.length > 0 ? d.steps : defaultSteps;
                            const activeStepIdx = Math.min(activeJourneySteps[block.id] ?? 0, steps.length - 1);
                            const currentStep = steps[activeStepIdx] || steps[0];
                            const highlights = String(currentStep.highlights || '')
                                .split(',')
                                .map(s => s.trim())
                                .filter(Boolean);

                            return (
                                <div className="container">
                                    {(d.badge || d.title || d.subtitle) && (
                                        <div style={{ textAlign: styles.align || 'center', marginBottom: '2.5rem' }}>
                                            {d.badge && (
                                                <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '0.4rem' }}>
                                                    {d.badge}
                                                </span>
                                            )}
                                            {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.5rem' }}>{renderHTML(d.title)}</h2>}
                                            {d.subtitle && <p className="section-subtitle" style={{ color: secondaryColor, maxWidth: '680px', margin: (styles.align === 'left' ? '0' : '0 auto') }}>{renderHTML(d.subtitle)}</p>}
                                        </div>
                                    )}

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.75rem', alignItems: 'stretch' }}>
                                        {/* Left: Step Selector Cards */}
                                        <div style={{ display: 'grid', gap: '0.85rem' }}>
                                            {steps.map((st, si) => {
                                                const isActive = si === activeStepIdx;
                                                return (
                                                    <button
                                                        key={si}
                                                        type="button"
                                                        onClick={() => setActiveJourneySteps(prev => ({ ...prev, [block.id]: si }))}
                                                        style={{
                                                            textAlign: 'left',
                                                            padding: '1.1rem 1.25rem',
                                                            borderRadius: '14px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '1rem',
                                                            background: isActive ? 'var(--bg-card)' : 'transparent',
                                                            border: isActive ? '2px solid var(--accent-gold)' : `1px solid ${borderColor}`,
                                                            boxShadow: isActive ? '0 10px 26px rgba(15,23,42,0.07)' : 'none',
                                                            transition: 'all 0.2s',
                                                        }}
                                                    >
                                                        <div style={{
                                                            width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontWeight: 900, fontSize: '0.86rem',
                                                            background: isActive ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--accent-gold-subtle)',
                                                            color: isActive ? 'var(--btn-primary-text, #ffffff)' : 'var(--accent-gold)',
                                                        }}>
                                                            {st.step || `0${si + 1}`}
                                                        </div>
                                                        <div style={{ minWidth: 0, flex: 1 }}>
                                                            <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-gold)' }}>
                                                                {st.badge || `Phase ${si + 1}`}
                                                            </div>
                                                            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.12rem' }}>
                                                                {st.title}
                                                            </div>
                                                        </div>
                                                        <ChevronRight size={17} style={{ color: isActive ? 'var(--accent-gold)' : 'var(--text-secondary)', flexShrink: 0 }} />
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Right: Active LMS Step Details */}
                                        <div style={{
                                            background: 'var(--bg-card)',
                                            border: `1px solid ${borderColor}`,
                                            borderRadius: '18px',
                                            padding: '2rem',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            boxShadow: '0 14px 34px rgba(15,23,42,0.06)',
                                        }}>
                                            <div>
                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.28rem 0.78rem', borderRadius: '999px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.9rem' }}>
                                                    <span>Step {currentStep.step || `0${activeStepIdx + 1}`} · {currentStep.badge || 'LMS Workflow'}</span>
                                                </div>
                                                <h3 style={{ fontSize: '1.55rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.75rem', lineHeight: 1.25 }}>
                                                    {currentStep.title}
                                                </h3>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.97rem', lineHeight: 1.72, margin: '0 0 1.45rem' }}>
                                                    {currentStep.summary}
                                                </p>

                                                {highlights.length > 0 && (
                                                    <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '1.75rem', padding: '1rem 1.15rem', borderRadius: '12px', background: 'var(--bg-primary)', border: `1px solid ${borderColor}` }}>
                                                        {highlights.map((hl, hi) => (
                                                            <div key={hi} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                                                <CheckCircle2 size={16} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                                                                <span>{hl}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', paddingTop: '1rem', borderTop: `1px solid ${borderColor}` }}>
                                                {currentStep.cta_action === 'enroll_modal' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => isPublic && openEnrollModal()}
                                                        style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                                                            padding: '0.78rem 1.4rem', borderRadius: '9px', border: 'none',
                                                            background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                            color: 'var(--btn-primary-text, #ffffff)',
                                                            fontSize: '0.86rem', fontWeight: 800, cursor: 'pointer',
                                                        }}
                                                    >
                                                        <span>{currentStep.cta_text || 'Get Course Details'}</span>
                                                        <ArrowRight size={15} />
                                                    </button>
                                                ) : (
                                                    <Link
                                                        href={currentStep.cta_url || '/programs'}
                                                        style={{
                                                            display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                                                            padding: '0.78rem 1.4rem', borderRadius: '9px',
                                                            background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                            color: 'var(--btn-primary-text, #ffffff)',
                                                            textDecoration: 'none', fontSize: '0.86rem', fontWeight: 800,
                                                        }}
                                                    >
                                                        <span>{currentStep.cta_text || 'Explore Step'}</span>
                                                        <ArrowRight size={15} />
                                                    </Link>
                                                )}
                                                <Link
                                                    href="/programs"
                                                    style={{
                                                        display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                                        padding: '0.78rem 1.2rem', borderRadius: '9px',
                                                        border: `1px solid ${borderColor}`,
                                                        color: 'var(--text-primary)', textDecoration: 'none',
                                                        fontSize: '0.85rem', fontWeight: 700,
                                                    }}
                                                >
                                                    Browse Full Catalog
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        case 'lms_courses_grid': {
                            const d = block.data || {};
                            const limit = parseInt(d.limit || 4, 10);
                            const presetFilter = (d.category_filter || '').trim().toLowerCase();
                            const showFilters = d.show_filters !== false && !presetFilter;
                            const availableCategories = Array.from(new Set(liveCourses.map(c => c.category).filter(Boolean)));
                            const activeTab = courseFilters[block.id] || '';

                            const filtered = liveCourses
                                .filter(c => {
                                    if (presetFilter && !(c.category || '').toLowerCase().includes(presetFilter)) return false;
                                    if (activeTab && (c.category || '').toLowerCase() !== activeTab.toLowerCase()) return false;
                                    return true;
                                })
                                .slice(0, limit);

                            return (
                                <div className="container">
                                    {(d.badge || d.title || d.subtitle) && (
                                        <div style={{ textAlign: styles.align || 'center', marginBottom: showFilters ? '1.75rem' : '2.5rem' }}>
                                            {d.badge && (
                                                <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '0.4rem' }}>
                                                    {d.badge}
                                                </span>
                                            )}
                                            {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.5rem' }}>{renderHTML(d.title)}</h2>}
                                            {d.subtitle && <p className="section-subtitle" style={{ color: secondaryColor, maxWidth: '640px', margin: (styles.align === 'left' ? '0' : '0 auto') }}>{renderHTML(d.subtitle)}</p>}
                                        </div>
                                    )}

                                    {showFilters && availableCategories.length > 1 && (
                                        <div style={{ display: 'flex', justifyContent: styles.align === 'left' ? 'flex-start' : 'center', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '2.1rem' }}>
                                            <button
                                                type="button"
                                                onClick={() => setCourseFilters(prev => ({ ...prev, [block.id]: '' }))}
                                                style={{
                                                    padding: '0.45rem 1rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                                                    background: activeTab === '' ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                                    color: activeTab === '' ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                                    border: `1px solid ${borderColor}`,
                                                }}
                                            >
                                                All Programs ({liveCourses.length})
                                            </button>
                                            {availableCategories.map(cat => (
                                                <button
                                                    key={cat}
                                                    type="button"
                                                    onClick={() => setCourseFilters(prev => ({ ...prev, [block.id]: cat }))}
                                                    style={{
                                                        padding: '0.45rem 1rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                                                        background: activeTab === cat ? 'var(--btn-primary-bg, var(--accent-gold))' : 'var(--bg-card)',
                                                        color: activeTab === cat ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-primary)',
                                                        border: `1px solid ${borderColor}`,
                                                    }}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {filtered.length === 0 ? (
                                        <div style={{ padding: '2.5rem', textAlign: 'center', border: `1px dashed ${borderColor}`, borderRadius: '14px', color: secondaryColor }}>
                                            Published courses from Admin LMS appear here dynamically.
                                        </div>
                                    ) : (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.6rem' }}>
                                            {filtered.map(course => (
                                                <div key={course.id} style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '18px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 28px rgba(15,23,42,0.06)' }}>
                                                    <div style={{ height: '190px', position: 'relative', background: '#0f172a' }}>
                                                        {course.thumbnail ? (
                                                            <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }} />
                                                        ) : (
                                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold-bright)' }}>
                                                                <GraduationCap size={42} />
                                                            </div>
                                                        )}
                                                        <span style={{ position: 'absolute', top: '0.85rem', left: '0.85rem', padding: '0.28rem 0.72rem', borderRadius: '999px', background: 'rgba(15,23,42,0.9)', color: 'var(--accent-gold-bright)', border: '1px solid var(--accent-soft-border)', fontSize: '0.72rem', fontWeight: 700 }}>
                                                            {course.duration} • {course.level}
                                                        </span>
                                                    </div>
                                                    <div style={{ padding: '1.45rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
                                                            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                                                                {course.category}
                                                            </span>
                                                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                                <Award size={12} style={{ color: 'var(--accent-gold)' }} /> Certificate
                                                            </span>
                                                        </div>

                                                        <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.5rem', lineHeight: 1.3 }}>{course.title}</h3>

                                                        {(course.instructor?.name || course.instructor_name) && (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.6rem' }}>
                                                                <User size={13} style={{ color: 'var(--accent-gold)' }} />
                                                                <span>{course.instructor?.name || course.instructor_name}</span>
                                                                {course.instructor?.title && <span>• {course.instructor.title}</span>}
                                                            </div>
                                                        )}

                                                        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.62, marginBottom: '1.15rem', flex: 1 }}>{course.description}</p>

                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', paddingTop: '0.95rem', borderTop: `1px solid ${borderColor}` }}>
                                                                <div>
                                                                    <span style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                                        <BookOpen size={13} style={{ color: 'var(--accent-gold)' }} /> {course.total_lessons} Lessons
                                                                    </span>
                                                                    {Number(course.effective_price ?? 0) > 0 && (
                                                                        <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.15rem' }}>
                                                                            {(() => {
                                                                                const cur = settings?.payment_currency || 'INR';
                                                                                try {
                                                                                    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(Number(course.effective_price));
                                                                                } catch {
                                                                                    return `${cur} ${course.effective_price}`;
                                                                                }
                                                                            })()}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                                                    {(settings?.razorpay_enabled === '1' || settings?.offline_payment_enabled !== '0') && Number(course.effective_price ?? 0) > 0 ? (
                                                                        <Link
                                                                            href={`/checkout/course/${course.slug}`}
                                                                            style={{
                                                                                background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                                                color: 'var(--btn-primary-text, #ffffff)',
                                                                                border: 'none',
                                                                                borderRadius: '8px',
                                                                                padding: '0.44rem 0.85rem',
                                                                                fontSize: '0.78rem',
                                                                                fontWeight: 800,
                                                                                textDecoration: 'none',
                                                                            }}
                                                                        >
                                                                            Enroll &amp; Pay
                                                                        </Link>
                                                                    ) : (
                                                                        <button
                                                                            type="button"
                                                                            onClick={(e) => {
                                                                                if (!isPublic) return;
                                                                                e.stopPropagation();
                                                                                openEnrollModal(course);
                                                                            }}
                                                                            style={{
                                                                                background: 'var(--btn-primary-bg, var(--accent-gold))',
                                                                                color: 'var(--btn-primary-text, #ffffff)',
                                                                                border: 'none',
                                                                                borderRadius: '8px',
                                                                                padding: '0.44rem 0.85rem',
                                                                                fontSize: '0.78rem',
                                                                                fontWeight: 800,
                                                                                cursor: 'pointer',
                                                                            }}
                                                                        >
                                                                            Enroll / Info
                                                                        </button>
                                                                    )}
                                                                    {isPublic && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                router.post(`/cart/add/${course.id}`, { source: 'public_catalog' }, { preserveScroll: true });
                                                                            }}
                                                                            style={{
                                                                                background: 'transparent',
                                                                                color: 'var(--text-primary)',
                                                                                border: `1px solid ${borderColor}`,
                                                                                borderRadius: '8px',
                                                                                padding: '0.42rem 0.72rem',
                                                                                fontSize: '0.76rem',
                                                                                fontWeight: 700,
                                                                                cursor: 'pointer',
                                                                                display: 'inline-flex',
                                                                                alignItems: 'center',
                                                                                gap: '0.3rem',
                                                                            }}
                                                                        >
                                                                            <ShoppingCart size={12} /> Add to Cart
                                                                        </button>
                                                                    )}
                                                                    <Link href={(course.slug === 'full-stack-development' || course.slug === 'data-science') ? `/programs/${course.slug}` : '/programs'} style={{ color: 'var(--accent-gold)', fontWeight: 800, fontSize: '0.82rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                                                                        Syllabus <ArrowRight size={13} />
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                            ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                        }

                                    case 'lms_learning_tracks': {
                            const d = block.data || { };
                                    const tracks = d.tracks || [
                                    {name: 'Python', slug: 'python', tag: 'Automation, FastAPI & ML', lessons: '18 Labs' },
                                    {name: 'JavaScript', slug: 'javascript', tag: 'ES2024, Async & Node.js', lessons: '22 Labs' },
                                    {name: 'React', slug: 'react', tag: 'Components, Hooks & UI', lessons: '20 Labs' },
                                    {name: 'Java', slug: 'java', tag: 'OOP & Spring Boot 3', lessons: '16 Labs' },
                                    {name: 'SQL', slug: 'sql', tag: 'CTEs, Indexes & Tuning', lessons: '14 Labs' },
                                    {name: 'Data Science', slug: 'data-science', tag: 'Pandas, ML & MLOps', lessons: '24 Labs' },
                                    ];

                                    return (
                                    <div className="container">
                                        {(d.title || d.subtitle) && (
                                            <div style={{ textAlign: styles.align || 'center', marginBottom: '2.25rem' }}>
                                                {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.5rem' }}>{renderHTML(d.title)}</h2>}
                                                {d.subtitle && <p className="section-subtitle" style={{ color: secondaryColor, maxWidth: '640px', margin: (styles.align === 'left' ? '0' : '0 auto') }}>{renderHTML(d.subtitle)}</p>}
                                            </div>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '1rem' }}>
                                            {tracks.map((tr, ti) => (
                                                <Link key={ti} href={safeUrl(tr.url, `/learning-resources/${tr.slug || 'python'}`)} style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '14px', padding: '1.35rem', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: '0.45rem', transition: 'transform 0.2s' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <Code2 size={20} style={{ color: 'var(--accent-gold)' }} />
                                                        {tr.lessons && <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.55rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)' }}>{tr.lessons}</span>}
                                                    </div>
                                                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>{tr.name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{tr.tag}</div>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                    );
                        }

                                    case 'mentor_team_grid': {
                            const d = block.data || { };
                            const mappedDbInstructors = liveInstructors.map(inst => ({
                                        name: inst.name,
                                    role: inst.title,
                                    company: inst.company,
                                    specialties: inst.specialties,
                                    bio: inst.bio,
                                    avatar: inst.avatar_url,
                                    linkedin_url: inst.linkedin_url,
                                    github_url: inst.github_url,
                            }));
                            const mentors = (Array.isArray(d.mentors) && d.mentors.length > 0)
                                    ? d.mentors
                                : (mappedDbInstructors.length > 0 ? mappedDbInstructors : [
                                    {name: 'Rohan Kulkarni', role: 'Principal Full Stack Architect', company: 'Ex-Stripe • 11 Yrs Exp', specialties: 'React, Node.js, System Design', bio: 'Leads live architecture clinics and production code reviews for Full Stack cohorts.' },
                                    {name: 'Dr. Maya Lin', role: 'Lead Data Scientist & AI Mentor', company: 'Ex-Spotify ML • PhD CS', specialties: 'Python, Scikit-Learn, LLMs', bio: 'Mentors predictive modeling capstones, feature pipelines, and ML inference serving.' },
                                    {name: 'Daniel Okafor', role: 'Staff Backend & SQL Engineer', company: 'Ex-Shopify • Distributed Data', specialties: 'Java, SQL, PostgreSQL, Docker', bio: 'Coaches database modeling, indexing strategy, and high-throughput API engineering.' },
                                    {name: 'Sofia Alvarez', role: 'Director of Career Outcomes', company: '10+ Yrs Tech Recruiting', specialties: 'ATS Resumes, Mock Interviews', bio: 'Guides portfolio storytelling, recruiter referrals, and offer negotiations.' },
                                    ]);
                            const safeHttpUrl = (val) => (typeof val === 'string' && /^https?:\/\//i.test(val.trim())) ? val.trim() : null;
                                    return (
                                    <div className="container">
                                        {(d.title || d.subtitle) && (
                                            <div style={{ textAlign: styles.align || 'center', marginBottom: '2.5rem' }}>
                                                {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.5rem' }}>{renderHTML(d.title)}</h2>}
                                                {d.subtitle && <p className="section-subtitle" style={{ color: secondaryColor, maxWidth: '640px', margin: (styles.align === 'left' ? '0' : '0 auto') }}>{renderHTML(d.subtitle)}</p>}
                                            </div>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
                                            {mentors.map((m, mi) => {
                                                const initials = (m.name || 'M').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
                                                const lnUrl = safeHttpUrl(m.linkedin_url);
                                                const ghUrl = safeHttpUrl(m.github_url);
                                                return (
                                                    <div key={mi} style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '16px', padding: '1.6rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                                            {m.avatar ? (
                                                                <img src={m.avatar} alt={m.name} style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                                                            ) : (
                                                                <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--brand-gradient)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.05rem', flexShrink: 0 }}>{initials}</div>
                                                            )}
                                                            <div>
                                                                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{m.name}</div>
                                                                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-gold)' }}>{m.role}</div>
                                                            </div>
                                                        </div>
                                                        {m.company && <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', padding: '0.25rem 0.65rem', background: 'var(--accent-gold-subtle)', borderRadius: '6px', alignSelf: 'flex-start' }}>{m.company}</div>}
                                                        {m.bio && <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, flex: 1 }}>{m.bio}</p>}
                                                        {m.specialties && <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-primary)', paddingTop: '0.75rem', borderTop: `1px solid ${borderColor}` }}>Focus: <span style={{ color: 'var(--accent-gold)' }}>{m.specialties}</span></div>}
                                                        {(lnUrl || ghUrl) && (
                                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                                {lnUrl && <a href={lnUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'none' }}>LinkedIn ↗</a>}
                                                                {ghUrl && <a href={ghUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textDecoration: 'none' }}>GitHub ↗</a>}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    );
                        }

                                    case 'curriculum_modules': {
                            const d = block.data || { };
                                    const modules = d.modules || [
                                    {week: 'Weeks 1–4', title: 'Foundations & Clean Problem Solving', topics: 'Git workflows, CLI tooling, clean JavaScript/Python syntax, data structures', deliverable: 'CLI Automation Utility & Unit Test Suite' },
                                    {week: 'Weeks 5–10', title: 'Frontend Architecture with React & TypeScript', topics: 'Component patterns, hooks, form validation, accessibility, state machines', deliverable: 'Interactive Sprint & Analytics Dashboard' },
                                    {week: 'Weeks 11–18', title: 'Backend APIs, SQL & Security Engineering', topics: 'REST API design, PostgreSQL/SQL indexing, auth guards, OWASP defense', deliverable: 'Multi-Tenant SaaS Backend API' },
                                    {week: 'Weeks 19–24', title: 'Production Capstone, Cloud & Hiring Prep', topics: 'Docker deployment, CI/CD, mock system design interviews, Demo Day', deliverable: 'Deployed Team Capstone & Technical Defense' },
                                    ];
                                    return (
                                    <div className="container" style={{ maxWidth: '1020px' }}>
                                        {(d.title || d.subtitle) && (
                                            <div style={{ textAlign: styles.align || 'center', marginBottom: '2.25rem' }}>
                                                {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.5rem' }}>{renderHTML(d.title)}</h2>}
                                                {d.subtitle && <p className="section-subtitle" style={{ color: secondaryColor }}>{renderHTML(d.subtitle)}</p>}
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                            {modules.map((mod, mi) => (
                                                <div key={mi} style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '14px', padding: '1.4rem 1.65rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'center' }}>
                                                    <div>
                                                        <span style={{ display: 'inline-block', padding: '0.2rem 0.65rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', fontSize: '0.72rem', fontWeight: 800, marginBottom: '0.45rem' }}>{mod.week}</span>
                                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.35rem' }}>{mod.title}</h3>
                                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.55 }}>{mod.topics}</p>
                                                    </div>
                                                    {mod.deliverable && (
                                                        <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', background: 'var(--bg-primary)', border: `1px solid ${borderColor}` }}>
                                                            <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-gold)', marginBottom: '0.25rem' }}>Capstone Deliverable</div>
                                                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{mod.deliverable}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    );
                        }

                                    case 'scholarship_plans': {
                            const d = block.data || { };
                                    const tiers = d.tiers || [
                                    {name: 'Standard Tuition Plan', badge: 'Flexible Installments', price: '$3,900', period: 'or $650/mo for 6 months', highlighted: false, features: 'Full live curriculum + LMS portal, Weekly mentor code reviews, Portfolio & GitHub polish, Certificate of completion', cta_text: 'Apply Now', cta_url: '/contact' },
                                    {name: 'Merit & Career-Switcher Scholarship', badge: 'Up to 40% Tuition Support', price: '$2,340', period: 'after 40% scholarship grant', highlighted: true, features: 'Everything in Standard Plan, Priority 1-on-1 career coaching, Dedicated hiring partner referrals, Mock system design & DSA rounds', cta_text: 'Check Eligibility', cta_url: '/contact' },
                                    {name: 'Employer-Sponsored Seat', badge: 'Team Upskilling', price: 'Custom', period: 'company L&D invoice billing', highlighted: false, features: 'Progress reporting for managers, Custom team capstone tracks, Verified skill assessments, Multi-seat cohort discounts', cta_text: 'Request Team Quote', cta_url: '/contact' },
                                    ];
                                    return (
                                    <div className="container">
                                        {(d.title || d.subtitle) && (
                                            <div style={{ textAlign: styles.align || 'center', marginBottom: '2.5rem' }}>
                                                {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.5rem' }}>{renderHTML(d.title)}</h2>}
                                                {d.subtitle && <p className="section-subtitle" style={{ color: secondaryColor }}>{renderHTML(d.subtitle)}</p>}
                                            </div>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                                            {tiers.map((tier, ti) => (
                                                <div key={ti} style={{
                                                    background: tier.highlighted ? 'var(--hero-surface)' : 'var(--bg-card)',
                                                    color: tier.highlighted ? '#ffffff' : 'var(--text-primary)',
                                                    border: tier.highlighted ? '2px solid var(--accent-gold)' : `1px solid ${borderColor}`,
                                                    borderRadius: '18px', padding: '2rem', display: 'flex', flexDirection: 'column',
                                                }}>
                                                    {tier.badge && (
                                                        <span style={{ alignSelf: 'flex-start', padding: '0.25rem 0.7rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 800, background: 'var(--accent-gold-subtle)', color: tier.highlighted ? 'var(--accent-gold-bright)' : 'var(--accent-gold)', marginBottom: '0.85rem' }}>
                                                            {tier.badge}
                                                        </span>
                                                    )}
                                                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: tier.highlighted ? '#ffffff' : 'var(--text-primary)', margin: '0 0 0.5rem' }}>{tier.name}</h3>
                                                    <div style={{ fontSize: '2.25rem', fontWeight: 900, color: tier.highlighted ? 'var(--accent-gold-bright)' : 'var(--accent-gold)', lineHeight: 1.1 }}>{tier.price}</div>
                                                    <div style={{ fontSize: '0.8rem', color: tier.highlighted ? '#cbd5e1' : 'var(--text-secondary)', marginBottom: '1.35rem' }}>{tier.period}</div>
                                                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.55rem', flex: 1 }}>
                                                        {String(tier.features || '').split(',').map(f => f.trim()).filter(Boolean).map((feat, fi) => (
                                                            <li key={fi} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: tier.highlighted ? '#e2e8f0' : 'var(--text-secondary)' }}>
                                                                <CheckCircle2 size={14} style={{ color: '#10b981', flexShrink: 0 }} /> {feat}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                    <Link href={tier.cta_url || '/contact'} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.8rem 1.2rem', borderRadius: '9px', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #fff)', textDecoration: 'none', fontWeight: 700, fontSize: '0.86rem' }}>
                                                        {tier.cta_text || 'Apply Now'} <ArrowRight size={14} />
                                                    </Link>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    );
                        }

                                    case 'blog_posts_feed': {
                            const d = block.data || { };
                                    const limit = parseInt(d.limit || 3, 10);
                                    const catFilter = (d.category_filter || '').trim().toLowerCase();
                                    const postsToShow = livePosts
                                .filter(p => !catFilter || (p.category || '').toLowerCase().includes(catFilter))
                                    .slice(0, limit);
                                    return (
                                    <div className="container">
                                        {(d.title || d.subtitle) && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
                                                <div>
                                                    {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.3rem' }}>{renderHTML(d.title)}</h2>}
                                                    {d.subtitle && <p style={{ color: secondaryColor, margin: 0 }}>{renderHTML(d.subtitle)}</p>}
                                                </div>
                                                <Link href="/blog" style={{ color: 'var(--accent-gold)', fontWeight: 700, textDecoration: 'none', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    All Articles <ArrowRight size={14} />
                                                </Link>
                                            </div>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                                            {postsToShow.map(post => (
                                                <Link key={post.id} href={`/blog/${post.slug}`} style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '14px', overflow: 'hidden', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column' }}>
                                                    {post.cover_image && <img src={post.cover_image} alt={post.title} style={{ width: '100%', height: '165px', objectFit: 'cover' }} />}
                                                    <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--accent-gold)', fontWeight: 700, marginBottom: '0.45rem' }}>
                                                            <span>{post.category}</span>
                                                            <span style={{ color: 'var(--text-secondary)' }}>{post.read_time} min read</span>
                                                        </div>
                                                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.45rem', lineHeight: 1.35 }}>{post.title}</h3>
                                                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>{post.excerpt}</p>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                    );
                        }

                                    case 'program_spotlight': {
                            const d = block.data || { };
                                    const slugOverride = (d.course_slug || '').trim();
                                    const resolvedCourse = slugOverride
                                ? liveCourses.find(c => c.slug === slugOverride)
                                    : liveSelectedCourse;

                                    if (resolvedCourse) {
                                return (
                                    <div className="container">
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '2rem', alignItems: 'start' }}>
                                            <div style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '18px', padding: '2rem' }}>
                                                <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--accent-gold)' }}>
                                                    {d.badge || 'CURRICULUM SYLLABUS'}
                                                </span>
                                                <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.4rem 0 0.9rem' }}>
                                                    {d.title || resolvedCourse.title}
                                                </h2>
                                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: '1.5rem' }}>
                                                    {d.subtitle || resolvedCourse.description}
                                                </p>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                                    {(resolvedCourse.modules || []).map((mod, mIdx) => (
                                                        <div key={mIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.9rem 1.05rem', borderRadius: '12px', background: 'var(--bg-primary)', border: `1px solid ${borderColor}` }}>
                                                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #fff)', fontWeight: 800, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                                {String(mIdx + 1).padStart(2, '0')}
                                                            </div>
                                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.94rem' }}>{mod}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div style={{ background: 'var(--hero-surface)', color: '#f8fafc', borderRadius: '18px', padding: '2rem', border: '1px solid var(--accent-soft-border)' }}>
                                                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff', marginBottom: '1.15rem' }}>Program Snapshot</h3>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', marginBottom: '1.75rem', fontSize: '0.9rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#cbd5e1' }}>
                                                        <Clock size={16} style={{ color: 'var(--accent-gold-bright)' }} /> <span>Duration: <strong style={{ color: '#fff' }}>{resolvedCourse.duration}</strong></span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#cbd5e1' }}>
                                                        <Layers size={16} style={{ color: 'var(--accent-gold-bright)' }} /> <span>Units &amp; Labs: <strong style={{ color: '#fff' }}>{resolvedCourse.total_lessons} Interactive Lessons</strong></span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#cbd5e1' }}>
                                                        <User size={16} style={{ color: 'var(--accent-gold-bright)' }} />
                                                        <span>
                                                            Lead Faculty:{' '}
                                                            <strong style={{ color: '#fff' }}>{resolvedCourse.instructor?.name || resolvedCourse.instructor_name}</strong>
                                                            {resolvedCourse.instructor?.title ? ` · ${resolvedCourse.instructor.title}` : ''}
                                                        </span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#cbd5e1' }}>
                                                        <CheckCircle2 size={16} color="#10b981" /> <span>Includes Career Coaching &amp; Certificate</span>
                                                    </div>
                                                    {Number(resolvedCourse.effective_price ?? 0) > 0 && (
                                                        <div style={{ paddingTop: '0.45rem', borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                                            <span style={{ color: '#cbd5e1', fontSize: '0.82rem' }}>Cohort Fee</span>
                                                            <strong style={{ color: 'var(--accent-gold-bright)', fontSize: '1.2rem' }}>
                                                                {(() => {
                                                                    const cur = settings?.payment_currency || 'INR';
                                                                    try {
                                                                        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(Number(resolvedCourse.effective_price));
                                                                    } catch {
                                                                        return `${cur} ${resolvedCourse.effective_price}`;
                                                                    }
                                                                })()}
                                                            </strong>
                                                        </div>
                                                    )}
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                                                    {(settings?.razorpay_enabled === '1' || settings?.offline_payment_enabled !== '0') && Number(resolvedCourse.effective_price ?? 0) > 0 && (
                                                        <Link
                                                            href={`/checkout/course/${resolvedCourse.slug}`}
                                                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.85rem', borderRadius: '10px', textDecoration: 'none', background: 'var(--btn-primary-bg, var(--brand-gradient))', color: 'var(--btn-primary-text, #ffffff)', fontWeight: 800, fontSize: '0.92rem' }}
                                                        >
                                                            <GraduationCap size={16} /> Enroll &amp; Pay Now
                                                        </Link>
                                                    )}
                                                    {isPublic && (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                router.post(`/cart/add/${resolvedCourse.id}`, { source: 'program_page', go_to_cart: true });
                                                            }}
                                                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.82rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.22)', cursor: 'pointer', background: 'rgba(255,255,255,0.1)', color: '#ffffff', fontWeight: 700, fontSize: '0.88rem' }}
                                                        >
                                                            <ShoppingCart size={16} /> Add Course to Cart
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            if (!isPublic) return;
                                                            e.stopPropagation();
                                                            openEnrollModal(resolvedCourse);
                                                        }}
                                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.82rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.22)', cursor: 'pointer', background: ((settings?.razorpay_enabled === '1' || settings?.offline_payment_enabled !== '0') && Number(resolvedCourse.effective_price ?? 0) > 0) ? 'rgba(255,255,255,0.08)' : 'var(--btn-primary-bg, var(--brand-gradient))', color: ((settings?.razorpay_enabled === '1' || settings?.offline_payment_enabled !== '0') && Number(resolvedCourse.effective_price ?? 0) > 0) ? '#ffffff' : 'var(--btn-primary-text, #ffffff)', fontWeight: 700, fontSize: '0.88rem' }}
                                                    >
                                                        <GraduationCap size={16} /> Request Syllabus / Advisor Call
                                                    </button>
                                                    <Link href={auth?.user ? '/student/courses' : (d.secondary_cta_url || '/pricing-scholarships')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.78rem', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.18)', color: '#e2e8f0', fontWeight: 600, textDecoration: 'none', fontSize: '0.86rem' }}>
                                                        {auth?.user ? 'Open in Student Portal' : (d.secondary_cta_text || 'View Tuition & 40% Scholarships')}
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    );
                            }

                                    return (
                                    <div className="container">
                                        {(d.title || d.subtitle) && (
                                            <div style={{ textAlign: styles.align || 'center', marginBottom: '2.25rem' }}>
                                                {d.badge && <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '0.4rem' }}>{d.badge}</span>}
                                                {d.title && <h2 className="section-title" style={{ color: primaryColor, margin: '0 0 0.5rem' }}>{renderHTML(d.title)}</h2>}
                                                {d.subtitle && <p className="section-subtitle" style={{ color: secondaryColor }}>{renderHTML(d.subtitle)}</p>}
                                            </div>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))', gap: '1.75rem' }}>
                                            {liveCourses.map(course => (
                                                <div key={course.id} style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '18px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 30px rgba(15,23,42,0.05)' }}>
                                                    {course.thumbnail && <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />}
                                                    <div style={{ padding: '1.65rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>{course.duration} • {course.level}</div>
                                                        <h3 style={{ fontSize: '1.28rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.6rem' }}>{course.title}</h3>
                                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '1.15rem' }}>{course.description}</p>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.42rem', marginBottom: '1.35rem', flex: 1 }}>
                                                            {(course.modules || []).slice(0, 4).map((m, mi) => (
                                                                <div key={mi} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                                                                    <CheckCircle2 size={14} color="#10b981" /> {m}
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <div style={{ display: 'flex', gap: '0.7rem', paddingTop: '0.95rem', borderTop: `1px solid ${borderColor}` }}>
                                                            <Link href={course.slug ? `/programs/${course.slug}` : '/programs'} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.72rem 1rem', borderRadius: '9px', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #fff)', fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none' }}>
                                                                View Program <ArrowRight size={14} />
                                                            </Link>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    if (!isPublic) return;
                                                                    e.stopPropagation();
                                                                    openEnrollModal(course);
                                                                }}
                                                                style={{ padding: '0.72rem 1rem', borderRadius: '9px', border: `1px solid ${borderColor}`, background: 'transparent', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.84rem', cursor: 'pointer' }}
                                                            >
                                                                Enroll / Inquire
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    );
                        }

                                    case 'learning_resource_lab': {
                            const d = block.data || { };
                                    const topicDefaults = {
                                        python: {name: 'Python', summary: 'Clean Python syntax, comprehensions, FastAPI services, and Pandas pipelines.', code: `def cohort_pass_rate(scores: list[int]) -> float:\n    passed = [s for s in scores if s >= 75]\n    return round(len(passed) / len(scores) * 100, 1)\n\nprint(cohort_pass_rate([88, 94, 79, 97]))` },
                                    javascript: {name: 'JavaScript', summary: 'Modern ES2024 async/await, closures, array pipelines, and Node.js APIs.', code: `async function fetchCohortProjects(studentId) {\n  const res = await fetch(\`/api/students/\${studentId}/projects\`);\n  if (!res.ok) throw new Error('Failed to load projects');\n  return res.json();\n}` },
                                    react: {name: 'React', summary: 'Hooks, state composition, accessible components, and Inertia forms.', code: `export function ProgressBadge({percent}) {\n  const color = percent >= 80 ? '#10b981' : 'var(--accent-gold)';\n  return (\n    <span style={{ color, fontWeight: 700 }}>\n      {percent}% Completed\n    </span>\n  );\n}` },
                                    java: {name: 'Java', summary: 'Strong OOP, Streams API, concurrency, and Spring Boot controllers.', code: `@RestController\n@RequestMapping("/api/courses")\npublic class CourseController {\n    @GetMapping\n    public List<CourseDto> listPublished() {\n        return courseService.findAllPublished();\n    }\n}` },
                                        sql: {name: 'SQL', summary: 'CTEs, window functions, composite indexing, and analytical data marts.', code: `WITH ranked_submissions AS (\n  SELECT user_id, assignment_id, score,\n         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY score DESC) AS rn\n  FROM assignment_submissions\n)\nSELECT user_id, score FROM ranked_submissions WHERE rn = 1;` },
                                        'data-science': {name: 'Data Science', summary: 'Feature engineering, cross-validation, XGBoost, and MLOps serving.', code: `from sklearn.model_selection import cross_val_score\nfrom sklearn.ensemble import RandomForestClassifier\n\nmodel = RandomForestClassifier(n_estimators=200, random_state=42)\nscores = cross_val_score(model, X_train, y_train, cv=5, scoring="roc_auc")\nprint(f"Mean ROC-AUC: {scores.mean():.3f}")` },
                            };
                                        const slugKey = (d.topic_slug || liveSectionSlug || 'python').trim().toLowerCase();
                                        const meta = topicDefaults[slugKey] || topicDefaults.python;
                                        const topicFilter = (d.topic_filter || liveActiveTopic || (d.topic_slug ? meta.name : '')).trim();
                                        const visibleMaterials = topicFilter
                                ? liveMaterials.filter(m => String(m.topic || '').toLowerCase() === topicFilter.toLowerCase())
                                        : liveMaterials;

                                        return (
                                        <div className="container">
                                            <div className="cta-banner-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '2rem', background: styles.bg_image ? 'rgba(11, 17, 32, 0.58)' : 'var(--hero-surface)', color: '#f8fafc', borderRadius: '18px', padding: '2rem', border: '1px solid var(--accent-soft-border)', marginBottom: '2.75rem' }}>
                                                <div>
                                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-gold-bright)', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.7rem' }}>
                                                        <FileCode2 size={15} /> {d.badge || `${meta.name} Track Spotlight`}
                                                    </div>
                                                    <h2 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.8rem' }}>
                                                        {d.title || `Practical ${meta.name} Patterns`}
                                                    </h2>
                                                    <p style={{ color: '#cbd5e1', lineHeight: 1.75, marginBottom: '1.35rem' }}>
                                                        {d.summary || meta.summary}
                                                    </p>
                                                    <Link href={d.cta_url || '/login'} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.72rem 1.3rem', borderRadius: '9px', background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)', textDecoration: 'none', fontWeight: 700, fontSize: '0.85rem' }}>
                                                        {d.cta_text || 'Open Interactive Labs in Student Portal'} <ArrowRight size={14} />
                                                    </Link>
                                                </div>
                                                <pre style={{ margin: 0, padding: '1.25rem', borderRadius: '12px', background: '#090e1a', border: '1px solid var(--accent-soft-border)', color: 'var(--accent-gold-bright)', fontFamily: 'var(--font-mono, monospace)', fontSize: '0.82rem', lineHeight: 1.65, overflowX: 'auto' }}>
                                                    <code>{d.code_snippet || meta.code}</code>
                                                </pre>
                                            </div>

                                            {visibleMaterials.length > 0 && (
                                                <>
                                                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: primaryColor, marginBottom: '1.15rem' }}>
                                                        {d.materials_heading || (topicFilter ? `${topicFilter} Study Guides & Labs` : 'Curated Guides, Cheat Sheets & Labs')}
                                                    </h3>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.35rem' }}>
                                                        {visibleMaterials.map(mat => (
                                                            <div key={mat.id} style={{ background: 'var(--bg-card)', border: `1px solid ${borderColor}`, borderRadius: '14px', padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <span style={{ padding: '0.2rem 0.65rem', borderRadius: '20px', background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', fontSize: '0.72rem', fontWeight: 700 }}>
                                                                        {mat.topic} • {String(mat.type || 'guide').toUpperCase()}
                                                                    </span>
                                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                                        <Clock size={13} /> {mat.duration_minutes} min
                                                                    </span>
                                                                </div>
                                                                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{mat.title}</h4>
                                                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, flex: 1 }}>{mat.description}</p>
                                                                <Link href="/student/materials" style={{ color: 'var(--accent-gold)', fontWeight: 700, fontSize: '0.82rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem' }}>
                                                                    <BookOpen size={14} /> Track Progress in Portal →
                                                                </Link>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                        );
                        }

                                        default:
                                        return null;

                    }
                };

                                        const bgVideo = styles.bg_video;
                                        const isDirectVideo = bgVideo && (bgVideo.endsWith('.mp4') || bgVideo.endsWith('.webm') || bgVideo.includes('/uploads/'));

                                        return (
                                        <div
                                            key={block.id}
                                            id={advanced.css_id || undefined}
                                            className={combinedClass || undefined}
                                            style={wrapperStyle}
                                            onClick={!isPublic && onSelectWidget ? (e) => {
                                                e.stopPropagation();
                                                onSelectWidget(block);
                                            } : undefined}
                                        >
                                            {/* Dedicated Section Background Image Layer (isolated image opacity) */}
                                            {safeSectionBgImage && !bgVideo && (
                                                <div
                                                    aria-hidden="true"
                                                    style={{
                                                        position: 'absolute',
                                                        inset: 0,
                                                        backgroundImage: `url(${safeSectionBgImage})`,
                                                        backgroundSize: styles.bg_size || 'cover',
                                                        backgroundPosition: resolvedBgPosition,
                                                        backgroundRepeat: styles.bg_repeat || 'no-repeat',
                                                        backgroundAttachment: styles.bg_attachment || 'scroll',
                                                        opacity: resolvedBgImgOpacity,
                                                        zIndex: 0,
                                                        pointerEvents: 'none',
                                                    }}
                                                />
                                            )}
                                            {/* Dedicated Section Background Overlay Layer (color / gradient / overlay image / blend mode / opacity) */}
                                            {hasBgOverlayLayer && !bgVideo && (
                                                <div
                                                    aria-hidden="true"
                                                    style={{
                                                        position: 'absolute',
                                                        inset: 0,
                                                        backgroundColor: resolvedOverlayColor,
                                                        backgroundImage: resolvedOverlayBgImage,
                                                        backgroundSize: styles.bg_overlay_size || 'cover',
                                                        backgroundPosition: 'center',
                                                        backgroundRepeat: styles.bg_overlay_repeat || 'no-repeat',
                                                        mixBlendMode: styles.bg_overlay_blend || 'normal',
                                                        opacity: resolvedOverlayOpacity,
                                                        zIndex: 0,
                                                        pointerEvents: 'none',
                                                    }}
                                                />
                                            )}
                                            {/* Video Background Layer */}
                                            {bgVideo && (
                                                <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0, pointerEvents: 'none' }}>
                                                    {isDirectVideo ? (
                                                        <video
                                                            autoPlay
                                                            loop
                                                            muted
                                                            playsInline
                                                            src={bgVideo}
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        />
                                                    ) : (
                                                        <iframe
                                                            src={`${getEmbedUrl(bgVideo)}?autoplay=1&mute=1&loop=1&controls=0&showinfo=0`}
                                                            title="Background Video"
                                                            style={{ width: '100vw', height: '100vh', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) scale(1.4)', border: 'none', pointerEvents: 'none' }}
                                                        />
                                                    )}
                                                    <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)' }} />
                                                </div>
                                            )}
                                            <div style={{ position: 'relative', zIndex: 1 }}>
                                                {renderInner()}
                                            </div>
                                        </div>
                                        );

            })}

                                        {isPublic && (
                                            <CourseEnrollModal
                                                open={enrollModal.open}
                                                onClose={() => setEnrollModal(prev => ({ ...prev, open: false }))}
                                                courses={liveCourses}
                                                initialCourse={enrollModal.course}
                                                modalTitle={enrollModal.modalTitle}
                                                modalSubtitle={enrollModal.modalSubtitle}
                                                contactPhone={enrollModal.phone || settings?.contact_phone || '+1 (800) 555-0248'}
                                                contactEmail={brandEmail}
                                            />
                                        )}
                                    </>
                                    );
}
