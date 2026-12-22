import React, { useState, useEffect, useRef } from 'react';

import { Head, useForm, Link, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import GuestLayout from '@/Layouts/GuestLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import MediaPickerModal from '@/Components/MediaPickerModal';
import ThemeProvider from '@/Components/ThemeProvider';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { getContactEmail, getSiteName } from '@/lib/branding';

import {
    // UI / layout
    ArrowLeft, Save, Monitor, Tablet, Smartphone, Eye, Edit3,
    LayoutGrid, List, Settings2, Search, Plus, ChevronDown, ChevronRight,
    ArrowUp, ArrowDown, Trash2, GripVertical, Copy, CheckCircle2, Download, Upload, RefreshCw, Sparkles,
    RotateCcw, RotateCw, History, Clock,

    // Editor sub-tabs
    FileText, Palette, SlidersHorizontal,
    // Widget icons
    LayoutTemplate, AlignLeft, LayoutDashboard, Calendar, MessageSquare,
    Image, Zap, DollarSign, Quote, HelpCircle, Video,
    // New widget icons
    MousePointerClick, ImageIcon, Box, Minus, MoveVertical,
    Layers, Hash, Share2, PlaySquare, Menu,
    // Brand icon selection support
    Crown, Sliders, Award, Star, Heart, Globe, User,
    // New brand presentation & LMS icons
    Briefcase, Mail, Folder, Phone, MapPin, AtSign,
    GraduationCap, BookOpen, Code2, ShieldCheck
} from 'lucide-react';

const ICON_MAP = {
    Sparkles, Zap, Globe, Star, Crown, Award,
    Calendar, User, CheckCircle2,
    Share2, Heart, Sliders, Layers
};

// Widget icon map keyed by type
const WIDGET_ICONS = {
    hero: LayoutTemplate,
    rich_text: AlignLeft,
    features: LayoutDashboard,
    recent_events: Calendar,
    contact_info: MessageSquare,
    events_list: List,
    gallery: Image,
    cta_banner: Zap,
    pricing: DollarSign,
    testimonials: Quote,
    faqs: HelpCircle,
    video_embed: Video,
    // New widgets
    slider: PlaySquare,
    button: MousePointerClick,
    image: ImageIcon,
    icon_box: Box,
    divider: Minus,
    spacer: MoveVertical,
    tabs_widget: Layers,
    counter: Hash,
    social_links: Share2,
    section_container: LayoutGrid,
    event_schedule_timeline: Calendar,
    event_categories: LayoutGrid,
    brand_partners: Sparkles,
    venue_stage_showcase: Box,
    site_logo: Sparkles,
    navigation_menu: Menu,
    footer_copyright: Layers,
    brand_guidelines: Sparkles,
    brand_identity_showcase: Sparkles,
    brand_voice_showcase: MessageSquare,
    brand_mockups_grid: Image,
    brand_story_quadrants: LayoutDashboard,
    // New brand presentation widgets
    instagram_grid: LayoutGrid,
    presentation_slide: Monitor,
    project_proposal: Briefcase,
    email_signature: Mail,
    portfolio_selected_work: Folder,
    hero_split: LayoutDashboard,
    // LMS & CODE2WORK Academy widgets
    lms_hero_portal: Sparkles,
    lms_student_journey: Layers,
    lms_courses_grid: GraduationCap,
    lms_learning_tracks: Code2,
    mentor_team_grid: User,
    curriculum_modules: Layers,
    scholarship_plans: DollarSign,
    blog_posts_feed: BookOpen,
    program_spotlight: ShieldCheck,
    learning_resource_lab: Code2,
    course_enroll_button: GraduationCap,
};

// Widget catalog
const WIDGET_CATALOG = [
    // LMS & Academy
    { type: 'lms_hero_portal', label: 'LMS Hero & Portal Preview', category: 'LMS' },
    { type: 'lms_student_journey', label: 'LMS Student Journey (Interactive)', category: 'LMS' },
    { type: 'course_enroll_button', label: 'Course Enroll / Call Button', category: 'LMS' },
    { type: 'lms_courses_grid', label: 'LMS Courses Grid (Live)', category: 'LMS' },
    { type: 'program_spotlight', label: 'Program Syllabus Spotlight', category: 'LMS' },
    { type: 'learning_resource_lab', label: 'Interactive Code & Material Lab', category: 'LMS' },
    { type: 'lms_learning_tracks', label: 'Learning Resource Tracks', category: 'LMS' },
    { type: 'curriculum_modules', label: 'Curriculum Syllabus', category: 'LMS' },
    { type: 'mentor_team_grid', label: 'Mentors & Faculty Grid', category: 'LMS' },
    { type: 'scholarship_plans', label: 'Tuition & Scholarships', category: 'LMS' },
    { type: 'blog_posts_feed', label: 'Blog Articles Feed (Live)', category: 'LMS' },
    // Layout
    { type: 'section_container', label: 'Section Container', category: 'Layout' },
    { type: 'hero', label: 'Hero Banner', category: 'Layout' },

    { type: 'rich_text', label: 'Rich Text', category: 'Layout' },
    { type: 'features', label: 'Features Grid', category: 'Layout' },
    { type: 'cta_banner', label: 'CTA Banner', category: 'Layout' },
    // Academy & Cohort Specialized
    { type: 'event_schedule_timeline', label: 'Cohort Agenda Timeline', category: 'Academy' },
    { type: 'event_categories', label: 'Program Tracks Grid', category: 'Academy' },
    { type: 'brand_partners', label: 'Hiring Partners', category: 'Academy' },
    { type: 'venue_stage_showcase', label: 'Campus & Labs Showcase', category: 'Academy' },
    // Basic
    { type: 'slider', label: 'Slider', category: 'Basic' },
    { type: 'button', label: 'Button', category: 'Basic' },
    { type: 'image', label: 'Image', category: 'Basic' },
    { type: 'icon_box', label: 'Icon Box', category: 'Basic' },
    { type: 'divider', label: 'Divider', category: 'Basic' },
    { type: 'spacer', label: 'Spacer', category: 'Basic' },
    // Content
    { type: 'tabs_widget', label: 'Tabs', category: 'Content' },
    { type: 'counter', label: 'Counter', category: 'Content' },
    { type: 'faqs', label: 'FAQ Accordion', category: 'Content' },
    { type: 'brand_guidelines', label: 'Brand Guidelines Grid', category: 'Content' },
    { type: 'testimonials', label: 'Testimonials', category: 'Social' },
    { type: 'social_links', label: 'Social Links', category: 'Social' },
    // Media
    { type: 'gallery', label: 'Gallery', category: 'Media' },
    { type: 'video_embed', label: 'Video Embed', category: 'Media' },
    // Dynamic
    { type: 'recent_events', label: 'Events Feed', category: 'Dynamic' },
    { type: 'contact_info', label: 'Contact Info', category: 'Dynamic' },
    { type: 'events_list', label: 'Portfolio', category: 'Dynamic' },
    // Commerce
    { type: 'pricing', label: 'Pricing Plans', category: 'Commerce' },
    // Header & Footer
    { type: 'site_logo', label: 'Site Logo Branding', category: 'Header & Footer' },
    { type: 'navigation_menu', label: 'Navigation Menu', category: 'Header & Footer' },
    { type: 'footer_copyright', label: 'Footer Copyright Bar', category: 'Header & Footer' },
    { type: 'brand_identity_showcase', label: 'Brand Identity Grid', category: 'Brand Identity' },
    { type: 'brand_voice_showcase', label: 'Tone of Voice Guide', category: 'Brand Identity' },
    { type: 'brand_mockups_grid', label: 'Brand Mockups Showcase', category: 'Brand Identity' },
    { type: 'brand_story_quadrants', label: 'Brand Story Quadrants', category: 'Brand Identity' },
    // Presentation & Showcase Widgets
    { type: 'instagram_grid', label: 'Instagram Grid Style', category: 'Presentation' },
    { type: 'presentation_slide', label: 'Presentation Slide', category: 'Presentation' },
    { type: 'project_proposal', label: 'Project Proposal Layout', category: 'Presentation' },
    { type: 'email_signature', label: 'Email Signature Card', category: 'Presentation' },
    { type: 'portfolio_selected_work', label: 'Portfolio Selected Work', category: 'Presentation' },
    // Hero layouts
    { type: 'hero_split', label: 'Hero Split (Image + Content)', category: 'Layout' },
];

const getWidgetMeta = (type) => WIDGET_CATALOG.find(w => w.type === type) || { label: type, category: '' };
const getWidgetIcon = (type) => WIDGET_ICONS[type] || Box;

const MediaPickerContext = React.createContext(null);

const ACCENT = 'var(--accent-gold, #ff0000)';
const PANEL_BG = '#1a1a18';
const PANEL_BORDER = '#2e2e2a';
const TEXT_MUTED = '#888';

const inp = { className: 'form-control', style: { fontSize: '0.82rem', padding: '0.45rem 0.6rem' } };
const btnSmall = { fontSize: '0.68rem', padding: '0.2rem 0.5rem', border: `1px solid ${ACCENT}`, background: 'transparent', color: ACCENT, cursor: 'pointer', borderRadius: '3px' };
const btnDanger = { fontSize: '0.68rem', padding: '0.2rem 0.5rem', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.06)', color: '#f87171', cursor: 'pointer', borderRadius: '3px' };
const nestedCard = { background: '#1e1e1c', border: '1px solid #2e2e2a', borderRadius: '4px', padding: '0.85rem', marginBottom: '0.75rem' };

// Label field helper
const FL = ({ label, children }) => (
    <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, marginBottom: '0.4rem', fontWeight: 600 }}>{label}</label>
        {children}
    </div>
);

// WordPress / Elementor style Image Picker Input Component
const ImagePickerInput = ({ value, onChange, label = "Image", openMediaPicker: customOpenMediaPicker }) => {
    const contextOpenMediaPicker = React.useContext(MediaPickerContext);
    const openMediaPicker = customOpenMediaPicker || contextOpenMediaPicker;

    return (
        <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, marginBottom: '0.4rem', fontWeight: 600 }}>{label}</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {value ? (
                    <div style={{ position: 'relative', width: '42px', height: '42px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #333', flexShrink: 0, backgroundColor: '#000' }}>
                        <img src={value} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                ) : (
                    <div style={{ width: '42px', height: '42px', borderRadius: '4px', border: '1px dashed #444', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', flexShrink: 0, backgroundColor: '#141412' }}>
                        <ImageIcon size={16} />
                    </div>
                )}
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <button
                        type="button"
                        onClick={() => openMediaPicker && openMediaPicker(value, onChange)}
                        style={{
                            padding: '0.3rem 0.65rem',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            backgroundColor: 'var(--accent-gold-subtle)',
                            border: `1px solid ${ACCENT}`,
                            color: ACCENT,
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            width: 'fit-content'
                        }}
                    >
                        <ImageIcon size={12} />
                        {value ? 'Change Image' : 'Choose Image'}
                    </button>
                    <input
                        type="text"
                        value={value || ''}
                        onChange={e => onChange(e.target.value)}
                        placeholder="Or enter URL..."
                        style={{ ...inp.style, fontSize: '0.7rem', padding: '0.2rem 0.4rem', height: '24px' }}
                    />
                </div>
                {value && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        title="Remove Image"
                        style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', padding: '0.2rem' }}
                    >
                        <Trash2 size={12} />
                    </button>
                )}
            </div>
        </div>
    );
};

// Elementor Multi-Unit Input Header Layout (px, %, em, rem, vh, vw)
const UnitInput = ({ label, value, onChange, units = ['px', '%', 'em', 'rem'], defaultUnit = 'px' }) => {
    const parseValueUnit = (raw) => {
        if (raw === undefined || raw === null || raw === '') return { val: '', unit: defaultUnit };
        const str = String(raw).trim();
        const match = str.match(/^(-?\d*\.?\d+)\s*(px|%|em|rem|vh|vw)?$/);
        if (match) {
            return { val: match[1], unit: match[2] || defaultUnit };
        }
        return { val: str, unit: defaultUnit };
    };

    const { val, unit } = parseValueUnit(value);

    const handleValChange = (newVal) => {
        if (newVal === '') {
            onChange('');
        } else {
            onChange(`${newVal}${unit}`);
        }
    };

    const handleUnitChange = (newUnit) => {
        if (val === '') {
            onChange('');
        } else {
            onChange(`${val}${newUnit}`);
        }
    };

    return (
        <div style={{ marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: TEXT_MUTED, fontWeight: 600 }}>
                    {label}
                </span>
                <div style={{ display: 'flex', background: '#111110', border: '1px solid #333', borderRadius: '4px', padding: '1px' }}>
                    {units.map(u => (
                        <button
                            key={u}
                            type="button"
                            onClick={() => handleUnitChange(u)}
                            style={{
                                padding: '0.15rem 0.35rem',
                                fontSize: '0.58rem',
                                fontWeight: 700,
                                border: 'none',
                                borderRadius: '2px',
                                background: unit === u ? ACCENT : 'transparent',
                                color: unit === u ? '#111' : '#888',
                                cursor: 'pointer',
                                textTransform: 'lowercase',
                                lineHeight: 1
                            }}
                        >
                            {u}
                        </button>
                    ))}
                </div>
            </div>
            <input
                type="number"
                value={val}
                onChange={e => handleValChange(e.target.value)}
                placeholder="Auto"
                style={{ ...inp.style, width: '100%', boxSizing: 'border-box' }}
            />
        </div>
    );
};

const ColorInput = ({ label, value, defaultValue = '#121210', onChange }) => {
    const [color, setColor] = useState(value || defaultValue);

    useEffect(() => {
        setColor(value || defaultValue);
    }, [value]);

    const commitColor = (newColor) => {
        setColor(newColor);
        if (onChange && newColor !== value) {
            onChange(newColor);
        }
    };

    return (
        <div onClick={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}>
            {label && <div style={{ fontSize: '0.65rem', color: TEXT_MUTED, marginBottom: '0.25rem' }}>{label}</div>}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.25rem 0.5rem',
                    border: '1px solid #333',
                    borderRadius: '6px',
                    background: '#161614',
                    width: '100%',
                    boxSizing: 'border-box'
                }}
            >
                <div style={{ position: 'relative', width: '26px', height: '26px', borderRadius: '4px', overflow: 'hidden', flexShrink: 0, border: '1px solid rgba(255,255,255,0.2)' }}>
                    <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(color || '') ? color : (/^#[0-9a-fA-F]{6}$/.test(defaultValue) ? defaultValue : '#ff0000')}
                        onInput={e => {
                            e.stopPropagation();
                            setColor(e.target.value);
                            commitColor(e.target.value);
                        }}
                        onChange={e => {
                            e.stopPropagation();
                            commitColor(e.target.value);
                        }}
                        onBlur={e => {
                            e.stopPropagation();
                            commitColor(e.target.value);
                        }}
                        style={{ position: 'absolute', top: '-6px', left: '-6px', width: '38px', height: '38px', cursor: 'pointer', border: 'none', background: 'transparent' }}
                    />
                </div>
                <input
                    type="text"
                    value={color || ''}
                    onChange={e => {
                        e.stopPropagation();
                        setColor(e.target.value);
                        commitColor(e.target.value);
                    }}
                    onBlur={e => {
                        e.stopPropagation();
                        commitColor(e.target.value);
                    }}
                    placeholder={defaultValue}
                    style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: '0.75rem', fontFamily: 'monospace', outline: 'none', width: '100%' }}
                />
                {color && color !== defaultValue && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); commitColor(defaultValue); }}
                        title={`Reset to ${defaultValue}`}
                        style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#aaa', fontSize: '0.62rem', padding: '0.15rem 0.4rem', borderRadius: '3px', cursor: 'pointer', flexShrink: 0 }}
                    >
                        Theme
                    </button>
                )}
            </div>
        </div>
    );
};


export default function PageEdit({ page, headerPageId, footerPageId, courses = [] }) {
    const { headerBlocks, footerBlocks, settings } = usePage().props;
    const siteName = getSiteName(settings);
    const contactEmail = getContactEmail(settings);
    const isAuthTemplate = page.slug === 'auth-login' || page.slug === 'auth-register';
    const [hoveringHeader, setHoveringHeader] = useState(false);
    const [hoveringFooter, setHoveringFooter] = useState(false);
    const [sidebarTab, setSidebarTab] = useState(isAuthTemplate ? 'settings' : 'elements');
    const [widgetSearch, setWidgetSearch] = useState('');
    const [expandedBlockId, setExpandedBlockId] = useState(null);
    const [activeBlockSubTabs, setActiveBlockSubTabs] = useState({});
    const [viewportSize, setViewportSize] = useState('desktop');
    const blockRefs = useRef({});
    const [draggedIndex, setDraggedIndex] = useState(null);

    // Media Picker Modal State
    const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
    const [mediaPickerTarget, setMediaPickerTarget] = useState({ currentUrl: '', onSelect: null });

    const openMediaPicker = (currentUrl, onSelect) => {
        setMediaPickerTarget({ currentUrl: currentUrl || '', onSelect });
        setMediaPickerOpen(true);
    };

    const handleMediaSelect = (selectedUrl) => {
        if (typeof mediaPickerTarget.onSelect === 'function') {
            mediaPickerTarget.onSelect(selectedUrl);
        }
    };


    const mockFeaturedEvents = [
        { id: 1, title: 'Live Full Stack Architecture Workshop', slug: 'full-stack-workshop', description: 'Build a typed REST API and React dashboard live with senior engineers.', event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), location: `${siteName} Live Room`, image_path: null },
        { id: 2, title: 'Applied AI & Data Engineering Demo Day', slug: 'data-demo-day', description: 'Graduating cohorts showcase production ML models and analytics pipelines.', event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), location: 'Hybrid Campus & Stream', image_path: null },
    ];

    const { data, setData, put, processing, errors, isDirty } = useForm({
        title: page.title,
        slug: page.slug,
        meta_title: page.meta_title || '',
        meta_description: page.meta_description || '',
        meta_keywords: page.meta_keywords || '',
        hide_header: page.hide_header || false,
        hide_footer: page.hide_footer || false,
        layout_mode: page.layout_mode || 'default',
        theme_accent: page.theme_accent || '#ff0000',
        theme_text_color: page.theme_text_color || '#ffffff',
        wrapper_styles: page.wrapper_styles || {},
        blocks: page.blocks || [],
    });

    const isCorePage = ['home', 'about', 'events', 'contact', 'auth-login', 'auth-register'].includes(page.slug);
    const { requestNavigation, UnsavedChangesDialog } = useUnsavedChangesGuard({
        isDirty,
        message: 'You have unsaved changes in the Page Builder. Exiting now will discard your edits.',
    });
    const { askPrompt, showNotice, confirmModal } = useConfirmDialog();

    // Revision History & Realtime Undo/Redo State
    const [history, setHistory] = useState([JSON.parse(JSON.stringify(page.blocks || []))]);
    const [historyIndex, setHistoryIndex] = useState(0);
    const [revisions, setRevisions] = useState([
        {
            id: 1,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            action: 'Initial Page State',
            count: (page.blocks || []).length,
            blocks: JSON.parse(JSON.stringify(page.blocks || []))
        }
    ]);

    const recordBlocksChange = (newBlocks, actionDescription = null) => {
        const cloned = JSON.parse(JSON.stringify(newBlocks));
        setHistory(prev => {
            const sliced = prev.slice(0, historyIndex + 1);
            return [...sliced, cloned];
        });
        setHistoryIndex(prevIndex => prevIndex + 1);

        if (actionDescription) {
            setRevisions(prev => [
                {
                    id: Date.now(),
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    action: actionDescription,
                    count: cloned.length,
                    blocks: cloned
                },
                ...prev
            ]);
        }
    };

    const canUndo = historyIndex > 0;
    const canRedo = historyIndex < history.length - 1;

    const handleUndo = () => {
        if (historyIndex <= 0) return;
        const targetIndex = historyIndex - 1;
        setHistoryIndex(targetIndex);
        const targetBlocks = JSON.parse(JSON.stringify(history[targetIndex]));
        setData('blocks', targetBlocks);
        setSavedToast('Undo (Ctrl+Z)');
        setTimeout(() => setSavedToast(false), 2000);
    };

    const handleRedo = () => {
        if (historyIndex >= history.length - 1) return;
        const targetIndex = historyIndex + 1;
        setHistoryIndex(targetIndex);
        const targetBlocks = JSON.parse(JSON.stringify(history[targetIndex]));
        setData('blocks', targetBlocks);
        setSavedToast('Redo (Ctrl+Y)');
        setTimeout(() => setSavedToast(false), 2000);
    };

    const restoreRevision = (rev) => {
        const restoredBlocks = JSON.parse(JSON.stringify(rev.blocks));
        setData('blocks', restoredBlocks);
        recordBlocksChange(restoredBlocks, `Restored revision: ${rev.action}`);
        setSavedToast(`Restored: ${rev.action}`);
        setTimeout(() => setSavedToast(false), 2500);
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            const target = e.target;
            const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                if (e.shiftKey) {
                    e.preventDefault();
                    if (canRedo) handleRedo();
                } else if (!isInput || target.type === 'checkbox' || target.type === 'range') {
                    e.preventDefault();
                    if (canUndo) handleUndo();
                }
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                if (!isInput || target.type === 'checkbox' || target.type === 'range') {
                    e.preventDefault();
                    if (canRedo) handleRedo();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [historyIndex, history, canUndo, canRedo]);

    //  Drag & Drop 
    const handleDragStart = (e, index) => { setDraggedIndex(index); e.dataTransfer.effectAllowed = 'move'; };
    const handleDragOver = (e, index) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) return;
        const nb = [...data.blocks];
        const drag = nb[draggedIndex]; nb.splice(draggedIndex, 1); nb.splice(index, 0, drag);
        setDraggedIndex(index); setData('blocks', nb);
    };
    const handleDragEnd = () => setDraggedIndex(null);

    // Recursive Block Lookup
    const findBlockPathById = (targetId) => {
        if (targetId === null || targetId === undefined) return null;
        for (let idx = 0; idx < data.blocks.length; idx++) {
            const block = data.blocks[idx];
            if (block.id === targetId || idx === targetId || (typeof targetId === 'number' && idx === targetId)) {
                return {
                    type: 'top',
                    block,
                    idx,
                    canMoveUp: idx > 0,
                    canMoveDown: idx < data.blocks.length - 1
                };
            }
            if (block.type === 'section_container' && block.data) {
                const colsCount = parseInt(block.data.columns || 2);
                for (let c = 1; c <= colsCount; c++) {
                    const colKey = `col${c}_blocks`;
                    const childBlocks = block.data[colKey] || [];
                    for (let childIdx = 0; childIdx < childBlocks.length; childIdx++) {
                        const cb = childBlocks[childIdx];
                        if (cb.id === targetId) {
                            return {
                                type: 'nested',
                                block: cb,
                                parentIdx: idx,
                                colKey,
                                childIdx,
                                canMoveUp: childIdx > 0,
                                canMoveDown: childIdx < childBlocks.length - 1,
                                siblingsCount: childBlocks.length
                            };
                        }
                    }
                }
            }
        }
        return null;
    };

    //    Block data helpers   
    const handleBlockChange = (idx, field, value) => {
        const id = typeof idx === 'string' ? idx : data.blocks[idx]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            nb[found.idx] = {
                ...nb[found.idx],
                data: { ...nb[found.idx].data, [field]: value }
            };
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            children[found.childIdx] = {
                ...children[found.childIdx],
                data: { ...(children[found.childIdx].data || {}), [field]: value }
            };
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const handleStyleChange = (idx, field, value) => {
        handleBulkStyleChange(idx, { [field]: value });
    };

    const handleBulkStyleChange = (idx, stylePatch) => {
        const id = typeof idx === 'string' ? idx : data.blocks[idx]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            nb[found.idx] = {
                ...nb[found.idx],
                data: {
                    ...nb[found.idx].data,
                    styles: { ...(nb[found.idx].data.styles || {}), ...stylePatch }
                }
            };
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const childData = children[found.childIdx].data || {};
            children[found.childIdx] = {
                ...children[found.childIdx],
                data: {
                    ...childData,
                    styles: { ...(childData.styles || {}), ...stylePatch }
                }
            };
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const handleAdvancedChange = (idx, field, value) => {
        const id = typeof idx === 'string' ? idx : data.blocks[idx]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        const isHideKey = ['hide_desktop', 'hide_tablet', 'hide_mobile'].includes(field);
        const buildNextData = (currData) => {
            const nextStyles = { ...(currData?.styles || {}) };
            if (isHideKey && field in nextStyles) {
                delete nextStyles[field];
            }
            return {
                ...currData,
                styles: nextStyles,
                advanced: { ...(currData?.advanced || {}), [field]: value }
            };
        };
        if (found.type === 'top') {
            nb[found.idx] = {
                ...nb[found.idx],
                data: buildNextData(nb[found.idx].data)
            };
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            children[found.childIdx] = {
                ...children[found.childIdx],
                data: buildNextData(children[found.childIdx].data || {})
            };
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const getActiveSubTab = (id) => activeBlockSubTabs[id] || 'content';
    const setActiveSubTab = (id, tab) => setActiveBlockSubTabs(prev => ({ ...prev, [id]: tab }));

    //    Feature / gallery / pricing / testimonial / faq helpers   
    const listHelper = (key) => ({
        change: (bi, ii, field, val) => {
            const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
            const found = findBlockPathById(id);
            if (!found) return;
            const nb = [...data.blocks];
            if (found.type === 'top') {
                const target = nb[found.idx];
                const list = [...(target.data[key] || [])];
                list[ii] = { ...list[ii], [field]: val };
                target.data = { ...target.data, [key]: list };
            } else {
                const parent = nb[found.parentIdx];
                const children = [...(parent.data[found.colKey] || [])];
                const child = children[found.childIdx];
                const list = [...(child.data[key] || [])];
                list[ii] = { ...list[ii], [field]: val };
                child.data = { ...child.data, [key]: list };
                parent.data = { ...parent.data, [found.colKey]: children };
            }
            setData('blocks', nb);
        },
        add: (bi, item) => {
            const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
            const found = findBlockPathById(id);
            if (!found) return;
            const nb = [...data.blocks];
            if (found.type === 'top') {
                const target = nb[found.idx];
                target.data = { ...target.data, [key]: [...(target.data[key] || []), item] };
            } else {
                const parent = nb[found.parentIdx];
                const children = [...(parent.data[found.colKey] || [])];
                const child = children[found.childIdx];
                child.data = { ...child.data, [key]: [...(child.data[key] || []), item] };
                parent.data = { ...parent.data, [found.colKey]: children };
            }
            setData('blocks', nb);
        },
        remove: (bi, ii) => {
            const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
            const found = findBlockPathById(id);
            if (!found) return;
            const nb = [...data.blocks];
            if (found.type === 'top') {
                const target = nb[found.idx];
                target.data = { ...target.data, [key]: (target.data[key] || []).filter((_, i) => i !== ii) };
            } else {
                const parent = nb[found.parentIdx];
                const children = [...(parent.data[found.colKey] || [])];
                const child = children[found.childIdx];
                child.data = { ...child.data, [key]: (child.data[key] || []).filter((_, i) => i !== ii) };
                parent.data = { ...parent.data, [found.colKey]: children };
            }
            setData('blocks', nb);
        },
        duplicate: (bi, ii) => {
            const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
            const found = findBlockPathById(id);
            if (!found) return;
            const nb = [...data.blocks];
            if (found.type === 'top') {
                const target = nb[found.idx];
                const list = [...(target.data[key] || [])];
                if (list[ii]) {
                    const cloned = JSON.parse(JSON.stringify(list[ii]));
                    list.splice(ii + 1, 0, cloned);
                    target.data = { ...target.data, [key]: list };
                }
            } else {
                const parent = nb[found.parentIdx];
                const children = [...(parent.data[found.colKey] || [])];
                const child = children[found.childIdx];
                const list = [...(child.data[key] || [])];
                if (list[ii]) {
                    const cloned = JSON.parse(JSON.stringify(list[ii]));
                    list.splice(ii + 1, 0, cloned);
                    child.data = { ...child.data, [key]: list };
                    parent.data = { ...parent.data, [found.colKey]: children };
                }
            }
            setData('blocks', nb);
        },
    });
    const featureH = listHelper('features');
    const imageH = listHelper('images');
    const testimonialH = listHelper('testimonials');
    const faqH = listHelper('items');
    const partnerH = listHelper('partners');
    const venueH = listHelper('venues');
    const agendaH = listHelper('items');
    const categoryH = listHelper('categories');

    const handlePlanChange = (bi, pi, f, v) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const target = nb[found.idx];
            const plans = [...(target.data.plans || [])];
            plans[pi] = { ...plans[pi], [f]: v };
            target.data = { ...target.data, plans };
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const child = children[found.childIdx];
            const plans = [...(child.data.plans || [])];
            plans[pi] = { ...plans[pi], [f]: v };
            child.data = { ...child.data, plans };
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const handlePlanFeat = (bi, pi, fi, v) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const target = nb[found.idx];
            const plans = [...(target.data.plans || [])];
            const features = [...(plans[pi].features || [])];
            features[fi] = v;
            plans[pi] = { ...plans[pi], features };
            target.data = { ...target.data, plans };
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const child = children[found.childIdx];
            const plans = [...(child.data.plans || [])];
            const features = [...(plans[pi].features || [])];
            features[fi] = v;
            plans[pi] = { ...plans[pi], features };
            child.data = { ...child.data, plans };
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const handleAddPlan = (bi) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const target = nb[found.idx];
            target.data.plans = [...(target.data.plans || []), { tier: 'New Plan', price: '$0', highlighted: false, features: ['Feature'] }];
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const child = children[found.childIdx];
            child.data.plans = [...(child.data.plans || []), { tier: 'New Plan', price: '$0', highlighted: false, features: ['Feature'] }];
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const handleRemovePlan = (bi, pi) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const target = nb[found.idx];
            target.data.plans = (target.data.plans || []).filter((_, i) => i !== pi);
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const child = children[found.childIdx];
            child.data.plans = (child.data.plans || []).filter((_, i) => i !== pi);
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const handleAddPlanFeat = (bi, pi) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const target = nb[found.idx];
            target.data.plans[pi].features = [...(target.data.plans[pi].features || []), 'Feature'];
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const child = children[found.childIdx];
            child.data.plans[pi].features = [...(child.data.plans[pi].features || []), 'Feature'];
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const handleRmPlanFeat = (bi, pi, fi) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const target = nb[found.idx];
            target.data.plans[pi].features = target.data.plans[pi].features.filter((_, i) => i !== fi);
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const child = children[found.childIdx];
            child.data.plans[pi].features = child.data.plans[pi].features.filter((_, i) => i !== fi);
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
    };

    const getDefaultBlockData = (type) => {
        const base = { styles: { align: 'left', bg_color: 'transparent', text_color: 'inherit', padding_top: 72, padding_bottom: 72 }, advanced: { animation: 'none', css_id: '', css_class: '' } };
        const map = {
            section_container: {
                ...base,
                columns: 2,
                gap: '2rem',
                col1_blocks: [],
                col2_blocks: [],
                col3_blocks: [],
                col4_blocks: [],
            },

            hero: { ...base, styles: { ...base.styles, bg_color: '#ffffff', bg_image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&q=80', bg_image_opacity: 26, bg_overlay_color: '#ffffff', bg_overlay_opacity: 84, text_color: '#0f172a', padding_top: 100, padding_bottom: 100, align: 'center' }, title: 'Launch Your Engineering Career', subtitle: 'Master Full Stack Development & Data Science through live mentored projects.', cta_text: 'Explore Programs', cta_url: '/programs' },

            lms_hero_portal: {
                ...base,
                styles: { ...base.styles, bg_color: '#ffffff', bg_image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&q=80', bg_image_opacity: 24, bg_overlay_color: '#ffffff', bg_overlay_opacity: 84, text_color: '#0f172a', padding_top: 0, padding_bottom: 0 },
                badge: `${siteName.toUpperCase()} LMS • COHORT 2026`,
                title: 'Learn by Building Production Software in Live Mentored Cohorts',
                subtitle: 'Follow structured weekly modules inside our interactive LMS, master real codebases with senior mentors, and graduate with verified credentials.',
                bullets: [
                    'Interactive Lesson Player with real-time completion tracking',
                    'Downloadable coding labs, graded assignments & mentor code reviews',
                    'Verifiable completion certificates with customizable credentials',
                ],
                primary_cta_text: 'Explore LMS Programs',
                primary_cta_action: 'link',
                primary_cta_url: '/programs',
                secondary_cta_text: 'Student Portal Login',
                secondary_cta_url: '/login',
                preview_course_slug: '',
                preview_title: '',
                preview_cta_text: 'Enroll / Get Syllabus',
            },
            lms_student_journey: {
                ...base,
                badge: 'HOW THE LMS WORKS',
                title: 'From First Lesson to Hired Engineer Inside One LMS',
                subtitle: 'Every cohort combines interactive structured lessons, downloadable exercises, mentor-graded assignments, and verified completion certificates.',
                styles: { ...base.styles, align: 'center' },
                steps: [
                    { step: '01', badge: 'Onboarding', title: 'Pick Your Track & Enroll', summary: 'Choose Full Stack Development, Data Science, or Specialized Cloud Engineering and get onboarded into your dedicated cohort.', highlights: 'Advisor track mapping, Pre-course setup checklist, Instant student portal access', cta_text: 'Request Track Guidance', cta_action: 'enroll_modal' },
                    { step: '02', badge: 'Guided Learning', title: 'Interactive Lesson Player & Labs', summary: `Work through structured lessons inside the ${siteName} Student Player with progress bars, topic notes, and downloadable starter kits.`, highlights: 'Real lesson completion tracking, Downloadable project briefs, Reference code cheat sheets', cta_text: 'Explore Free Labs', cta_url: '/learning-resources' },
                    { step: '03', badge: 'Code Quality', title: 'Graded Assignments & Mentor Reviews', summary: 'Submit GitHub pull requests and sprint deliverables directly in the portal and receive actionable feedback from senior engineers.', highlights: 'Rubric-based scoring, Live office hours, Architecture & security review', cta_text: 'Meet Senior Mentors', cta_url: '/learning-experience/mentors' },
                    { step: '04', badge: 'Career Launch', title: 'Portfolio Capstone & Verified Certificate', summary: 'Complete 100% of required lessons to unlock your printable, verification-coded certificate alongside mock interviews & recruiter intros.', highlights: 'Unique credential verification code, ATS resume calibration, 180+ hiring partner network', cta_text: 'Open Student Portal', cta_url: '/login' },
                ],
            },
            lms_courses_grid: {
                ...base,
                badge: 'LIVE COHORT TRACKS',
                title: `Explore ${siteName} Programs`,
                subtitle: 'Published courses from the LMS catalog rendered dynamically with live lesson counts and syllabi.',
                limit: 4,
                category_filter: '',
                show_filters: true,
            },
            lms_learning_tracks: {
                ...base,
                title: 'Core Languages & Technical Foundations',
                subtitle: 'Click any track to explore curated guides, cheat sheets, and hands-on coding exercises.',
                tracks: [
                    { name: 'Python', slug: 'python', tag: 'Automation, FastAPI & ML', lessons: '18 Labs' },
                    { name: 'JavaScript', slug: 'javascript', tag: 'ES2024, Async & Node.js', lessons: '22 Labs' },
                    { name: 'React', slug: 'react', tag: 'Components, Hooks & UI', lessons: '20 Labs' },
                    { name: 'Java', slug: 'java', tag: 'OOP & Spring Boot 3', lessons: '16 Labs' },
                    { name: 'SQL', slug: 'sql', tag: 'CTEs, Indexes & Tuning', lessons: '14 Labs' },
                    { name: 'Data Science', slug: 'data-science', tag: 'Pandas, ML & MLOps', lessons: '24 Labs' },
                ],
            },
            mentor_team_grid: {
                ...base,
                title: 'Learn From Senior Industry Mentors',
                subtitle: 'Every week includes live code reviews, architecture clinics, and 1-on-1 career coaching.',
                mentors: [
                    { name: 'Rohan Kulkarni', role: 'Principal Full Stack Architect', company: 'Ex-Stripe • 11 Yrs Exp', specialties: 'React, Node.js, System Design', bio: 'Leads live architecture clinics and production code reviews for Full Stack cohorts.' },
                    { name: 'Dr. Maya Lin', role: 'Lead Data Scientist & AI Mentor', company: 'Ex-Spotify ML • PhD CS', specialties: 'Python, Scikit-Learn, LLMs', bio: 'Mentors predictive modeling capstones, feature pipelines, and ML inference serving.' },
                    { name: 'Daniel Okafor', role: 'Staff Backend & SQL Engineer', company: 'Ex-Shopify • Distributed Data', specialties: 'Java, SQL, PostgreSQL, Docker', bio: 'Coaches database modeling, indexing strategy, and high-throughput API engineering.' },
                    { name: 'Sofia Alvarez', role: 'Director of Career Outcomes', company: '10+ Yrs Tech Recruiting', specialties: 'ATS Resumes, Mock Interviews', bio: 'Guides portfolio storytelling, recruiter referrals, and offer negotiations.' },
                ],
            },
            curriculum_modules: {
                ...base,
                title: 'Structured Cohort Syllabus',
                subtitle: 'From foundational problem-solving to deployed production capstones.',
                modules: [
                    { week: 'Weeks 1–4', title: 'Foundations & Clean Problem Solving', topics: 'Git workflows, CLI tooling, clean JavaScript/Python syntax, data structures', deliverable: 'CLI Automation Utility & Unit Test Suite' },
                    { week: 'Weeks 5–10', title: 'Frontend Architecture with React & TypeScript', topics: 'Component patterns, hooks, form validation, accessibility, state machines', deliverable: 'Interactive Sprint & Analytics Dashboard' },
                    { week: 'Weeks 11–18', title: 'Backend APIs, SQL & Security Engineering', topics: 'REST API design, PostgreSQL/SQL indexing, auth guards, OWASP defense', deliverable: 'Multi-Tenant SaaS Backend API' },
                    { week: 'Weeks 19–24', title: 'Production Capstone, Cloud & Hiring Prep', topics: 'Docker deployment, CI/CD, mock system design interviews, Demo Day', deliverable: 'Deployed Team Capstone & Technical Defense' },
                ],
            },
            scholarship_plans: {
                ...base,
                title: 'Transparent Tuition & Scholarship Options',
                subtitle: 'Flexible payment schedules and merit scholarships up to 40% tuition coverage.',
                tiers: [
                    { name: 'Standard Tuition Plan', badge: 'Flexible Installments', price: '$3,900', period: 'or $650/mo for 6 months', highlighted: false, features: 'Full live curriculum + LMS portal, Weekly mentor code reviews, Portfolio & GitHub polish, Certificate of completion', cta_text: 'Apply Now', cta_url: '/contact' },
                    { name: 'Merit & Career-Switcher Scholarship', badge: 'Up to 40% Tuition Support', price: '$2,340', period: 'after 40% scholarship grant', highlighted: true, features: 'Everything in Standard Plan, Priority 1-on-1 career coaching, Dedicated hiring partner referrals, Mock system design & DSA rounds', cta_text: 'Check Eligibility', cta_url: '/contact' },
                    { name: 'Employer-Sponsored Seat', badge: 'Team Upskilling', price: 'Custom', period: 'company L&D invoice billing', highlighted: false, features: 'Progress reporting for managers, Custom team capstone tracks, Verified skill assessments, Multi-seat cohort discounts', cta_text: 'Request Team Quote', cta_url: '/contact' },
                ],
            },
            blog_posts_feed: {
                ...base,
                title: `Latest From the ${siteName} Journal`,
                subtitle: 'Technical articles, system design breakdowns, and career prep guides.',
                limit: 3,
                category_filter: '',
            },
            program_spotlight: {
                ...base,
                badge: 'CURRICULUM SYLLABUS',
                title: '',
                subtitle: '',
                course_slug: '',
                cta_text: 'Apply & Create Student Account',
                cta_url: '/register',
                secondary_cta_text: 'View Tuition & 40% Scholarships',
                secondary_cta_url: '/pricing-scholarships',
            },
            learning_resource_lab: {
                ...base,
                badge: 'RESOURCE SPOTLIGHT',
                title: '',
                subtitle: '',
                topic_slug: 'python',
                topic_filter: '',
                code_snippet: '',
                cta_text: 'Open Interactive Labs in Student Portal',
                cta_url: '/login',
                materials_heading: 'Curated Guides, Cheat Sheets & Labs',
            },

            rich_text: { ...base, title: 'Engineering Excellence', text: `Edit this section from the ${siteName} Page Builder. Colors inherit your Admin Theme automatically.` },
            features: { ...base, title: `Why Choose ${siteName}`, subtitle: 'Structured cohort training engineered around real software delivery.', features: [{ title: 'Live Mentor Code Reviews', desc: 'Actionable pull-request feedback from staff engineers.' }, { title: 'Production Capstones', desc: 'Ship deployed applications rather than isolated exercises.' }, { title: 'Dedicated Career Prep', desc: 'ATS resumes, mock interviews, and direct hiring partner intros.' }] },
            recent_events: { ...base, title: 'Upcoming Workshops & Demo Days', limit: 3 },
            contact_info: { ...base, title: 'Speak With Admissions', subtitle: 'Schedule a 1:1 curriculum walkthrough or cohort info session.', phone: '+1 (415) 555-0192', email: contactEmail, address: '450 Mission Street, Suite 400, San Francisco, CA', working_hours: 'Mon-Fri: 9am - 6pm PT' },
            events_list: { ...base, title: 'All Workshops & Live Sessions', subtitle: 'Filter upcoming free coding clinics, walkthroughs, and cohort Demo Days.' },
            gallery: { ...base, title: 'Cohort Demo Day Showcase', layout: 'grid', images: [{ url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80', caption: 'Full Stack Sprint Review' }] },
            cta_banner: { ...base, title: `Launch Your Engineering Career With ${siteName}`, text: 'Apply for the next hybrid cohort or request a personalized syllabus walkthrough.', cta_text: 'Apply & Request Syllabus', cta_url: '/contact' },
            pricing: { ...base, title: 'Cohort Tuition Plans', plans: [{ tier: 'Standard Tuition', price: '$3,900', highlighted: false, features: ['Full live curriculum & LMS access', 'Weekly mentor code reviews', 'Verified completion certificate'] }] },
            testimonials: { ...base, title: 'Graduate Outcomes & Reviews', testimonials: [{ quote: 'The weekly mentor PR reviews and production capstone gave me real talking points that cleared every technical interview.', author: 'Aarav Mehta', position: 'Software Engineer @ FinPulse' }] },
            faqs: { ...base, title: 'Frequently Asked Questions', items: [{ question: 'What prerequisites are needed before joining?', answer: 'Foundational programming comfort helps, and accepted learners receive an interactive onboarding prep module before Week 1.' }] },
            video_embed: { ...base, title: `Inside the ${siteName} Student Portal`, desc: 'See how interactive lessons, assignments, and mentor feedback work inside your learning dashboard.', embed_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
            // New widgets
            button: { ...base, styles: { ...base.styles, padding_top: 32, padding_bottom: 32 }, label: 'Enroll / Request Course Details', action_type: 'enroll_modal', url: '/contact', course_id: '', course_slug: '', phone: '', modal_title: '', modal_subtitle: '', icon: 'GraduationCap', size: 'medium', variant: 'primary', align: 'center' },
            course_enroll_button: { ...base, styles: { ...base.styles, padding_top: 28, padding_bottom: 28 }, label: 'Enroll / Request Call & Course Details', action_type: 'enroll_modal', url: '/contact', course_id: '', course_slug: '', phone: '', modal_title: 'Enroll & Request Course Details', modal_subtitle: 'Submit your contact details to receive course syllabus info and schedule advisor enrollment.', icon: 'GraduationCap', size: 'large', variant: 'primary', align: 'center' },
            image: { ...base, styles: { ...base.styles, padding_top: 40, padding_bottom: 40 }, url: '', alt: '', caption: '', border_radius: '8', link_url: '' },
            icon_box: { ...base, styles: { ...base.styles, padding_top: 60, padding_bottom: 60 }, icon: 'Star', title: 'Feature Title', text: 'Describe this feature or benefit here.', align: 'center' },
            divider: { ...base, styles: { ...base.styles, padding_top: 20, padding_bottom: 20 }, style: 'solid', color: '#2a2a28', width: '100', thickness: '1' },
            spacer: { styles: { ...base.styles, padding_top: 0, padding_bottom: 0 }, advanced: { ...base.advanced }, height: '60' },
            tabs_widget: { ...base, styles: { ...base.styles, padding_top: 60, padding_bottom: 60 }, tabs: [{ label: 'Tab One', content: 'Content for tab one goes here.' }, { label: 'Tab Two', content: 'Content for tab two goes here.' }] },
            counter: { ...base, styles: { ...base.styles, padding_top: 60, padding_bottom: 60 }, title: 'Achievement', end_number: '500', suffix: '+', duration: '2', description: 'Projects Completed' },
            social_links: { ...base, styles: { ...base.styles, padding_top: 40, padding_bottom: 40 }, links: [{ platform: 'Facebook', url: 'https://facebook.com' }, { platform: 'Instagram', url: 'https://instagram.com' }, { platform: 'LinkedIn', url: 'https://linkedin.com' }] },
            slider: {
                ...base, styles: { ...base.styles, padding_top: 0, padding_bottom: 0, bg_color: '#000' }, autoplay: 5, show_arrows: true, show_dots: true, slides: [
                    { title: `Welcome to ${siteName}`, subtitle: 'Engineer Real Software. Launch Your Tech Career.', text: '', bg_image: '', text_color: '#ffffff', overlay_color: 'rgba(11,17,32,0.6)', cta_text: 'Explore Programs', cta_url: '/programs' },
                    { title: 'Live Mentored Projects', subtitle: 'Build production Full Stack & Data Science applications with senior engineers', text: '', bg_image: '', text_color: '#ffffff', overlay_color: 'rgba(11,17,32,0.5)', cta_text: 'Talk to Admissions', cta_url: '/contact' },
                ]
            },
            event_schedule_timeline: {
                ...base, styles: { ...base.styles, bg_color: '#fcfbfa', text_color: '#1a1a18', padding_top: 80, padding_bottom: 80 },
                title: 'Weekly Cohort Learning Cadence', subtitle: 'How students progress through live classes, portal labs, and code reviews each week.',
                items: [
                    { time: 'Monday', title: 'Live Architecture & Concept Workshop', speaker: 'Rohan Kulkarni', location: 'Interactive Cohort Room', tag: 'Live Class' },
                    { time: 'Wednesday', title: 'Guided LMS Portal Lab & Pair Programming', speaker: 'Teaching Mentors', location: 'Student Portal Workspace', tag: 'Hands-On' },
                    { time: 'Friday', title: 'Graded Assignment & PR Code Review', speaker: 'Industry Mentors', location: 'GitHub + LMS Portal', tag: 'Review' },
                    { time: 'Saturday', title: 'Capstone Demo & Career Coaching Clinic', speaker: 'Sofia Alvarez', location: 'Demo Stage', tag: 'Career Prep' },
                ]
            },
            event_categories: {
                ...base, styles: { ...base.styles, bg_color: '#ffffff', text_color: '#1a1a18', padding_top: 80, padding_bottom: 80 },
                title: 'Explore Workshop Tracks', subtitle: 'Hands-on live clinics across Full Stack engineering, Data Science, and System Design.',
                card_title_color: '#ffffff',
                card_badge_color: '#ff0000',
                card_badge_text_color: '#ffffff',
                categories: [
                    { name: 'Full Stack Clinics', count: '14 Workshops', image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80', link: '/events' },
                    { name: 'Data Science & ML Labs', count: '18 Workshops', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80', link: '/events' },
                    { name: 'System Design Rounds', count: '12 Sessions', image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&q=80', link: '/events' },
                    { name: 'Capstone Demo Days', count: '8 Showcases', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&q=80', link: '/events' },
                ]
            },
            brand_partners: {
                ...base, styles: { ...base.styles, bg_color: '#fcfbfa', text_color: '#1a1a18', padding_top: 80, padding_bottom: 80 },
                title: 'Trusted by Hiring Partners', subtitle: `Engineering teams where ${siteName} graduates ship production code.`,
                partners: [
                    { name: 'FinPulse Systems', logo: 'FINPULSE', category: 'Fintech Hiring Partner' },
                    { name: 'DataForge AI', logo: 'DATAFORGE', category: 'Applied ML Partner' },
                    { name: 'NovaCommerce', logo: 'NOVACOMMERCE', category: 'Full Stack Hiring Partner' },
                    { name: 'CloudScale Dev', logo: 'CLOUDSCALE', category: 'Cloud Infrastructure Partner' },
                ]
            },
            venue_stage_showcase: {
                ...base, styles: { ...base.styles, bg_color: '#ffffff', text_color: '#1a1a18', padding_top: 80, padding_bottom: 80 },
                title: 'Hybrid Campus & Engineering Labs', subtitle: 'Dedicated collaborative workspaces and distributed cloud labs built for hands-on cohort sprints.',
                venues: [
                    { name: 'San Francisco Hybrid Campus', location: '450 Mission St, SF', capacity: '24 Cohort Seats', spec: 'Live Pairing & Demo Stage', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80' },
                    { name: 'Distributed Code Lab', location: 'Global Virtual Room', capacity: '100+ Concurrent Labs', spec: 'Low-Latency Mentorship', image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80' },
                    { name: 'Executive Hiring Lounge', location: 'Demo Day Partner Hub', capacity: '180+ Hiring Teams', spec: 'Live Capstone Pitches', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80' },
                ]
            },
            brand_guidelines: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                title: 'Brand Guidelines',
                subtitle: 'Visuals That Elevate • Version 1.0',
                items: [
                    { number: '01', title: 'INTRODUCTION', text: `This brand guideline ensures ${siteName} is presented consistently and confidently across every curriculum, student portal, and employer touchpoint.`, image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80', is_arch: true },
                    { number: '02', title: 'LOGO USAGE', text: `Our logo represents ${siteName} across web, documentation, and student certificates. Keep clear contrast and consistent spacing in all applications.`, image: '', is_logo_demo: true },
                    { number: '03', title: 'CLEAR SPACE', text: 'To ensure legibility and impact, always keep a minimum clear space around the logo. This space should be kept clear of any text, graphics or other elements.', image: '', is_clear_space: true },
                    { number: '04', title: 'COLOR PALETTE', text: 'Our colors reflect our identity. Use them consistently to create a strong, recognizable brand. ECLIPSE SHADOW (#161107), CEDARWOOD EMBRACE (#3B3520), MOONLIT MOSS (#656E5A), GOLDEN HEARTH (#B16143), SANDSTONE GLOW (#C5BDA8), and SOFT CHAMPAGNE GOLD (#D6C29A).', is_palette: true },
                    { number: '05', title: 'TYPOGRAPHY', text: 'Our typography balances elegance and clarity. Heading Font: Cormorant Garamond (timeless serif with high contrast). Body Font: Montserrat (clean, modern and versatile).', is_typography: true },
                    { number: '06', title: 'BRAND IMAGERY', text: 'Our imagery style is cinematic, minimal and timeless. Use images with warm tones, soft contrast and natural lighting. Avoid overly bright, saturated or low-quality images.', image: 'https://images.unsplash.com/photo-1542204172-e7052809a86e?w=600&q=80', is_imagery: true },
                ]
            },
            brand_identity_showcase: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                left_logo: '',
                left_title: 'BRAND STYLE / IDENTITY',
                left_keywords: 'Modern.\nLuxury.\nMinimal.\nTimeless.',
                left_desc: `${siteName} is an outcome-driven engineering academy combining live mentorship, hybrid learning, and production projects to turn learners into job-ready engineers.`,
                feeling_title: 'THE FEELING',
                feeling_tags: 'CINEMATIC • SOPHISTICATED • CONFIDENT • REFINED • TIMELESS',
                feeling_desc: 'We create with intention. Every frame, every detail and every story is crafted to inspire, connect and leave a lasting impact.',
                pillars: [
                    { icon: 'Sparkles', title: 'MODERN', desc: 'Clean, current and forward-thinking with a timeless appeal.' },
                    { icon: 'Crown', title: 'LUXURY', desc: 'High-end, refined and elegant in every detail and execution.' },
                    { icon: 'Sliders', title: 'MINIMAL', desc: 'Purposeful design with clarity, balance and negative space.' },
                    { icon: 'Award', title: 'CLASSIC', desc: 'Timeless principles and typography that never go out of style.' },
                    { icon: 'Star', title: 'BOLD', desc: 'Confident, impactful and unafraid to stand out with intent.' },
                    { icon: 'Heart', title: 'AUTHENTIC', desc: 'Real stories, meaningful connections and genuine impact.' },
                ],
                direction_title: 'VISUAL DIRECTION',
                direction_desc: 'A balance of light and shadow, warm neutrals, earthy tones and cinematic composition. Our visuals are editorial, refined and emotionally engaging.',
                direction_images: [
                    'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=600&q=80',
                    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80',
                    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80',
                    'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&q=80',
                    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&q=80'
                ],
                bottom_quote: '"WE DON\'T JUST TEACH SYNTAX — WE TRAIN ENGINEERS WHO SHIP PRODUCTION SOFTWARE."',
                services_title: 'CURRICULUM IN ACTION',
                services_image: '',
                services_list: [
                    'Full Stack Web Architecture',
                    'Data Science & ML Systems',
                    '1-on-1 Mentor Code Reviews',
                    'Graded Portal Assignments',
                    'ATS Resume Engineering',
                    'Mock Technical Interviews',
                    'Capstone Demo Days',
                    'Verified Certificates'
                ]
            },
            brand_voice_showcase: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                title: 'TONE OF VOICE',
                subtitle: `How ${siteName} Speaks & Connects`,
                desc: 'Our tone of voice is an extension of our brand. It reflects who we are, what we stand for and how we build meaningful connections with our audience.',
                nutshell_title: 'OUR TONE IN A NUTSHELL',
                nutshell_text: 'We speak with clarity, purpose and refinement. Our words inspire confidence, reflect sophistication and leave a lasting impression.',
                nutshell_badge: 'Elevated. Intentional. Impactful.',
                how_speak_title: 'HOW WE SPEAK',
                how_speak_text: 'We believe how we say something is just as important as what we say. Our voice is thoughtful, deliberate and always aligned with our values.',
                voice_is: [
                    { title: 'LUXURY & ELEGANT', desc: 'Refined and sophisticated. We speak with polish and poise.' },
                    { title: 'CONFIDENT', desc: 'Assured and clear. We know our craft and communicate with certainty.' },
                    { title: 'AUTHENTIC', desc: 'Real and reliable. We build trust through honesty and transparency.' },
                    { title: 'INSPIRING', desc: 'Motivating and visionary. We inspire action and positive perspectives.' },
                    { title: 'MINIMAL & POETIC', desc: 'We say less, but it means more. Every word has purpose.' }
                ],
                communicate_title: 'HOW WE COMMUNICATE',
                communicate_items: [
                    { label: 'CLEAR & CONCISE', desc: 'We get to the point with elegance. No fluff, no filler.' },
                    { label: 'STORY-DRIVEN', desc: 'We connect through stories that evoke emotion and meaning.' },
                    { label: 'CLIENT-CENTERED', desc: 'We speak to our clients\' goals, challenges and vision.' },
                    { label: 'VISUAL & SENSORY', desc: 'We use words that paint pictures and invoke senses.' },
                    { label: 'INTENTIONAL', desc: 'Every message has a purpose and delivers value.' }
                ],
                voice_not_title: 'OUR VOICE IS NOT',
                voice_not_items: [
                    { label: 'TOO CASUAL', desc: 'We avoid slang, shortcuts and overly casual expressions.' },
                    { label: 'TOO CORPORATE', desc: 'We don\'t sound robotic, jargon-heavy or overly formal.' },
                    { label: 'TOO SALESY', desc: 'We don\'t push or brag. We inform, inspire and invite.' },
                    { label: 'TOO COMPLEX', desc: 'We avoid overcomplicating ideas with big words.' },
                    { label: 'TOO NOISY', desc: 'We don\'t over-explain or overcrowd our messaging.' }
                ],
                examples_title: 'EXAMPLES IN ACTION',
                examples: [
                    { scenario: 'Introducing Our Services', voice: 'Confident, clear and inspiring', example: '"We craft cinematic visuals that elevate brands and create lasting impact."', why: 'Clear, benefit-driven and positions us as experts.' },
                    { scenario: 'Talking to Clients', voice: 'Warm, respectful and collaborative', example: '"We listen, strategize and create together to bring your vision to life."', why: 'Shows partnership and puts the client at the center.' },
                    { scenario: 'Social Media Captions', voice: 'Short, impactful and aspirational', example: '"Visuals that speak. Stories that last."', why: 'Short, memorable and emotionally engaging.' },
                    { scenario: 'Email Communication', voice: 'Professional, polite and thoughtful', example: '"Thank you for reaching out. We appreciate your time and trust."', why: 'Polite, appreciative and strengthens relationships.' }
                ],
                principles_title: 'KEY PRINCIPLES THAT GUIDE OUR VOICE',
                principles: [
                    { title: 'PURPOSEFUL', desc: 'We communicate with intention and deliver value.' },
                    { title: 'HUMAN', desc: 'We\'re real people connecting with real people.' },
                    { title: 'ELEVATED', desc: 'We use refined language that reflects our premium quality.' },
                    { title: 'TIMELESS', desc: 'We avoid trends in language. We stay classic.' },
                    { title: 'CONSISTENT', desc: `We sound like ${siteName} everywhere, every time.` }
                ],
                quote_text: 'Our words shape perception. Our voice builds connection. Our message leaves impact.',
                quote_sub: 'WE DON\'T JUST CREATE CONTENT. WE TELL STORIES THAT ELEVATE BRANDS.'
            },
            brand_mockups_grid: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                title: 'APPLICATIONS / MOCKUPS',
                subtitle: `Bringing our engineering identity across every touchpoint.\nConsistent. Practical. Unmistakably ${siteName}.`,
                items: [
                    { title: 'BUSINESS CARDS', image: 'https://images.unsplash.com/photo-1542204172-e7052809a86e?w=800&q=80' },
                    { title: 'LETTERHEAD', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80' },
                    { title: 'UNIFORMS', image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80' },
                    { title: 'WEBSITE LOOK', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80' },
                    { title: 'SOCIAL MEDIA STYLE', image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80' },
                    { title: 'PACKAGING', image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80' },
                    { title: 'SIGNAGE', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80' },
                    { title: 'VEHICLE', image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&q=80' },
                    { title: 'BOOTH / KIOSK', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80' },
                ]
            },
            brand_story_quadrants: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                title: 'BRAND STORY',
                subtitle: 'Every brand has a story.\nWe exist to tell it beautifully.',
                desc: `At ${siteName}, we turn aspiring developers and analysts into confident engineers who build real systems and pass real technical interviews.`,
                top_image: 'https://images.unsplash.com/photo-1542204172-e7052809a86e?w=800&q=80',
                q1_title: 'WHO WE ARE',
                q1_text: `${siteName} is a career-focused engineering academy built for modern software and data teams. Our mentors, curriculum engineers, and career coaches partner with students from first commit to signed offer.\n\nWe combine live code reviews with production architecture to build lasting technical capability.`,
                q2_title: 'WHAT WE DO',
                q2_items: [
                    'Full Stack Software Engineering',
                    'Data Science & Applied AI',
                    '1-on-1 Senior Code Reviews',
                    'Hybrid Cohort Sprints',
                    'Graded Production Capstones',
                    'Career & Placement Coaching'
                ],
                q3_title: 'OUR MISSION',
                q3_text: 'To equip aspiring developers and analysts with real production engineering habits, mentor feedback, and employer-ready portfolios.',
                q3_sub_title: 'OUR VISION',
                q3_sub_text: 'To be the benchmark career-focused technical academy bridging structured learning with real engineering hiring teams.',
                q4_title: 'WHAT MAKES US DIFFERENT',
                q4_items: [
                    { label: 'PRODUCTION FIRST', desc: 'We treat every assignment like a real PR — tested, reviewed, and deployed cleanly.' },
                    { label: 'SENIOR MENTORSHIP', desc: 'Learn directly alongside practicing staff engineers and data scientists.' },
                    { label: 'LMS ACCOUNTABILITY', desc: 'Structured lessons, downloadable guides, and milestone completion certificates.' },
                    { label: 'CAREER ACCELERATOR', desc: 'ATS resumes, whiteboard mockups, and direct hiring partner introductions.' }
                ],
                footer_left: 'LEARN BY BUILDING. SHIP WITH CONFIDENCE.',
                footer_right: 'GET HIRED.'
            },

            instagram_grid: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                title: 'INSTAGRAM STYLE',
                subtitle: 'Visual storytelling across every touchpoint.',
                cells: [
                    { type: 'image', image: 'https://images.unsplash.com/photo-1542204172-e7052809a86e?w=600&q=80', caption: '' },
                    { type: 'quote', text: 'Good food just looks back at you.', bg_color: '#3B3520', text_color: '#D6C29A' },
                    { type: 'image', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', caption: '' },
                    { type: 'text', label: 'BEHIND THE ACADEMY', text: siteName.toUpperCase(), bg_color: '#C5BDA8', text_color: '#161107' },
                    { type: 'logo', bg_color: '#1a1612', text_color: '#D6C29A' },
                    { type: 'image', image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&q=80', caption: '' },
                    { type: 'text_dark', label: 'ELEVATING YOUR BRAND', text: 'CINEMATIC\nINTENTIONAL\nTIMELESS', bg_color: '#161107', text_color: '#D6C29A' },
                    { type: 'image', image: 'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=600&q=80', caption: '' },
                    { type: 'image', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&q=80', caption: '' },
                ]
            },

            presentation_slide: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                brand_name: siteName,
                brand_tagline: 'Code. Build. Get Hired.',
                slide_label: 'BRAND OVERVIEW',
                slide_title: 'Brand Overview',
                slide_subtitle: 'Strategy. Cinematic. Impactful.',
                mission_title: 'OUR MISSION',
                mission_text: 'Crafting cinematic visuals and strategic stories that help brands connect deeply and grow intentionally.',
                what_we_do_title: 'WHAT WE DO',
                what_we_do_items: [
                    'Cinematic Video Production',
                    'Luxury Branding',
                    'Photography',
                    'Creative Direction',
                    'Post Production & Editing',
                ],
                stats: [
                    { number: '120+', label: 'PROJECTS\nDELIVERED' },
                    { number: '80+', label: 'HAPPY\nCLIENTS' },
                    { number: '5+', label: 'YEARS OF\nEXCELLENCE' },
                ],
                hero_image: 'https://images.unsplash.com/photo-1542204172-e7052809a86e?w=800&q=80',
                website: 'www.code2work.io',
            },

            project_proposal: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                label: 'PROJECT PROPOSAL',
                title: 'Project Proposal',
                subtitle: 'Prepared for: Client Name',
                toc_title: 'TABLE OF CONTENTS',
                toc_items: [
                    'About Us',
                    'Our Services',
                    'Project Scope',
                    'Timeline',
                    'Investment',
                    'Terms & Conditions',
                ],
                approach_title: 'OUR APPROACH',
                approach_text: 'We combine strategic thinking with cinematic artistry to deliver results that exceed expectations.',
                approach_steps: [
                    { icon: 'Sparkles', label: 'STRATEGY', desc: 'Define goals, audience and narrative direction.' },
                    { icon: 'Star', label: 'CREATIVE', desc: 'Concept development, scripting and storyboarding.' },
                    { icon: 'Zap', label: 'PRODUCTION', desc: 'Filming, direction and real-time quality control.' },
                    { icon: 'CheckCircle2', label: 'DELIVERY', desc: 'Editing, finishing and final asset delivery.' },
                ],
                hero_image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80',
            },

            email_signature: {
                ...base,
                styles: { ...base.styles, bg_color: '#fcfbfa', text_color: '#161107', padding_top: 80, padding_bottom: 80 },
                person_name: 'Sarah Thompson',
                person_role: 'CREATIVE DIRECTOR',
                phone: '+971 50-113 4987',
                email: contactEmail,
                website: '',
                location: 'San Francisco, CA',
                brand_name: siteName,
                brand_tagline: 'CODE. BUILD. GET HIRED.',
                social_links: [
                    { platform: 'Instagram', url: 'https://instagram.com' },
                    { platform: 'LinkedIn', url: 'https://linkedin.com' },
                    { platform: 'Facebook', url: 'https://facebook.com' },
                ],
                logo_image: '',
            },

            portfolio_selected_work: {
                ...base,
                styles: { ...base.styles, bg_color: '#161107', text_color: '#fcfbfa', padding_top: 100, padding_bottom: 100 },
                cover_label: 'PORTFOLIO',
                cover_title: 'Selected Work',
                brand_name: siteName,
                about_title: 'ABOUT US',
                about_text: `${siteName} trains software engineers and data scientists through live projects, hybrid mentorship, and structured career preparation.`,
                featured_title: 'FEATURED WORK',
                projects: [
                    { title: 'FinPulse Multi-Tenant Ledger API', category: 'Full Stack Capstone', image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80' },
                    { title: 'ChurnGuard Predictive ML Service', category: 'Data Science Capstone', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80' },
                    { title: 'CloudScale Deployment Pipeline', category: 'DevOps & Backend', image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&q=80' },
                ],
                highlight_title: 'CAPSTONE HIGHLIGHT',
                highlight_challenge: 'Architect a secure full-stack SaaS billing & analytics system under real CI checks.',
                highlight_approach: 'Combining React/TypeScript frontend modules, Spring Boot REST endpoints, and SQL query tuning.',
                highlight_result: 'Shipped with 94% automated test coverage and led to 3 engineering final-round offers.',
                highlight_stats: [
                    { number: '94%', label: 'PLACEMENT RATE' },
                    { number: '2,400+', label: 'ALUMNI HIRED' },
                    { number: '180+', label: 'HIRING PARTNERS' },
                ],
                thankyou_title: 'Ready to ship your own production capstone?',
                highlight_image: 'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=800&q=80',
                cover_image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80',
            },

            hero_split: {
                ...base,
                styles: { ...base.styles, bg_color: '#0f172a', text_color: '#f8fafc', padding_top: 0, padding_bottom: 0 },
                layout: 'image_right',
                label: 'COHORT TRAINING THAT SHIPS',
                title: 'Master Full Stack & Data Engineering',
                text: 'Work closely with senior engineers through structured portal lessons, weekly PR reviews, and deployed portfolio capstones.',
                cta_text: 'Explore Programs',
                cta_url: '/programs',
                cta2_text: 'Talk to Admissions',
                cta2_url: '/contact',
                features: ['Interactive LMS Lesson Player', '1-on-1 Senior Code Reviews', 'Graded Assignments & Labs', 'Verified Completion Certificates'],
                image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=85&auto=format&fit=crop',
                image_badge: { number: '94%', label: 'ALUMNI PLACED' },
                content_bg: '#0f172a',
            },

            // Header & Footer widgets — compact padding
            site_logo: {
                styles: { ...base.styles, bg_color: '#121210', text_color: '#ffffff', padding_top: 14, padding_bottom: 14 },
                advanced: { ...base.advanced },
                logo_image: '', brand_name: siteName, tagline: 'CODE. BUILD. GET HIRED.', logo_link: '/', show_tagline: true,
            },
            navigation_menu: {
                styles: { ...base.styles, bg_color: '#121210', text_color: '#ffffff', padding_top: 14, padding_bottom: 14 },
                advanced: { ...base.advanced },
                items: [
                    { label: 'Home', url: '/' }, { label: 'Programs', url: '/programs' },
                    { label: 'Learning Resources', url: '/learning-resources' }, { label: 'Contact', url: '/contact' }
                ],
                cta_text: 'Apply Now', cta_url: '/contact',
            },
            footer_copyright: {
                styles: { ...base.styles, bg_color: '#0e0c08', text_color: '#888', padding_top: 20, padding_bottom: 20 },
                advanced: { ...base.advanced },
                copyright: `\u00a9 ${new Date().getFullYear()} ${siteName}. All rights reserved.`,
                links: [{ label: 'Privacy Policy', url: '#' }, { label: 'Terms of Service', url: '#' }],
            },
        };
        return map[type] || base;
    };

    const [activeTargetColumn, setActiveTargetColumn] = useState(null); // { blockIdx, colIdx }

    const handleAddBlock = (type) => {
        const resolvedType = type === 'course_enroll_button' ? 'button' : type;
        const id = `${resolvedType}-${Date.now()}`;
        const newBlock = { id, type: resolvedType, data: getDefaultBlockData(type) };

        if (activeTargetColumn !== null && activeTargetColumn !== undefined) {
            const { blockIdx, colIdx } = activeTargetColumn;
            const nb = [...data.blocks];
            const targetBlock = nb[blockIdx];
            if (targetBlock && targetBlock.type === 'section_container') {
                const colKey = `col${colIdx + 1}_blocks`;
                const existing = targetBlock.data[colKey] || [];
                targetBlock.data = {
                    ...targetBlock.data,
                    [colKey]: [...existing, newBlock]
                };
                setData('blocks', nb);
                recordBlocksChange(nb, `Added '${resolvedType}' to Column ${colIdx + 1}`);
                setSavedToast(`Added ${getWidgetMeta(type).label} to Column ${colIdx + 1}!`);
                setTimeout(() => setSavedToast(false), 2500);
                return;
            }
        }

        const nextBlocks = [...data.blocks, newBlock];
        setData('blocks', nextBlocks);
        recordBlocksChange(nextBlocks, `Added '${resolvedType}' section`);
        setExpandedBlockId(id);
        setSidebarTab('navigator');
        setTimeout(() => blockRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
    };

    const handleWidgetDragStart = (e, type) => {
        e.dataTransfer.setData('widgetType', type);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDropWidgetOnBlock = (e, targetIdx, colIdx = null) => {
        e.preventDefault();
        e.stopPropagation();
        const widgetType = e.dataTransfer.getData('widgetType');
        if (!widgetType) return;

        const resolvedType = widgetType === 'course_enroll_button' ? 'button' : widgetType;
        const newBlock = {
            id: `${resolvedType}-${Date.now()}`,
            type: resolvedType,
            data: getDefaultBlockData(widgetType)
        };

        const nb = [...data.blocks];
        if (colIdx !== null && colIdx !== undefined && nb[targetIdx] && nb[targetIdx].type === 'section_container') {
            const colKey = `col${colIdx + 1}_blocks`;
            const existing = nb[targetIdx].data[colKey] || [];
            nb[targetIdx].data = {
                ...nb[targetIdx].data,
                [colKey]: [...existing, newBlock]
            };
            setData('blocks', nb);
            setSavedToast(`Dropped ${getWidgetMeta(widgetType).label} into Column ${colIdx + 1}!`);
            setTimeout(() => setSavedToast(false), 2500);
            return;
        }

        // Otherwise insert after targetIdx
        nb.splice(targetIdx + 1, 0, newBlock);
        setData('blocks', nb);
        setExpandedBlockId(newBlock.id);
        setSavedToast(`Inserted ${getWidgetMeta(widgetType).label}!`);
        setTimeout(() => setSavedToast(false), 2500);
    };

    const handleAddColumn = (idx) => {
        const nb = [...data.blocks];
        const target = nb[idx];
        if (target && target.type === 'section_container') {
            const currentCols = parseInt(target.data.columns || 2);
            if (currentCols < 6) {
                target.data = {
                    ...target.data,
                    columns: currentCols + 1,
                    [`col${currentCols + 1}_blocks`]: []
                };
                setData('blocks', nb);
                setSavedToast(`Added Column ${currentCols + 1}!`);
                setTimeout(() => setSavedToast(false), 2500);
            }
        }
        closeContextMenu();
    };

    const handleRemoveColumn = (idx) => {
        const nb = [...data.blocks];
        const target = nb[idx];
        if (target && target.type === 'section_container') {
            const currentCols = parseInt(target.data.columns || 2);
            if (currentCols > 1) {
                target.data = {
                    ...target.data,
                    columns: currentCols - 1
                };
                setData('blocks', nb);
                setSavedToast(`Removed Column ${currentCols}!`);
                setTimeout(() => setSavedToast(false), 2500);
            }
        }
        closeContextMenu();
    };

    const handleStartMouseResize = (e, blockIdx, direction = 'vertical') => {
        e.preventDefault();
        e.stopPropagation();
        const startY = e.clientY;
        const startX = e.clientX;

        const currentStyles = data.blocks[blockIdx]?.data?.styles || {};
        const currentPad = parseInt(currentStyles.padding_bottom) || 80;
        const currentWidth = parseInt(currentStyles.custom_width) || 1200;

        const handleMouseMove = (moveEvent) => {
            const deltaY = moveEvent.clientY - startY;
            const deltaX = moveEvent.clientX - startX;
            const nb = [...data.blocks];
            if (!nb[blockIdx]) return;

            if (direction === 'vertical') {
                const newPad = Math.max(0, currentPad + deltaY);
                nb[blockIdx].data = {
                    ...nb[blockIdx].data,
                    styles: {
                        ...(nb[blockIdx].data.styles || {}),
                        padding_bottom: `${newPad}px`
                    }
                };
            } else if (direction === 'horizontal') {
                const newWidth = Math.max(300, Math.min(2000, currentWidth + deltaX * 2));
                nb[blockIdx].data = {
                    ...nb[blockIdx].data,
                    styles: {
                        ...(nb[blockIdx].data.styles || {}),
                        content_width: 'custom',
                        custom_width: `${newWidth}px`
                    }
                };
            }
            setData('blocks', nb);
        };

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };


    // Custom Delete Confirmation Modal State
    const [deleteTarget, setDeleteTarget] = useState(null); // { blockId, label }

    const requestDeleteBlock = (blockId, label = 'Widget Section') => {
        setDeleteTarget({ blockId, label });
    };

    const confirmDeleteBlock = () => {
        if (deleteTarget) {
            const { blockId, label } = deleteTarget;
            const found = findBlockPathById(blockId);
            if (found) {
                const nb = [...data.blocks];
                let blockTypeLabel = label || 'Widget Section';
                if (found.type === 'top') {
                    blockTypeLabel = getWidgetMeta(found.block?.type)?.label || found.block?.type || blockTypeLabel;
                    nb.splice(found.idx, 1);
                    setData('blocks', nb);
                    recordBlocksChange(nb, `Deleted '${blockTypeLabel}' section`);
                } else {
                    const parent = nb[found.parentIdx];
                    blockTypeLabel = getWidgetMeta(found.block?.type)?.label || found.block?.type || blockTypeLabel;
                    const children = [...(parent.data[found.colKey] || [])];
                    children.splice(found.childIdx, 1);
                    parent.data = { ...parent.data, [found.colKey]: children };
                    setData('blocks', nb);
                    recordBlocksChange(nb, `Deleted '${blockTypeLabel}' from column`);
                }
                if (expandedBlockId === blockId || (found.block && expandedBlockId === found.block.id)) {
                    setExpandedBlockId(null);
                }
                setSavedToast(`Deleted '${blockTypeLabel}' section`);
                setTimeout(() => setSavedToast(false), 2500);
            }
            setDeleteTarget(null);
        }
    };

    const [widgetCategory, setWidgetCategory] = useState('All');

    const handleDuplicateBlock = (bi) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const target = found.block;
        const newBlock = {
            id: `${target.type}-${Date.now()}`,
            type: target.type,
            data: JSON.parse(JSON.stringify(target.data))
        };
        const nb = [...data.blocks];
        if (found.type === 'top') {
            nb.splice(found.idx + 1, 0, newBlock);
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            children.splice(found.childIdx + 1, 0, newBlock);
            parent.data = { ...parent.data, [found.colKey]: children };
        }
        setData('blocks', nb);
        recordBlocksChange(nb, `Duplicated '${target.type}' widget`);
        setExpandedBlockId(newBlock.id);
    };

    const handleMoveUp = (bi) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const idx = found.idx;
            if (idx > 0) {
                const temp = nb[idx];
                nb[idx] = nb[idx - 1];
                nb[idx - 1] = temp;
                setData('blocks', nb);
            }
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const idx = found.childIdx;
            if (idx > 0) {
                const temp = children[idx];
                children[idx] = children[idx - 1];
                children[idx - 1] = temp;
                parent.data = { ...parent.data, [found.colKey]: children };
                setData('blocks', nb);
            }
        }
    };

    const handleMoveDown = (bi) => {
        const id = typeof bi === 'string' ? bi : data.blocks[bi]?.id;
        const found = findBlockPathById(id);
        if (!found) return;
        const nb = [...data.blocks];
        if (found.type === 'top') {
            const idx = found.idx;
            if (idx < nb.length - 1) {
                const temp = nb[idx];
                nb[idx] = nb[idx + 1];
                nb[idx + 1] = temp;
                setData('blocks', nb);
            }
        } else {
            const parent = nb[found.parentIdx];
            const children = [...(parent.data[found.colKey] || [])];
            const idx = found.childIdx;
            if (idx < children.length - 1) {
                const temp = children[idx];
                children[idx] = children[idx + 1];
                children[idx + 1] = temp;
                parent.data = { ...parent.data, [found.colKey]: children };
                setData('blocks', nb);
            }
        }
    };

    // Saved Custom Widgets (Stored in localStorage)
    const [customWidgets, setCustomWidgets] = useState(() => {
        try {
            const saved = localStorage.getItem('code2work_custom_widgets');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    });

    const handleSaveCustomWidget = (idx) => {
        const target = data.blocks[idx];
        if (!target) return;
        askPrompt({
            title: 'Save Custom Widget Preset',
            message: 'Save this configured widget into your reusable library for quick drag-and-drop placement.',
            inputLabel: 'Custom Widget Name *',
            defaultValue: `${getWidgetMeta(target.type).label} Custom`,
            confirmLabel: 'Save Widget',
            onConfirm: (rawName) => {
                const name = String(rawName || '').trim();
                if (!name) return;

                const newCustom = {
                    id: `custom-${Date.now()}`,
                    name,
                    type: target.type,
                    data: JSON.parse(JSON.stringify(target.data)),
                };

                const updated = [...customWidgets, newCustom];
                setCustomWidgets(updated);
                try {
                    localStorage.setItem('code2work_custom_widgets', JSON.stringify(updated));
                } catch (e) { }

                setSavedToast(`Saved custom widget "${name}"!`);
                setTimeout(() => setSavedToast(false), 2500);
                closeContextMenu();
            },
        });
    };

    const handleAddCustomWidget = (customWidget) => {
        const id = `${customWidget.type}-${Date.now()}`;
        const newBlock = {
            id,
            type: customWidget.type,
            data: JSON.parse(JSON.stringify(customWidget.data))
        };
        setData('blocks', [...data.blocks, newBlock]);
        setExpandedBlockId(id);
        setSidebarTab('navigator');
        setSavedToast(`Added "${customWidget.name}"!`);
        setTimeout(() => setSavedToast(false), 2500);
    };

    const handleDeleteCustomWidget = (customId) => {
        const updated = customWidgets.filter(cw => cw.id !== customId);
        setCustomWidgets(updated);
        try {
            localStorage.setItem('code2work_custom_widgets', JSON.stringify(updated));
        } catch (e) { }
    };

    // Elementor Context Menu & Style Copy/Paste State
    const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, idx: null, blockId: null });

    const [copiedBlock, setCopiedBlock] = useState(null);
    const [copiedStyle, setCopiedStyle] = useState(null);

    const handleContextMenu = (e, idx, blockId) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            idx,
            blockId
        });
    };

    const closeContextMenu = () => setContextMenu(prev => ({ ...prev, visible: false }));

    useEffect(() => {
        const handleClickOutside = () => {
            if (contextMenu.visible) {
                closeContextMenu();
            }
        };
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, [contextMenu.visible]);


    const handleCopyBlock = (idx) => {
        const target = data.blocks[idx];
        if (target) {
            setCopiedBlock(JSON.parse(JSON.stringify(target)));
            setSavedToast('Block copied!');
            setTimeout(() => setSavedToast(false), 2500);
        }
        closeContextMenu();
    };

    const handlePasteBlock = (idx) => {
        if (!copiedBlock) return;
        const newBlock = {
            id: `${copiedBlock.type}-${Date.now()}`,
            type: copiedBlock.type,
            data: JSON.parse(JSON.stringify(copiedBlock.data))
        };
        const newBlocks = [...data.blocks];
        const insertIdx = idx !== null && idx !== undefined ? idx + 1 : newBlocks.length;
        newBlocks.splice(insertIdx, 0, newBlock);
        setData('blocks', newBlocks);
        setExpandedBlockId(newBlock.id);
        setSavedToast('Block pasted!');
        setTimeout(() => setSavedToast(false), 2500);
        closeContextMenu();
    };

    const handleCopyStyle = (idx) => {
        const target = data.blocks[idx];
        if (target && target.data && target.data.styles) {
            setCopiedStyle(JSON.parse(JSON.stringify(target.data.styles)));
            setSavedToast('Styles copied!');
            setTimeout(() => setSavedToast(false), 2500);
        }
        closeContextMenu();
    };

    const handlePasteStyle = (idx) => {
        if (!copiedStyle) return;
        const nb = [...data.blocks];
        if (nb[idx]) {
            nb[idx] = {
                ...nb[idx],
                data: {
                    ...nb[idx].data,
                    styles: { ...(nb[idx].data.styles || {}), ...JSON.parse(JSON.stringify(copiedStyle)) }
                }
            };
            setData('blocks', nb);
            setSavedToast('Styles pasted!');
            setTimeout(() => setSavedToast(false), 2500);
        }
        closeContextMenu();
    };

    const [savedToast, setSavedToast] = useState(false);


    const handleSaveDraft = (e) => {
        if (e) e.preventDefault();
        put(`/admin/pages/${page.route_key}`, {
            data: { ...data, is_draft: true },
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setSavedToast('Draft saved successfully!');
                setTimeout(() => setSavedToast(false), 3000);
            }
        });
    };

    const handlePreview = () => {
        const targetUrl = data.slug === 'home' ? '/' : `/${data.slug}`;
        put(`/admin/pages/${page.route_key}`, {
            data: { ...data, is_draft: true },
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                window.open(targetUrl, '_blank');
            },
        });
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        put(`/admin/pages/${page.route_key}`, {
            data: { ...data, is_draft: false },
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setSavedToast('Published live successfully!');
                setTimeout(() => setSavedToast(false), 3000);
            }
        });
    };


    const handleExportTemplate = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data.blocks, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `code2work-page-${data.slug}-template.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    };

    const handleImportTemplate = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedBlocks = JSON.parse(event.target.result);
                if (Array.isArray(importedBlocks)) {
                    setData('blocks', importedBlocks);
                    showNotice({
                        title: 'Template Imported',
                        message: 'Page layout template imported successfully!',
                        tone: 'success',
                    });
                } else {
                    showNotice({
                        title: 'Invalid Template Format',
                        message: 'Invalid template format: expected an array of blocks.',
                        tone: 'warning',
                    });
                }
            } catch (err) {
                showNotice({
                    title: 'Template Parse Error',
                    message: 'Error parsing JSON template file.',
                    tone: 'danger',
                });
            }
        };
        reader.readAsText(file);
    };

    const getViewportWidth = () => ({ desktop: '100%', tablet: '768px', mobile: '390px' })[viewportSize] || '100%';




    // ———— Content form per widget —————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————
    const renderContentForm = (block, idx) => {
        switch (block.type) {
            case 'section_container': {
                const colsCount = parseInt(block.data.columns || 2);
                return (<>
                    <FL label="Grid Columns Layout">
                        <select {...inp} value={colsCount} onChange={e => handleBlockChange(idx, 'columns', parseInt(e.target.value))}>
                            <option value="1">1 Column (Full Width 100%)</option>
                            <option value="2">2 Columns (50% / 50%)</option>
                            <option value="3">3 Columns (33% / 33% / 33%)</option>
                            <option value="4">4 Columns (25% / 25% / 25% / 25%)</option>
                            <option value="5">5 Columns (20% x 5)</option>
                            <option value="6">6 Columns (16.6% x 6)</option>
                        </select>
                    </FL>

                    <FL label="Column Gap Spacing">
                        <select {...inp} value={block.data.gap || '2rem'} onChange={e => handleBlockChange(idx, 'gap', e.target.value)}>
                            <option value="0">No Gap (0px)</option>
                            <option value="1rem">Narrow (16px)</option>
                            <option value="2rem">Standard (32px)</option>
                            <option value="3rem">Wide (48px)</option>
                            <option value="4rem">Wider (64px)</option>
                        </select>
                    </FL>

                    {Array.from({ length: colsCount }).map((_, cIdx) => {
                        const colKey = `col${cIdx + 1}_blocks`;
                        const childBlocks = block.data[colKey] || [];
                        const isTarget = activeTargetColumn?.blockIdx === idx && activeTargetColumn?.colIdx === cIdx;

                        return (
                            <div key={cIdx} style={{
                                ...nestedCard,
                                border: isTarget ? `1px dashed ${ACCENT}` : '1px solid #2e2e2a',
                                background: isTarget ? 'var(--accent-gold-subtle)' : '#161614',
                                transition: 'all 0.2s'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: ACCENT, fontWeight: 700 }}>
                                        Column {cIdx + 1} ({childBlocks.length} widgets)
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActiveTargetColumn(isTarget ? null : { blockIdx: idx, colIdx: cIdx });
                                            if (!isTarget) setSidebarTab('elements');
                                        }}
                                        style={{
                                            ...btnSmall,
                                            padding: '0.25rem 0.6rem',
                                            background: isTarget ? ACCENT : 'transparent',
                                            color: isTarget ? '#111' : ACCENT,
                                            border: `1px solid ${ACCENT}`
                                        }}
                                    >
                                        {isTarget ? '✓ Target Active' : '+ Add Widget to Column'}
                                    </button>
                                </div>

                                {childBlocks.length > 0 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.85rem' }}>
                                        {childBlocks.map((cb, cbIdx) => {
                                            const cbMeta = getWidgetMeta(cb.type);
                                            const cbData = cb.data || {};
                                            const updateChildData = (field, value) => {
                                                const updated = childBlocks.map((item, i) => i === cbIdx ? { ...item, data: { ...(item.data || {}), [field]: value } } : item);
                                                handleBlockChange(idx, colKey, updated);
                                            };

                                            return (
                                                <div key={cb.id || cbIdx} style={{ background: '#111110', border: '1px solid #333330', borderRadius: '8px', padding: '0.65rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                        <span style={{ color: ACCENT, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                            {cbMeta.label}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const updated = childBlocks.filter((_, i) => i !== cbIdx);
                                                                handleBlockChange(idx, colKey, updated);
                                                            }}
                                                            style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem' }}
                                                        >
                                                            <Trash2 size={12} />
                                                            <span>Remove</span>
                                                        </button>
                                                    </div>

                                                    {cb.type === 'icon_box' && (<>
                                                        <FL label="Icon Name (Lucide)"><input {...inp} type="text" value={cbData.icon || 'Sparkles'} onChange={e => updateChildData('icon', e.target.value)} placeholder="Sparkles, Zap, Globe, Shield..." /></FL>
                                                        <FL label="Title"><input {...inp} type="text" value={cbData.title || ''} onChange={e => updateChildData('title', e.target.value)} placeholder="Card Title" /></FL>
                                                        <FL label="Description"><textarea {...inp} style={{ ...inp.style, minHeight: '45px' }} value={cbData.text || ''} onChange={e => updateChildData('text', e.target.value)} placeholder="Card description text..." /></FL>
                                                    </>)}

                                                    {cb.type === 'rich_text' && (<>
                                                        <FL label="Title"><input {...inp} type="text" value={cbData.title || ''} onChange={e => updateChildData('title', e.target.value)} placeholder="Section Title" /></FL>
                                                        <FL label="Body Text"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={cbData.text || ''} onChange={e => updateChildData('text', e.target.value)} placeholder="Paragraph text..." /></FL>
                                                    </>)}

                                                    {cb.type === 'counter' && (<>
                                                        <FL label="Stat Title"><input {...inp} type="text" value={cbData.title || ''} onChange={e => updateChildData('title', e.target.value)} placeholder="Events Produced" /></FL>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.35rem' }}>
                                                            <FL label="Prefix"><input {...inp} type="text" value={cbData.prefix || ''} onChange={e => updateChildData('prefix', e.target.value)} placeholder="$" /></FL>
                                                            <FL label="Number"><input {...inp} type="text" value={cbData.end_number || 0} onChange={e => updateChildData('end_number', e.target.value)} /></FL>
                                                            <FL label="Suffix"><input {...inp} type="text" value={cbData.suffix || ''} onChange={e => updateChildData('suffix', e.target.value)} placeholder="+" /></FL>
                                                        </div>
                                                        <FL label="Sub-description"><input {...inp} type="text" value={cbData.description || ''} onChange={e => updateChildData('description', e.target.value)} /></FL>
                                                    </>)}

                                                    {cb.type === 'image' && (<>
                                                        <ImagePickerInput label="Image Asset" value={cbData.url || ''} onChange={val => updateChildData('url', val)} />
                                                        <FL label="Alt Text"><input {...inp} type="text" value={cbData.alt || ''} onChange={e => updateChildData('alt', e.target.value)} /></FL>
                                                    </>)}

                                                    {cb.type === 'button' && (<>
                                                        <FL label="Button Label"><input {...inp} type="text" value={cbData.label || ''} onChange={e => updateChildData('label', e.target.value)} /></FL>
                                                        <FL label="Button Link"><input {...inp} type="text" value={cbData.url || ''} onChange={e => updateChildData('url', e.target.value)} /></FL>
                                                    </>)}

                                                    {cb.type === 'contact_info' && (<>
                                                        <FL label="Section Title"><input {...inp} type="text" value={cbData.title || ''} onChange={e => updateChildData('title', e.target.value)} placeholder="Get In Touch" /></FL>
                                                        <FL label="Subtitle"><input {...inp} type="text" value={cbData.subtitle || ''} onChange={e => updateChildData('subtitle', e.target.value)} placeholder="We would love to hear from you..." /></FL>
                                                        <FL label="Phone Number"><input {...inp} type="text" value={cbData.phone || ''} onChange={e => updateChildData('phone', e.target.value)} placeholder="+1 (800) 555-0199" /></FL>
                                                        <FL label="Email Address"><input {...inp} type="email" value={cbData.email || ''} onChange={e => updateChildData('email', e.target.value)} placeholder={contactEmail} /></FL>
                                                        <FL label="Office Address"><input {...inp} type="text" value={cbData.address || ''} onChange={e => updateChildData('address', e.target.value)} placeholder="742 Evergreen Terrace, New York, NY" /></FL>
                                                        <FL label="Working Hours"><input {...inp} type="text" value={cbData.working_hours || ''} onChange={e => updateChildData('working_hours', e.target.value)} placeholder="Mon - Fri: 9am - 6pm" /></FL>
                                                        <FL label="Form Title"><input {...inp} type="text" value={cbData.form_title || ''} onChange={e => updateChildData('form_title', e.target.value)} placeholder="Send Us A Message" /></FL>
                                                        <FL label="Form Subtitle"><input {...inp} type="text" value={cbData.form_subtitle || ''} onChange={e => updateChildData('form_subtitle', e.target.value)} placeholder="Our team responds within 24 business hours." /></FL>
                                                        <FL label="Google Maps Embed URL"><input {...inp} type="text" value={cbData.map_embed_url || ''} onChange={e => updateChildData('map_embed_url', e.target.value)} placeholder="https://maps.google.com/..." /></FL>
                                                    </>)}

                                                    {cb.type === 'cta_banner' && (<>
                                                        <FL label="Layout">
                                                            <select {...inp} value={cbData.layout || 'centered'} onChange={e => updateChildData('layout', e.target.value)}>
                                                                <option value="centered">Centered Glass Banner</option>
                                                                <option value="split_hero">Split Hero Showcase</option>
                                                            </select>
                                                        </FL>
                                                        <FL label="Badge Pill"><input {...inp} type="text" value={cbData.badge_text || ''} onChange={e => updateChildData('badge_text', e.target.value)} /></FL>
                                                        <FL label="Headline"><input {...inp} type="text" value={cbData.title || ''} onChange={e => updateChildData('title', e.target.value)} /></FL>
                                                        <FL label="Description"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={cbData.text || ''} onChange={e => updateChildData('text', e.target.value)} /></FL>
                                                        <FL label="Button Text"><input {...inp} type="text" value={cbData.cta_text || ''} onChange={e => updateChildData('cta_text', e.target.value)} /></FL>
                                                        <FL label="Button URL"><input {...inp} type="text" value={cbData.cta_url || ''} onChange={e => updateChildData('cta_url', e.target.value)} /></FL>
                                                        <ImagePickerInput label="Showcase Image" value={cbData.image_url || ''} onChange={val => updateChildData('image_url', val)} />
                                                    </>)}

                                                    {cb.type === 'video_embed' && (<>
                                                        <FL label="Title"><input {...inp} type="text" value={cbData.title || ''} onChange={e => updateChildData('title', e.target.value)} /></FL>
                                                        <FL label="Embed / Video URL"><input {...inp} type="text" value={cbData.embed_url || ''} onChange={e => updateChildData('embed_url', e.target.value)} placeholder="YouTube, Vimeo, MP4..." /></FL>
                                                    </>)}

                                                    {!['icon_box', 'rich_text', 'counter', 'image', 'button', 'contact_info', 'cta_banner', 'video_embed'].includes(cb.type) && (<>
                                                        <FL label="Title"><input {...inp} type="text" value={cbData.title || ''} onChange={e => updateChildData('title', e.target.value)} /></FL>
                                                        <FL label="Text"><textarea {...inp} style={{ ...inp.style, minHeight: '45px' }} value={cbData.text || ''} onChange={e => updateChildData('text', e.target.value)} /></FL>
                                                    </>)}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                <FL label="Fallback Column Title (Optional)">
                                    <input {...inp} type="text" value={block.data[`col${cIdx + 1}_title`] || ''} onChange={e => handleBlockChange(idx, `col${cIdx + 1}_title`, e.target.value)} placeholder={`Column ${cIdx + 1} Title`} />
                                </FL>
                                <FL label="Fallback Column Description (Optional)">
                                    <textarea {...inp} style={{ ...inp.style, minHeight: '45px' }} value={block.data[`col${cIdx + 1}_text`] || ''} onChange={e => handleBlockChange(idx, `col${cIdx + 1}_text`, e.target.value)} />
                                </FL>
                            </div>
                        );
                    })}
                </>);
            }

            case 'hero': return (<>
                <FL label="Eyebrow Badge"><input {...inp} type="text" value={block.data.badge || ''} onChange={e => handleBlockChange(idx, 'badge', e.target.value)} placeholder={`${siteName} • TECH ACADEMY`} /></FL>
                <FL label="Heading"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subheading"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <FL label="Primary Button Action">
                    <select {...inp} value={block.data.cta_action || 'link'} onChange={e => handleBlockChange(idx, 'cta_action', e.target.value)}>
                        <option value="link">Navigate to URL (Link)</option>
                        <option value="enroll_modal">Open Course Enroll Modal</option>
                        <option value="call">Direct Phone Call (tel:)</option>
                    </select>
                </FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <FL label="Primary Button Label"><input {...inp} type="text" value={block.data.cta_text || ''} onChange={e => handleBlockChange(idx, 'cta_text', e.target.value)} /></FL>
                    <FL label="Primary Button URL"><input {...inp} type="text" value={block.data.cta_url || ''} onChange={e => handleBlockChange(idx, 'cta_url', e.target.value)} disabled={block.data.cta_action && block.data.cta_action !== 'link'} /></FL>
                    <FL label="Secondary Button Label"><input {...inp} type="text" value={block.data.secondary_cta_text || ''} onChange={e => handleBlockChange(idx, 'secondary_cta_text', e.target.value)} placeholder="Optional" /></FL>
                    <FL label="Secondary Button URL"><input {...inp} type="text" value={block.data.secondary_cta_url || ''} onChange={e => handleBlockChange(idx, 'secondary_cta_url', e.target.value)} placeholder="/contact" /></FL>
                </div>
            </>);
            case 'rich_text': return (<>
                <FL label="Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Body Text"><textarea {...inp} style={{ ...inp.style, minHeight: '120px' }} value={block.data.text || ''} onChange={e => handleBlockChange(idx, 'text', e.target.value)} /></FL>
            </>);
            case 'features': return (<>
                <FL label="Widget Layout Design">
                    <select {...inp} value={block.data.layout || 'grid'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="grid">Grid Layout (3-Column Feature Cards)</option>
                        <option value="list">Horizontal List (Numbered Badge Rows)</option>
                    </select>
                </FL>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Cards</span>
                    <button type="button" onClick={() => featureH.add(idx, { title: 'New Item', desc: 'Description' })} style={btnSmall}>+ Add Card</button>
                </div>
                {(block.data.features || []).map((f, fi) => (
                    <div key={fi} style={nestedCard}>
                        <FL label="Title"><input {...inp} type="text" value={f.title || ''} onChange={e => featureH.change(idx, fi, 'title', e.target.value)} /></FL>
                        <FL label="Desc"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={f.desc || ''} onChange={e => featureH.change(idx, fi, 'desc', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" onClick={() => featureH.remove(idx, fi)} style={btnDanger}>Remove</button></div>
                    </div>
                ))}
            </>);
            case 'recent_events': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Section Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="Explore upcoming live workshops, clinics, and capstone demo days..." /></FL>
                <FL label="Number of Workshops to Show"><input {...inp} type="number" min="1" max="12" value={block.data.limit || 3} onChange={e => handleBlockChange(idx, 'limit', parseInt(e.target.value, 10) || 3)} /></FL>
            </>);
            case 'contact_info': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Get In Touch" /></FL>
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="We would love to hear from you..." /></FL>
                <FL label="Phone Number"><input {...inp} type="text" value={block.data.phone || ''} onChange={e => handleBlockChange(idx, 'phone', e.target.value)} placeholder="+1 (800) 555-0199" /></FL>
                <FL label="Email Address"><input {...inp} type="email" value={block.data.email || ''} onChange={e => handleBlockChange(idx, 'email', e.target.value)} placeholder={contactEmail} /></FL>
                <FL label="Office Address"><input {...inp} type="text" value={block.data.address || ''} onChange={e => handleBlockChange(idx, 'address', e.target.value)} placeholder="742 Evergreen Terrace, New York, NY" /></FL>
                <FL label="Working Hours"><input {...inp} type="text" value={block.data.working_hours || ''} onChange={e => handleBlockChange(idx, 'working_hours', e.target.value)} placeholder="Mon - Fri: 9am - 6pm" /></FL>
                <FL label="Form Title"><input {...inp} type="text" value={block.data.form_title || ''} onChange={e => handleBlockChange(idx, 'form_title', e.target.value)} placeholder="Send Us A Message" /></FL>
                <FL label="Form Subtitle"><input {...inp} type="text" value={block.data.form_subtitle || ''} onChange={e => handleBlockChange(idx, 'form_subtitle', e.target.value)} placeholder="Our team responds within 24 business hours." /></FL>
                <FL label="Google Maps Embed URL"><input {...inp} type="text" value={block.data.map_embed_url || ''} onChange={e => handleBlockChange(idx, 'map_embed_url', e.target.value)} placeholder="https://maps.google.com/..." /></FL>
            </>);
            case 'gallery': return (<>
                <FL label="Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Layout">
                    <select {...inp} value={block.data.layout || 'grid'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="grid">Grid</option><option value="slider">Slider</option>
                    </select>
                </FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Images</span>
                    <button type="button" onClick={() => imageH.add(idx, { url: '', caption: '' })} style={btnSmall}>+ Add</button>
                </div>
                {(block.data.images || []).map((img, ii) => (
                    <div key={ii} style={nestedCard}>
                        <ImagePickerInput label="Gallery Image" value={img.url || ''} onChange={val => imageH.change(idx, ii, 'url', val)} />
                        <FL label="Caption"><input {...inp} type="text" value={img.caption || ''} onChange={e => imageH.change(idx, ii, 'caption', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" onClick={() => imageH.remove(idx, ii)} style={btnDanger}>Remove</button></div>
                    </div>
                ))}
            </>);
            case 'cta_banner': return (<>
                <FL label="Widget Layout Style">
                    <select {...inp} value={block.data.layout || 'centered'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="centered">Centered Glass Banner (Full Width)</option>
                        <option value="split_hero">Split Hero Showcase (Headline + Media Image)</option>
                    </select>
                </FL>
                <FL label="Badge Pill Text"><input {...inp} type="text" value={block.data.badge_text || ''} onChange={e => handleBlockChange(idx, 'badge_text', e.target.value)} placeholder="e.g. COHORT 2026 • ADMISSIONS OPEN" /></FL>
                <FL label="Headline"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Description"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.text || ''} onChange={e => handleBlockChange(idx, 'text', e.target.value)} /></FL>
                <FL label="Primary Button Click Action">
                    <select {...inp} value={block.data.cta_action || 'link'} onChange={e => handleBlockChange(idx, 'cta_action', e.target.value)}>
                        <option value="link">Navigate to URL (Link)</option>
                        <option value="enroll_modal">Open Course Enroll Modal</option>
                        <option value="call">Direct Phone Call (tel:)</option>
                    </select>
                </FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <FL label="Primary Button Text"><input {...inp} type="text" value={block.data.cta_text || ''} onChange={e => handleBlockChange(idx, 'cta_text', e.target.value)} placeholder="Apply Now" /></FL>
                    <FL label="Primary Button URL"><input {...inp} type="text" value={block.data.cta_url || ''} onChange={e => handleBlockChange(idx, 'cta_url', e.target.value)} placeholder="/programs" disabled={block.data.cta_action && block.data.cta_action !== 'link'} /></FL>
                    <FL label="Secondary Button Text"><input {...inp} type="text" value={block.data.secondary_cta_text || ''} onChange={e => handleBlockChange(idx, 'secondary_cta_text', e.target.value)} placeholder="Schedule Consultation" /></FL>
                    <FL label="Secondary Button URL"><input {...inp} type="text" value={block.data.secondary_cta_url || ''} onChange={e => handleBlockChange(idx, 'secondary_cta_url', e.target.value)} placeholder="/contact" /></FL>
                </div>
                <ImagePickerInput label="Side Showcase Image (Split Layout)" value={block.data.image_url || ''} onChange={val => handleBlockChange(idx, 'image_url', val)} />
            </>);
            case 'pricing': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Tiers</span>
                    <button type="button" onClick={() => handleAddPlan(idx)} style={btnSmall}>+ Add Tier</button>
                </div>
                {(block.data.plans || []).map((plan, pi) => (
                    <div key={pi} style={nestedCard}>
                        <FL label="Tier Name"><input {...inp} type="text" value={plan.tier || ''} onChange={e => handlePlanChange(idx, pi, 'tier', e.target.value)} /></FL>
                        <FL label="Price"><input {...inp} type="text" value={plan.price || ''} onChange={e => handlePlanChange(idx, pi, 'price', e.target.value)} /></FL>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', marginBottom: '0.75rem', fontSize: '0.75rem', color: TEXT_MUTED }}>
                            <input type="checkbox" checked={!!plan.highlighted} onChange={e => handlePlanChange(idx, pi, 'highlighted', e.target.checked)} />Featured
                        </label>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                            <span style={{ fontSize: '0.68rem', color: ACCENT, fontWeight: 600, textTransform: 'uppercase' }}>Includes</span>
                            <button type="button" onClick={() => handleAddPlanFeat(idx, pi)} style={btnSmall}>+ Add</button>
                        </div>
                        {(plan.features || []).map((f, fi) => (
                            <div key={fi} style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.25rem' }}>
                                <input {...inp} type="text" value={f || ''} onChange={e => handlePlanFeat(idx, pi, fi, e.target.value)} style={{ ...inp.style, flex: 1 }} />
                                <button type="button" onClick={() => handleRmPlanFeat(idx, pi, fi)} style={{ ...btnDanger, padding: '0.25rem 0.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Remove feature"><Trash2 size={12} /></button>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}><button type="button" onClick={() => handleRemovePlan(idx, pi)} style={btnDanger}>Remove Tier</button></div>
                    </div>
                ))}
            </>);
            case 'testimonials': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Reviews</span>
                    <button type="button" onClick={() => testimonialH.add(idx, { quote: '', author: '', position: '' })} style={btnSmall}>+ Add</button>
                </div>
                {(block.data.testimonials || []).map((t, ti) => (
                    <div key={ti} style={nestedCard}>
                        <FL label="Quote"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={t.quote || ''} onChange={e => testimonialH.change(idx, ti, 'quote', e.target.value)} /></FL>
                        <FL label="Author"><input {...inp} type="text" value={t.author || ''} onChange={e => testimonialH.change(idx, ti, 'author', e.target.value)} /></FL>
                        <FL label="Position"><input {...inp} type="text" value={t.position || ''} onChange={e => testimonialH.change(idx, ti, 'position', e.target.value)} /></FL>
                        <FL label="Star Rating">
                            <select {...inp} value={t.rating || 5} onChange={e => testimonialH.change(idx, ti, 'rating', parseInt(e.target.value))}>
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>
                        </FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}><button type="button" onClick={() => testimonialH.remove(idx, ti)} style={btnDanger}>Remove</button></div>
                    </div>
                ))}
            </>);
            case 'faqs': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Section Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="Everything you need to know..." /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Items</span>
                    <button type="button" onClick={() => faqH.add(idx, { question: 'Question?', answer: 'Answer here.' })} style={btnSmall}>+ Add</button>
                </div>
                {(block.data.items || []).map((faq, fi) => (
                    <div key={fi} style={nestedCard}>
                        <FL label="Question"><input {...inp} type="text" value={faq.question || ''} onChange={e => faqH.change(idx, fi, 'question', e.target.value)} /></FL>
                        <FL label="Answer"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={faq.answer || ''} onChange={e => faqH.change(idx, fi, 'answer', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" onClick={() => faqH.remove(idx, fi)} style={btnDanger}>Remove</button></div>
                    </div>
                ))}
            </>);

            case 'video_embed': return (<>
                <FL label="Video Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Description"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.desc || ''} onChange={e => handleBlockChange(idx, 'desc', e.target.value)} /></FL>

                <FL label="Video Source Type">
                    <select {...inp} value={block.data.video_type || 'embed'} onChange={e => handleBlockChange(idx, 'video_type', e.target.value)}>
                        <option value="embed">Embedded YouTube / Vimeo Video</option>
                        <option value="upload">Uploaded Video File</option>
                    </select>
                </FL>

                {(block.data.video_type || 'embed') === 'embed' ? (
                    <FL label="Embed URL">
                        <input {...inp} type="text" value={block.data.embed_url || ''} onChange={e => handleBlockChange(idx, 'embed_url', e.target.value)} placeholder="https://youtube.com/watch?v=..." />
                    </FL>
                ) : (
                    <FL label="Uploaded Video">
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input {...inp} style={{ ...inp.style, flex: 1 }} type="text" value={block.data.upload_url || ''} onChange={e => handleBlockChange(idx, 'upload_url', e.target.value)} placeholder="/storage/uploads/video.mp4" />
                            <button type="button" onClick={() => openMediaPicker(block.data.upload_url, (val) => handleBlockChange(idx, 'upload_url', val))} style={{ ...btnSmall, padding: '0.45rem 0.75rem', flexShrink: 0 }}>
                                Browse
                            </button>
                        </div>
                    </FL>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
                    <FL label="Autoplay Video">
                        <select {...inp} value={block.data.autoplay ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'autoplay', e.target.value === 'yes')}>
                            <option value="no">Disable Autoplay</option>
                            <option value="yes">Enable Autoplay</option>
                        </select>
                    </FL>
                    <FL label="Loop Video">
                        <select {...inp} value={block.data.loop ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'loop', e.target.value === 'yes')}>
                            <option value="no">Disable Looping</option>
                            <option value="yes">Enable Looping</option>
                        </select>
                    </FL>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <FL label="Sound/Mute (Voice)">
                        <select {...inp} value={block.data.muted ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'muted', e.target.value === 'yes')}>
                            <option value="no">Unmuted (Play Sound)</option>
                            <option value="yes">Muted (Silent)</option>
                        </select>
                    </FL>
                    <FL label="Player Controls">
                        <select {...inp} value={block.data.show_controls !== false ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'show_controls', e.target.value === 'yes')}>
                            <option value="yes">Show Controls</option>
                            <option value="no">Hide Controls</option>
                        </select>
                    </FL>
                </div>

                <FL label="Playback Speed">
                    <select {...inp} value={block.data.play_speed || '1'} onChange={e => handleBlockChange(idx, 'play_speed', e.target.value)}>
                        <option value="0.25">0.25x (Slow Motion)</option>
                        <option value="0.5">0.5x</option>
                        <option value="0.75">0.75x</option>
                        <option value="1">1.0x (Normal)</option>
                        <option value="1.25">1.25x</option>
                        <option value="1.5">1.5x</option>
                        <option value="1.75">1.75x</option>
                        <option value="2">2.0x (Double Speed)</option>
                    </select>
                </FL>
            </>);
            case 'events_list': return (<>
                <FL label="Section Title (Optional)"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Upcoming Workshops & Clinics" /></FL>
                <FL label="Section Subtitle (Optional)"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="Explore upcoming hands-on workshops and Demo Days." /></FL>
                <FL label="Search Bar Visibility">
                    <select {...inp} value={block.data.show_search !== false ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'show_search', e.target.value === 'yes')}>
                        <option value="yes">Show Search Bar</option>
                        <option value="no">Hide Search Bar</option>
                    </select>
                </FL>
                <FL label="Workshops Display Limit">
                    <input {...inp} type="number" min="1" max="24" value={block.data.limit || 6} onChange={e => handleBlockChange(idx, 'limit', parseInt(e.target.value, 10) || 6)} />
                </FL>
            </>);

            case 'site_logo': return (<>
                <ImagePickerInput label="Logo Image" value={block.data.logo_image || block.data.logo_url || ''} onChange={val => handleBlockChange(idx, 'logo_image', val)} />
                <FL label="Brand Name (shown if no logo image)">
                    <input {...inp} type="text" value={block.data.brand_name || block.data.logo_text || ''} onChange={e => handleBlockChange(idx, 'brand_name', e.target.value)} placeholder={siteName} />
                </FL>
                <FL label="Tagline">
                    <input {...inp} type="text" value={block.data.tagline || ''} onChange={e => handleBlockChange(idx, 'tagline', e.target.value)} placeholder="CODE. BUILD. GET HIRED." />
                </FL>
                <FL label="Show Tagline">
                    <select {...inp} value={block.data.show_tagline !== false ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'show_tagline', e.target.value === 'yes')}>
                        <option value="yes">Yes</option><option value="no">No</option>
                    </select>
                </FL>
                <FL label="Logo Click Link">
                    <input {...inp} type="text" value={block.data.logo_link || '/'} onChange={e => handleBlockChange(idx, 'logo_link', e.target.value)} placeholder="/" />
                </FL>
            </>);

            case 'navigation_menu': return (<>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Menu Items</span>
                    <button type="button" onClick={() => listHelper('items').add(idx, { label: 'New Item', url: '/' })} style={btnSmall}>+ Add Item</button>
                </div>
                {(block.data.items || []).map((item, ii) => (
                    <div key={ii} style={nestedCard}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                            <FL label="Label"><input {...inp} type="text" value={item.label || ''} onChange={e => listHelper('items').change(idx, ii, 'label', e.target.value)} placeholder="Home" /></FL>
                            <FL label="URL"><input {...inp} type="text" value={item.url || ''} onChange={e => listHelper('items').change(idx, ii, 'url', e.target.value)} placeholder="/" /></FL>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" onClick={() => listHelper('items').remove(idx, ii)} style={btnDanger}>Remove</button></div>
                    </div>
                ))}
                <FL label="CTA Button Text">
                    <input {...inp} type="text" value={block.data.cta_text || ''} onChange={e => handleBlockChange(idx, 'cta_text', e.target.value)} placeholder="Book Now" />
                </FL>
                <FL label="CTA Button URL">
                    <input {...inp} type="text" value={block.data.cta_url || ''} onChange={e => handleBlockChange(idx, 'cta_url', e.target.value)} placeholder="/contact" />
                </FL>
            </>);

            case 'footer_copyright': return (<>
                <FL label="Copyright Text (supports {year} auto-year)">
                    <input {...inp} type="text" value={block.data.copyright || ''} onChange={e => handleBlockChange(idx, 'copyright', e.target.value)} placeholder={`© {year} ${siteName}. All Rights Reserved.`} />
                </FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Footer Links</span>
                    <button type="button" onClick={() => listHelper('links').add(idx, { label: 'New Link', url: '#' })} style={btnSmall}>+ Add Link</button>
                </div>
                {(block.data.links || []).map((link, li) => (
                    <div key={li} style={nestedCard}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                            <FL label="Label"><input {...inp} type="text" value={link.label || ''} onChange={e => listHelper('links').change(idx, li, 'label', e.target.value)} /></FL>
                            <FL label="URL"><input {...inp} type="text" value={link.url || ''} onChange={e => listHelper('links').change(idx, li, 'url', e.target.value)} /></FL>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" onClick={() => listHelper('links').remove(idx, li)} style={btnDanger}>Remove</button></div>
                    </div>
                ))}
            </>);

            /*   NEW WIDGETS   */
            case 'slider': return (<>
                <FL label="Hero Preset Layout Style">
                    <select {...inp} value={block.data.layout || 'full_slider'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="full_slider">Cinematic Full Slider (100vh Luxury)</option>
                        <option value="split_showcase">Split Showcase (Left Content + Right 3D Card)</option>
                        <option value="centered_minimal">Centered Minimal (Pulsing Badge & Stats)</option>
                        <option value="video_hero">Video Ambient Showcase (Live Playback Card)</option>
                        <option value="masonry_grid">Staggered Mosaic Grid (3-Photo Arch Collage)</option>
                    </select>
                </FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <FL label="Show Top Brand Mark">
                        <select {...inp} value={block.data.show_brand_mark !== false ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'show_brand_mark', e.target.value === 'yes')}>
                            <option value="yes">Show Brand Mark</option><option value="no">Hide Brand Mark</option>
                        </select>
                    </FL>
                    <FL label="Show Slide Counter (01/04)">
                        <select {...inp} value={block.data.show_counter !== false ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'show_counter', e.target.value === 'yes')}>
                            <option value="yes">Show Counter</option><option value="no">Hide Counter</option>
                        </select>
                    </FL>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Slides</span>
                    <button type="button" onClick={() => listHelper('slides').add(idx, { title: 'New Slide', subtitle: 'Slide subtitle here', text: '', bg_image: '', text_color: '#ffffff', overlay_color: 'rgba(0,0,0,0.45)', cta_text: '', cta_url: '' })} style={btnSmall}>+ Add Slide</button>
                </div>
                {(block.data.slides || []).map((sl, si) => (
                    <div key={si} style={nestedCard}>
                        <FL label="Eyebrow Pill Label"><input {...inp} type="text" value={sl.label || ''} onChange={e => listHelper('slides').change(idx, si, 'label', e.target.value)} placeholder="e.g. BESPOKE VISUAL ARCHITECTURE" /></FL>
                        <FL label="Slide Heading"><input {...inp} type="text" value={sl.title || ''} onChange={e => listHelper('slides').change(idx, si, 'title', e.target.value)} /></FL>
                        <FL label="Subheading"><input {...inp} type="text" value={sl.subtitle || ''} onChange={e => listHelper('slides').change(idx, si, 'subtitle', e.target.value)} /></FL>
                        <FL label="Body Text"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={sl.text || ''} onChange={e => listHelper('slides').change(idx, si, 'text', e.target.value)} /></FL>
                        <ImagePickerInput label="Slide Background Image" value={sl.bg_image || ''} onChange={val => listHelper('slides').change(idx, si, 'bg_image', val)} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>

                            <FL label="Text Color">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.4rem', border: '1px solid #333', borderRadius: '4px', background: '#161614' }}>
                                    <input type="color" value={sl.text_color || '#ffffff'} onChange={e => listHelper('slides').change(idx, si, 'text_color', e.target.value)} style={{ width: '26px', height: '26px', border: 'none', padding: 0, cursor: 'pointer', background: 'transparent' }} />
                                    <span style={{ fontSize: '0.62rem', fontFamily: 'monospace', color: TEXT_MUTED }}>{sl.text_color || '#ffffff'}</span>
                                </div>
                            </FL>
                            <FL label="Overlay Color">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.4rem', border: '1px solid #333', borderRadius: '4px', background: '#161614' }}>
                                    <input type="color" value={(sl.overlay_color || 'rgba(0,0,0,0.45)').replace(/rgba?\(.*\)/, '#000000')} onChange={e => listHelper('slides').change(idx, si, 'overlay_color', e.target.value)} style={{ width: '26px', height: '26px', border: 'none', padding: 0, cursor: 'pointer', background: 'transparent' }} />
                                    <span style={{ fontSize: '0.62rem', color: TEXT_MUTED }}>overlay</span>
                                </div>
                            </FL>
                        </div>
                        <FL label="Primary Button Text"><input {...inp} type="text" value={sl.cta_text || ''} onChange={e => listHelper('slides').change(idx, si, 'cta_text', e.target.value)} placeholder="Explore Events" /></FL>
                        <FL label="Primary Button URL"><input {...inp} type="text" value={sl.cta_url || ''} onChange={e => listHelper('slides').change(idx, si, 'cta_url', e.target.value)} placeholder="/events" /></FL>
                        <FL label="Secondary Button Text"><input {...inp} type="text" value={sl.cta2_text || ''} onChange={e => listHelper('slides').change(idx, si, 'cta2_text', e.target.value)} placeholder="Schedule Call" /></FL>
                        <FL label="Secondary Button URL"><input {...inp} type="text" value={sl.cta2_url || ''} onChange={e => listHelper('slides').change(idx, si, 'cta2_url', e.target.value)} placeholder="/contact" /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}><button type="button" onClick={() => listHelper('slides').remove(idx, si)} style={btnDanger}>Remove Slide</button></div>
                    </div>
                ))}
                <FL label="Auto-play Interval (seconds)"><input {...inp} type="number" min="2" max="20" value={block.data.autoplay || 5} onChange={e => handleBlockChange(idx, 'autoplay', parseInt(e.target.value))} /></FL>
                <FL label="Show Navigation Arrows">
                    <select {...inp} value={block.data.show_arrows !== false ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'show_arrows', e.target.value === 'yes')}>
                        <option value="yes">Yes</option><option value="no">No</option>
                    </select>
                </FL>
                <FL label="Show Dots Indicator">
                    <select {...inp} value={block.data.show_dots !== false ? 'yes' : 'no'} onChange={e => handleBlockChange(idx, 'show_dots', e.target.value === 'yes')}>
                        <option value="yes">Yes</option><option value="no">No</option>
                    </select>
                </FL>
            </>);

            case 'button': return (<>
                <FL label="Button Label"><input {...inp} type="text" value={block.data.label || ''} onChange={e => handleBlockChange(idx, 'label', e.target.value)} placeholder="Enroll / Request Course Details" /></FL>
                <FL label="Click Action Type">
                    <select {...inp} value={block.data.action_type || 'link'} onChange={e => handleBlockChange(idx, 'action_type', e.target.value)}>
                        <option value="link">Navigate to URL (Link)</option>
                        <option value="enroll_modal">Open Course Details &amp; Enroll Inquiry Form</option>
                        <option value="call">Direct Phone Call (tel:)</option>
                    </select>
                </FL>
                {(block.data.action_type || 'link') === 'link' && (
                    <FL label="Button URL"><input {...inp} type="text" value={block.data.url || ''} onChange={e => handleBlockChange(idx, 'url', e.target.value)} /></FL>
                )}
                {block.data.action_type === 'enroll_modal' && (<>
                    <FL label="Pre-selected Course Program">
                        <select {...inp} value={block.data.course_id || ''} onChange={e => handleBlockChange(idx, 'course_id', e.target.value)}>
                            <option value="">Auto-detect current Course page (or 1st course)</option>
                            {courses.map(c => <option key={c.id} value={String(c.id)}>{c.title}</option>)}
                        </select>
                    </FL>
                    <FL label="Modal Heading (Optional)">
                        <input {...inp} type="text" value={block.data.modal_title || ''} onChange={e => handleBlockChange(idx, 'modal_title', e.target.value)} placeholder="Enroll & Request Course Details" />
                    </FL>
                    <FL label="Modal Subtitle (Optional)">
                        <textarea {...inp} style={{ ...inp.style, minHeight: '55px' }} value={block.data.modal_subtitle || ''} onChange={e => handleBlockChange(idx, 'modal_subtitle', e.target.value)} />
                    </FL>
                    <FL label="Admissions Call Phone (in modal)">
                        <input {...inp} type="text" value={block.data.phone || ''} onChange={e => handleBlockChange(idx, 'phone', e.target.value)} placeholder="Defaults to Settings contact phone" />
                    </FL>
                </>)}
                {block.data.action_type === 'call' && (
                    <FL label="Call Phone Number"><input {...inp} type="text" value={block.data.phone || ''} onChange={e => handleBlockChange(idx, 'phone', e.target.value)} placeholder="+1 (800) 555-0248" /></FL>
                )}
                <FL label="Icon">
                    <select {...inp} value={block.data.icon || 'ArrowRight'} onChange={e => handleBlockChange(idx, 'icon', e.target.value)}>
                        <option value="ArrowRight">Arrow Right</option>
                        <option value="GraduationCap">Graduation Cap (Enroll)</option>
                        <option value="Phone">Phone (Call)</option>
                        <option value="Mail">Mail (Inquiry)</option>
                    </select>
                </FL>
                <FL label="Size">
                    <select {...inp} value={block.data.size || 'medium'} onChange={e => handleBlockChange(idx, 'size', e.target.value)}>
                        <option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option>
                    </select>
                </FL>
                <FL label="Style Variant">
                    <select {...inp} value={block.data.variant || 'primary'} onChange={e => handleBlockChange(idx, 'variant', e.target.value)}>
                        <option value="primary">Primary (Filled)</option><option value="outline">Outline</option><option value="ghost">Ghost / Text</option>
                    </select>
                </FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.6rem' }}>
                    <ColorInput label="Button Color Override" value={block.data.btn_bg_color} defaultValue="transparent" onChange={val => handleBlockChange(idx, 'btn_bg_color', val)} />
                    <ColorInput label="Button Text Color" value={block.data.btn_text_color} defaultValue="inherit" onChange={val => handleBlockChange(idx, 'btn_text_color', val)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.75rem' }}>
                    <FL label={`Button Radius (${parseInt(block.data.border_radius ?? 8, 10) || 8}px)`}>
                        <input type="range" min="0" max="40" step="2" value={parseInt(block.data.border_radius ?? 8, 10) || 8} onChange={e => handleBlockChange(idx, 'border_radius', parseInt(e.target.value, 10))} style={{ width: '100%', accentColor: ACCENT }} />
                    </FL>
                    <FL label="Width & Link Options">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', paddingTop: '0.2rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#ccc', cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!block.data.full_width} onChange={e => handleBlockChange(idx, 'full_width', e.target.checked)} style={{ accentColor: ACCENT }} /> Full Width Button
                            </label>
                            {(block.data.action_type || 'link') === 'link' && (
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#ccc', cursor: 'pointer' }}>
                                    <input type="checkbox" checked={!!block.data.open_new_tab} onChange={e => handleBlockChange(idx, 'open_new_tab', e.target.checked)} style={{ accentColor: ACCENT }} /> Open Link in New Tab
                                </label>
                            )}
                        </div>
                    </FL>
                </div>
                <FL label="Alignment">
                    <div style={{ display: 'flex', gap: '4px' }}>
                        {['left', 'center', 'right'].map(a => (
                            <button key={a} type="button" onClick={() => handleBlockChange(idx, 'align', a)} style={{ flex: 1, padding: '0.35rem', fontSize: '0.7rem', textTransform: 'capitalize', border: `1px solid ${block.data.align === a ? ACCENT : '#333'}`, borderRadius: '3px', background: block.data.align === a ? ACCENT : 'transparent', color: block.data.align === a ? 'var(--btn-primary-text, #ffffff)' : '#aaa', cursor: 'pointer' }}>{a}</button>
                        ))}
                    </div>
                </FL>
            </>);

            case 'image': return (<>
                <ImagePickerInput label="Image Asset" value={block.data.url || ''} onChange={val => handleBlockChange(idx, 'url', val)} />
                <FL label="Alt Text (SEO)"><input {...inp} type="text" value={block.data.alt || ''} onChange={e => handleBlockChange(idx, 'alt', e.target.value)} placeholder="Descriptive text for screen readers" /></FL>

                <FL label="Caption"><input {...inp} type="text" value={block.data.caption || ''} onChange={e => handleBlockChange(idx, 'caption', e.target.value)} /></FL>
                <FL label="Border Radius (px)"><input {...inp} type="number" min="0" max="100" value={block.data.border_radius || 0} onChange={e => handleBlockChange(idx, 'border_radius', e.target.value)} /></FL>
                <FL label="Link URL (optional)"><input {...inp} type="text" value={block.data.link_url || ''} onChange={e => handleBlockChange(idx, 'link_url', e.target.value)} placeholder="/about" /></FL>
            </>);

            case 'icon_box': return (<>
                <FL label="Icon Name (Lucide)"><input {...inp} type="text" value={block.data.icon || 'Star'} onChange={e => handleBlockChange(idx, 'icon', e.target.value)} placeholder="Star, Heart, Shield, Zap, ..." /></FL>
                <FL label="Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Description"><textarea {...inp} style={{ ...inp.style, minHeight: '70px' }} value={block.data.text || ''} onChange={e => handleBlockChange(idx, 'text', e.target.value)} /></FL>
                <FL label="Alignment">
                    <div style={{ display: 'flex', gap: '4px' }}>
                        {['left', 'center', 'right'].map(a => (
                            <button key={a} type="button" onClick={() => handleBlockChange(idx, 'align', a)} style={{ flex: 1, padding: '0.35rem', fontSize: '0.7rem', textTransform: 'capitalize', border: `1px solid ${block.data.align === a ? ACCENT : '#333'}`, borderRadius: '3px', background: block.data.align === a ? ACCENT : 'transparent', color: block.data.align === a ? 'var(--btn-primary-text, #ffffff)' : '#aaa', cursor: 'pointer' }}>{a}</button>
                        ))}
                    </div>
                </FL>
            </>);

            case 'divider': return (<>
                <FL label="Line Style">
                    <select {...inp} value={block.data.style || 'solid'} onChange={e => handleBlockChange(idx, 'style', e.target.value)}>
                        <option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option><option value="double">Double</option>
                    </select>
                </FL>
                <ColorInput label="Divider Line Color" value={block.data.color} defaultValue="#2a2a28" onChange={val => handleBlockChange(idx, 'color', val)} />
                <FL label="Width (%)"><input {...inp} type="range" min="10" max="100" step="5" value={block.data.width || 100} onChange={e => handleBlockChange(idx, 'width', e.target.value)} style={{ width: '100%', accentColor: ACCENT }} /><span style={{ fontSize: '0.68rem', color: TEXT_MUTED }}>{block.data.width || 100}%</span></FL>
                <FL label="Thickness (px)"><input {...inp} type="number" min="1" max="20" value={block.data.thickness || 1} onChange={e => handleBlockChange(idx, 'thickness', e.target.value)} /></FL>
            </>);

            case 'spacer': return (<>
                <FL label="Height (px)">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}><span style={{ fontSize: '0.65rem', color: TEXT_MUTED }}>{block.data.height || 60}px</span></div>
                    <input type="range" min="10" max="400" step="10" value={block.data.height || 60} onChange={e => handleBlockChange(idx, 'height', parseInt(e.target.value))} style={{ width: '100%', accentColor: ACCENT }} />
                </FL>
            </>);

            case 'tabs_widget': return (<>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Tabs</span>
                    <button type="button" onClick={() => listHelper('tabs').add(idx, { label: 'New Tab', content: 'Tab content here.' })} style={btnSmall}>+ Add Tab</button>
                </div>
                {(block.data.tabs || []).map((tab, ti) => (
                    <div key={ti} style={nestedCard}>
                        <FL label="Tab Label"><input {...inp} type="text" value={tab.label || ''} onChange={e => listHelper('tabs').change(idx, ti, 'label', e.target.value)} /></FL>
                        <FL label="Content"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={tab.content || ''} onChange={e => listHelper('tabs').change(idx, ti, 'content', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" onClick={() => listHelper('tabs').remove(idx, ti)} style={btnDanger}>Remove</button></div>
                    </div>
                ))}
            </>);

            case 'counter': return (<>
                <FL label="Counter Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Projects Completed" /></FL>
                <FL label="End Number"><input {...inp} type="number" value={block.data.end_number || 500} onChange={e => handleBlockChange(idx, 'end_number', e.target.value)} /></FL>
                <FL label="Prefix (e.g. $)"><input {...inp} type="text" value={block.data.prefix || ''} onChange={e => handleBlockChange(idx, 'prefix', e.target.value)} placeholder="$" /></FL>
                <FL label="Suffix (e.g. +)"><input {...inp} type="text" value={block.data.suffix || ''} onChange={e => handleBlockChange(idx, 'suffix', e.target.value)} placeholder="+" /></FL>
                <FL label="Description"><input {...inp} type="text" value={block.data.description || ''} onChange={e => handleBlockChange(idx, 'description', e.target.value)} /></FL>
                <FL label="Count Duration (seconds)"><input {...inp} type="number" min="1" max="10" value={block.data.duration || 2} onChange={e => handleBlockChange(idx, 'duration', e.target.value)} /></FL>
            </>);

            case 'social_links': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Follow Our Journey" /></FL>
                <FL label="Section Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="Stay connected across all platforms..." /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Social Links</span>
                    <button type="button" onClick={() => listHelper('links').add(idx, { platform: 'Facebook', url: 'https://' })} style={btnSmall}>+ Add</button>
                </div>
                {(block.data.links || []).map((link, li) => (
                    <div key={li} style={{ ...nestedCard, padding: '0.6rem 0.75rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '0.5rem', alignItems: 'center' }}>
                            <select {...inp} value={link.platform || 'Facebook'} onChange={e => listHelper('links').change(idx, li, 'platform', e.target.value)}>
                                {['Facebook', 'Instagram', 'LinkedIn', 'Twitter', 'YouTube', 'TikTok', 'Pinterest', 'WhatsApp'].map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                            <input {...inp} type="text" value={link.url || ''} onChange={e => listHelper('links').change(idx, li, 'url', e.target.value)} placeholder="https://..." />
                            <button type="button" onClick={() => listHelper('links').remove(idx, li)} style={{ ...btnDanger, padding: '0.25rem 0.45rem', display: 'inline-flex', alignItems: 'center' }} title="Remove link"><Trash2 size={12} /></button>
                        </div>
                    </div>
                ))}
            </>);

            case 'hero_split': return (<>
                <FL label="Layout Style">
                    <select {...inp} value={block.data.layout || 'image_right'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="image_right">Image Right — Content Left</option>
                        <option value="image_left">Image Left — Content Right</option>
                        <option value="split_tall">Split Tall — Text + Image Collage</option>
                        <option value="image_overlay">Image Overlay — Full Bleed</option>
                    </select>
                </FL>
                <FL label="Eyebrow Label"><input {...inp} type="text" value={block.data.label || ''} onChange={e => handleBlockChange(idx, 'label', e.target.value)} placeholder="SIGNATURE MOMENTS" /></FL>
                <FL label="Headline"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Cinematic Events, Crafted for Excellence" /></FL>
                <FL label="Description Text"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={block.data.text || ''} onChange={e => handleBlockChange(idx, 'text', e.target.value)} /></FL>
                <ImagePickerInput label="Hero Image" value={block.data.image || ''} onChange={val => handleBlockChange(idx, 'image', val)} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <FL label="Primary CTA Text"><input {...inp} type="text" value={block.data.cta_text || ''} onChange={e => handleBlockChange(idx, 'cta_text', e.target.value)} placeholder="Explore Our Work" /></FL>
                    <FL label="Primary CTA URL"><input {...inp} type="text" value={block.data.cta_url || ''} onChange={e => handleBlockChange(idx, 'cta_url', e.target.value)} placeholder="/events" /></FL>
                    <FL label="Secondary CTA Text"><input {...inp} type="text" value={block.data.cta2_text || ''} onChange={e => handleBlockChange(idx, 'cta2_text', e.target.value)} placeholder="Get in Touch" /></FL>
                    <FL label="Secondary CTA URL"><input {...inp} type="text" value={block.data.cta2_url || ''} onChange={e => handleBlockChange(idx, 'cta2_url', e.target.value)} placeholder="/contact" /></FL>
                </div>
                <FL label="Image Badge — Number"><input {...inp} type="text" value={(block.data.image_badge || {}).number || ''} onChange={e => handleBlockChange(idx, 'image_badge', { ...(block.data.image_badge || {}), number: e.target.value })} placeholder="120+" /></FL>
                <FL label="Image Badge — Label"><input {...inp} type="text" value={(block.data.image_badge || {}).label || ''} onChange={e => handleBlockChange(idx, 'image_badge', { ...(block.data.image_badge || {}), label: e.target.value })} placeholder="EVENTS PRODUCED" /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Feature Bullets</span>
                    <button type="button" onClick={() => { const feats = [...(block.data.features || []), 'New Feature']; handleBlockChange(idx, 'features', feats); }} style={btnSmall}>+ Add</button>
                </div>
                {(block.data.features || []).map((feat, fi) => (
                    <div key={fi} style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.25rem' }}>
                        <input {...inp} type="text" value={feat || ''} onChange={e => { const feats = [...(block.data.features || [])]; feats[fi] = e.target.value; handleBlockChange(idx, 'features', feats); }} style={{ ...inp.style, flex: 1 }} />
                        <button type="button" onClick={() => { const feats = (block.data.features || []).filter((_, i) => i !== fi); handleBlockChange(idx, 'features', feats); }} style={{ ...btnDanger, padding: '0.25rem 0.4rem' }}><Trash2 size={12} /></button>
                    </div>
                ))}
            </>);


            case 'brand_partners': return (<>
                <FL label="Widget Layout Design">
                    <select {...inp} value={block.data.layout || 'grid'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="grid">Grid Layout (4-Column Luxury Cards)</option>
                        <option value="ribbon">Ribbon Strip (Horizontal Monogram Line)</option>
                    </select>
                </FL>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Trusted by Global Enterprises" /></FL>
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder={`Engineering teams that hire ${siteName} graduates`} /></FL>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Brand & Sponsor Partners</span>
                    <button type="button" onClick={() => partnerH.add(idx, { name: 'Brand Name', logo: 'BRAND', category: 'Sponsor Partner' })} style={btnSmall}>+ Add Partner</button>
                </div>
                {(block.data.partners || []).map((p, pi) => (
                    <div key={pi} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <FL label="Brand Name"><input {...inp} type="text" value={p.name || ''} onChange={e => partnerH.change(idx, pi, 'name', e.target.value)} /></FL>
                        <FL label="Logo Display Text"><input {...inp} type="text" value={p.logo || ''} onChange={e => partnerH.change(idx, pi, 'logo', e.target.value)} placeholder="e.g. FINPULSE, DATAFORGE" /></FL>
                        <FL label="Hiring Category"><input {...inp} type="text" value={p.category || ''} onChange={e => partnerH.change(idx, pi, 'category', e.target.value)} placeholder="Fintech Hiring Partner" /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.4rem' }}>
                            <button type="button" onClick={() => partnerH.remove(idx, pi)} style={btnDanger}>Remove Partner</button>
                        </div>
                    </div>
                ))}
            </>);

            case 'venue_stage_showcase': return (<>
                <FL label="Widget Layout Design">
                    <select {...inp} value={block.data.layout || 'grid'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="grid">Grid Layout (3-Column Cards with Badges)</option>
                        <option value="featured_split">Featured Split Showcase (Main Hero + Specs List)</option>
                    </select>
                </FL>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="World-Class Venues & Staging" /></FL>
                <ColorInput label="Heading Text Color" value={block.data.title_color} defaultValue="#1a1a18" onChange={val => handleBlockChange(idx, 'title_color', val)} />
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="Custom-engineered spaces designed for projection..." /></FL>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Venues & Stages</span>
                    <button type="button" onClick={() => venueH.add(idx, { name: 'Grand Ballroom', location: 'City Center', capacity: 'Up to 1,000 Guests', spec: '4K LED Projection', image: '' })} style={btnSmall}>+ Add Venue</button>
                </div>
                {(block.data.venues || []).map((v, vi) => (
                    <div key={vi} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <FL label="Venue Name"><input {...inp} type="text" value={v.name || ''} onChange={e => venueH.change(idx, vi, 'name', e.target.value)} /></FL>
                        <FL label="Location"><input {...inp} type="text" value={v.location || ''} onChange={e => venueH.change(idx, vi, 'location', e.target.value)} /></FL>
                        <FL label="Capacity Badge"><input {...inp} type="text" value={v.capacity || ''} onChange={e => venueH.change(idx, vi, 'capacity', e.target.value)} placeholder="Up to 2,500 Guests" /></FL>
                        <FL label="Tech Spec Badge"><input {...inp} type="text" value={v.spec || ''} onChange={e => venueH.change(idx, vi, 'spec', e.target.value)} placeholder="Dolby Spatial Audio" /></FL>
                        <ImagePickerInput label="Venue Photo" value={v.image || ''} onChange={val => venueH.change(idx, vi, 'image', val)} />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <FL label="Card Image Alignment">
                                <select {...inp} value={v.img_align || 'left'} onChange={e => venueH.change(idx, vi, 'img_align', e.target.value)}>
                                    <option value="left">Image on Left</option>
                                    <option value="right">Image on Right</option>
                                </select>
                            </FL>
                            <FL label="Card Background Color">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.4rem', border: '1px solid #333', borderRadius: '4px', background: '#161614' }}>
                                    <input type="color" value={v.card_bg || '#ffffff'} onChange={e => venueH.change(idx, vi, 'card_bg', e.target.value)} style={{ width: '26px', height: '26px', border: 'none', padding: 0, cursor: 'pointer', background: 'transparent' }} />
                                    <span style={{ fontSize: '0.62rem', fontFamily: 'monospace', color: TEXT_MUTED }}>{v.card_bg || '#ffffff'}</span>
                                </div>
                            </FL>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                            <button type="button" onClick={() => venueH.remove(idx, vi)} style={btnDanger}>Remove Venue</button>
                        </div>
                    </div>
                ))}
            </>);

            case 'event_schedule_timeline': return (<>
                <FL label="Widget Layout Design">
                    <select {...inp} value={block.data.layout || 'timeline'} onChange={e => handleBlockChange(idx, 'layout', e.target.value)}>
                        <option value="timeline">Vertical Timeline (Gold Dot Line)</option>
                        <option value="grid">Session Grid (3-Column Session Cards)</option>
                    </select>
                </FL>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Event Schedule & Agenda" /></FL>
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="Explore the sessions and keynote speakers." /></FL>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Agenda Items</span>
                    <button type="button" onClick={() => agendaH.add(idx, { time: '09:00 AM', title: 'Keynote Session', speaker: 'Speaker Name', location: 'Main Stage', tag: 'Keynote' })} style={btnSmall}>+ Add Agenda Item</button>
                </div>
                {(block.data.items || []).map((item, ai) => (
                    <div key={ai} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <FL label="Time Chip">
                            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                <input {...inp} style={{ ...inp.style, flex: 1 }} type="text" value={item.time || ''} onChange={e => agendaH.change(idx, ai, 'time', e.target.value)} placeholder="09:00 AM" />
                                <button type="button" onClick={() => {
                                    if (item.time) {
                                        navigator.clipboard.writeText(item.time);
                                        setSavedToast('Time chip copied!');
                                        setTimeout(() => setSavedToast(false), 2000);
                                    }
                                }} style={{ ...btnSmall, padding: '0.35rem 0.65rem' }} title="Copy Time Chip text">Copy</button>
                                <button type="button" onClick={() => {
                                    if (navigator.clipboard && navigator.clipboard.readText) {
                                        navigator.clipboard.readText().then(txt => {
                                            if (txt) {
                                                agendaH.change(idx, ai, 'time', txt);
                                                setSavedToast('Time chip pasted!');
                                                setTimeout(() => setSavedToast(false), 2000);
                                            }
                                        }).catch(() => {});
                                    }
                                }} style={{ ...btnSmall, padding: '0.35rem 0.65rem', background: '#333' }} title="Paste Time Chip text">Paste</button>
                            </div>
                        </FL>
                        <FL label="Session Title"><input {...inp} type="text" value={item.title || ''} onChange={e => agendaH.change(idx, ai, 'title', e.target.value)} /></FL>
                        <FL label="Speaker / Host"><input {...inp} type="text" value={item.speaker || ''} onChange={e => agendaH.change(idx, ai, 'speaker', e.target.value)} /></FL>
                        <FL label="Location / Hall"><input {...inp} type="text" value={item.location || ''} onChange={e => agendaH.change(idx, ai, 'location', e.target.value)} /></FL>
                        <FL label="Tag Badge"><input {...inp} type="text" value={item.tag || ''} onChange={e => agendaH.change(idx, ai, 'tag', e.target.value)} placeholder="Keynote, Panel, Workshop..." /></FL>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                            <button type="button" onClick={() => agendaH.duplicate(idx, ai)} style={{ ...btnSmall, background: 'var(--accent-gold-subtle)', color: ACCENT, border: '1px solid var(--accent-soft-border)' }}>+ Duplicate Item</button>
                            <button type="button" onClick={() => agendaH.remove(idx, ai)} style={btnDanger}>Remove Agenda Item</button>
                        </div>
                    </div>
                ))}
            </>);

            case 'event_categories': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Explore Workshop Tracks" /></FL>
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} placeholder="From Full Stack clinics to Data Science demo days." /></FL>

                <FL label="Card Custom Colors">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <ColorInput label="Card Title Color" value={block.data.card_title_color || '#ffffff'} onChange={val => handleBlockChange(idx, 'card_title_color', val)} />
                        <ColorInput label="Card Badge Color" value={block.data.card_badge_color || '#ff0000'} onChange={val => handleBlockChange(idx, 'card_badge_color', val)} />
                        <ColorInput label="Card Badge Text Color" value={block.data.card_badge_text_color || '#ffffff'} onChange={val => handleBlockChange(idx, 'card_badge_text_color', val)} />
                    </div>
                </FL>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Event Categories</span>
                    <button type="button" onClick={() => categoryH.add(idx, { name: 'Category Name', count: '10+ Events', image: '', link: '/events' })} style={btnSmall}>+ Add Category</button>
                </div>
                {(block.data.categories || []).map((cat, ci) => (
                    <div key={ci} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <FL label="Category Name"><input {...inp} type="text" value={cat.name || ''} onChange={e => categoryH.change(idx, ci, 'name', e.target.value)} /></FL>
                        <FL label="Event Count Badge"><input {...inp} type="text" value={cat.count || ''} onChange={e => categoryH.change(idx, ci, 'count', e.target.value)} placeholder="14+ Events" /></FL>
                        <ImagePickerInput label="Category Background Image" value={cat.image || ''} onChange={val => categoryH.change(idx, ci, 'image', val)} />
                        <FL label="Link URL"><input {...inp} type="text" value={cat.link || '/events'} onChange={e => categoryH.change(idx, ci, 'link', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.4rem' }}>
                            <button type="button" onClick={() => categoryH.remove(idx, ci)} style={btnDanger}>Remove Category</button>
                        </div>
                    </div>
                ))}
            </>);

            case 'brand_guidelines': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Section Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Guideline Cards</span>
                    <button type="button" onClick={() => listHelper('items').add(idx, { number: '01', title: 'New Guideline', text: '', image: '', is_arch: false })} style={btnSmall}>+ Add Card</button>
                </div>
                {(block.data.items || []).map((item, ii) => (
                    <div key={ii} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '0.5rem' }}>
                            <FL label="Number"><input {...inp} type="text" value={item.number || ''} onChange={e => listHelper('items').change(idx, ii, 'number', e.target.value)} placeholder="01" /></FL>
                            <FL label="Title"><input {...inp} type="text" value={item.title || ''} onChange={e => listHelper('items').change(idx, ii, 'title', e.target.value)} placeholder="INTRODUCTION" /></FL>
                        </div>
                        <FL label="Body Text"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={item.text || ''} onChange={e => listHelper('items').change(idx, ii, 'text', e.target.value)} placeholder="Card description text..." /></FL>
                        <ImagePickerInput label="Optional Image" value={item.image || ''} onChange={val => listHelper('items').change(idx, ii, 'image', val)} />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.75rem', color: TEXT_MUTED }}>
                                <input type="checkbox" checked={!!item.is_arch} onChange={e => listHelper('items').change(idx, ii, 'is_arch', e.target.checked)} /> Arched Photo Shape
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.75rem', color: TEXT_MUTED }}>
                                <input type="checkbox" checked={!!item.is_palette} onChange={e => listHelper('items').change(idx, ii, 'is_palette', e.target.checked)} /> Render Color Palette
                            </label>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.75rem', color: TEXT_MUTED }}>
                                <input type="checkbox" checked={!!item.is_typography} onChange={e => listHelper('items').change(idx, ii, 'is_typography', e.target.checked)} /> Render Typography Spec
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.75rem', color: TEXT_MUTED }}>
                                <input type="checkbox" checked={!!item.is_logo_demo} onChange={e => listHelper('items').change(idx, ii, 'is_logo_demo', e.target.checked)} /> Render Logo Demo
                            </label>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                            <button type="button" onClick={() => listHelper('items').remove(idx, ii)} style={btnDanger}>Remove Card</button>
                        </div>
                    </div>
                ))}
            </>);

            case 'brand_identity_showcase': return (<>
                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>LEFT COLLATERAL PANEL</span>
                </div>
                <ImagePickerInput label="Monogram Logo Image" value={block.data.left_logo || ''} onChange={val => handleBlockChange(idx, 'left_logo', val)} />
                <FL label="Sidebar Title"><input {...inp} type="text" value={block.data.left_title || ''} onChange={e => handleBlockChange(idx, 'left_title', e.target.value)} /></FL>
                <FL label="Bold Keywords (One per line)"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={block.data.left_keywords || ''} onChange={e => handleBlockChange(idx, 'left_keywords', e.target.value)} /></FL>
                <FL label="Description Text"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={block.data.left_desc || ''} onChange={e => handleBlockChange(idx, 'left_desc', e.target.value)} /></FL>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>THE FEELING & PILLARS</span>
                </div>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.feeling_title || ''} onChange={e => handleBlockChange(idx, 'feeling_title', e.target.value)} /></FL>
                <FL label="Tags Line"><input {...inp} type="text" value={block.data.feeling_tags || ''} onChange={e => handleBlockChange(idx, 'feeling_tags', e.target.value)} /></FL>
                <FL label="Feeling Desc"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.feeling_desc || ''} onChange={e => handleBlockChange(idx, 'feeling_desc', e.target.value)} /></FL>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Brand Pillars (6 Max)</span>
                    <button type="button" onClick={() => listHelper('pillars').add(idx, { icon: 'Sparkles', title: 'PILLAR', desc: '' })} style={btnSmall}>+ Add Pillar</button>
                </div>
                {(block.data.pillars || []).map((pil, pi) => (
                    <div key={pi} style={{ ...nestedCard, padding: '0.6rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.4rem' }}>
                            <FL label="Icon">
                                <select {...inp} value={pil.icon || 'Sparkles'} onChange={e => listHelper('pillars').change(idx, pi, 'icon', e.target.value)}>
                                    {Object.keys(ICON_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                                </select>
                            </FL>
                            <FL label="Pillar Title"><input {...inp} type="text" value={pil.title || ''} onChange={e => listHelper('pillars').change(idx, pi, 'title', e.target.value)} /></FL>
                        </div>
                        <FL label="Description"><input {...inp} type="text" value={pil.desc || ''} onChange={e => listHelper('pillars').change(idx, pi, 'desc', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button type="button" onClick={() => listHelper('pillars').remove(idx, pi)} style={btnDanger}>Remove</button>
                        </div>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>VISUAL DIRECTION GALLERY</span>
                </div>
                <FL label="Gallery Title"><input {...inp} type="text" value={block.data.direction_title || ''} onChange={e => handleBlockChange(idx, 'direction_title', e.target.value)} /></FL>
                <FL label="Gallery Desc"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.direction_desc || ''} onChange={e => handleBlockChange(idx, 'direction_desc', e.target.value)} /></FL>

                {/* Images array list editor */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: TEXT_MUTED }}>Gallery Images</span>
                    <button type="button" onClick={() => listHelper('direction_images').add(idx, '')} style={btnSmall}>+ Add Image</button>
                </div>
                {(block.data.direction_images || []).map((img, ii) => (
                    <div key={ii} style={{ ...nestedCard, padding: '0.5rem' }}>
                        <ImagePickerInput label={`Image ${ii + 1}`} value={img || ''} onChange={val => listHelper('direction_images').change(idx, ii, '', val)} />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button type="button" onClick={() => listHelper('direction_images').remove(idx, ii)} style={btnDanger}>Remove</button>
                        </div>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>CARD 1: EXCELLENCE &amp; IMPACT</span>
                </div>
                <FL label="Card 1 Title"><input {...inp} type="text" value={block.data.card1_title || 'EXCELLENCE & IMPACT'} onChange={e => handleBlockChange(idx, 'card1_title', e.target.value)} /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: TEXT_MUTED }}>Impact Stats</span>
                    <button type="button" onClick={() => listHelper('impact_stats').add(idx, { icon: 'Crown', stat: '100+', label: 'Global Productions' })} style={btnSmall}>+ Add Stat</button>
                </div>
                {(block.data.impact_stats || [
                    { icon: 'Crown', stat: '100+', label: 'Global Productions' },
                    { icon: 'Award', stat: '15+', label: 'Industry Awards' },
                    { icon: 'Star', stat: '99%', label: 'Client Satisfaction' }
                ]).map((st, sti) => (
                    <div key={sti} style={{ ...nestedCard, padding: '0.5rem', marginBottom: '0.4rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.4rem' }}>
                            <FL label="Icon">
                                <select {...inp} value={st.icon || 'Crown'} onChange={e => listHelper('impact_stats').change(idx, sti, 'icon', e.target.value)}>
                                    {Object.keys(ICON_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                                </select>
                            </FL>
                            <FL label="Number/Stat"><input {...inp} type="text" value={st.stat || ''} onChange={e => listHelper('impact_stats').change(idx, sti, 'stat', e.target.value)} /></FL>
                        </div>
                        <FL label="Label"><input {...inp} type="text" value={st.label || ''} onChange={e => listHelper('impact_stats').change(idx, sti, 'label', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button type="button" onClick={() => listHelper('impact_stats').remove(idx, sti)} style={btnDanger}>Remove</button>
                        </div>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>CARD 2: STACK &amp; CAPABILITIES</span>
                </div>
                <FL label="Card 2 Title"><input {...inp} type="text" value={block.data.card2_title || 'STACK & CAPABILITIES'} onChange={e => handleBlockChange(idx, 'card2_title', e.target.value)} /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: TEXT_MUTED }}>Capability Pills</span>
                    <button type="button" onClick={() => listHelper('materials').add(idx, { icon: 'Sparkles', title: 'APIs', sub: 'REST & GraphQL' })} style={btnSmall}>+ Add Item</button>
                </div>
                {(block.data.materials || [
                    { title: 'Clean Code', sub: 'TypeScript & Python', icon: 'Sparkles' },
                    { title: 'Live Labs', sub: 'Real GitHub PRs', icon: 'Zap' },
                    { title: 'SQL Mastery', sub: 'Indexing & Tuning', icon: 'Layers' },
                    { title: 'Mentorship', sub: '1-on-1 Code Reviews', icon: 'Crown' }
                ]).map((mat, mi) => (
                    <div key={mi} style={{ ...nestedCard, padding: '0.5rem', marginBottom: '0.4rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.4rem' }}>
                            <FL label="Icon">
                                <select {...inp} value={mat.icon || 'Sparkles'} onChange={e => listHelper('materials').change(idx, mi, 'icon', e.target.value)}>
                                    {Object.keys(ICON_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                                </select>
                            </FL>
                            <FL label="Title"><input {...inp} type="text" value={mat.title || ''} onChange={e => listHelper('materials').change(idx, mi, 'title', e.target.value)} /></FL>
                        </div>
                        <FL label="Subtitle/Details"><input {...inp} type="text" value={mat.sub || ''} onChange={e => listHelper('materials').change(idx, mi, 'sub', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button type="button" onClick={() => listHelper('materials').remove(idx, mi)} style={btnDanger}>Remove</button>
                        </div>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>CARD 3: SERVICES &amp; SHOWCASE</span>
                </div>
                <FL label="Card 3 Title"><input {...inp} type="text" value={block.data.card3_title || 'SERVICES'} onChange={e => handleBlockChange(idx, 'card3_title', e.target.value)} /></FL>
                <ImagePickerInput label="Services Thumbnail Image" value={block.data.services_image || ''} onChange={val => handleBlockChange(idx, 'services_image', val)} />

                {/* Services list tags */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: TEXT_MUTED }}>List of Services</span>
                    <button type="button" onClick={() => listHelper('services_list').add(idx, '')} style={btnSmall}>+ Add Tag</button>
                </div>
                {(block.data.services_list || []).map((tag, ti) => (
                    <div key={ti} style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.35rem' }}>
                        <input {...inp} style={{ ...inp.style, flex: 1 }} type="text" value={tag || ''} onChange={e => listHelper('services_list').change(idx, ti, '', e.target.value)} />
                        <button type="button" onClick={() => listHelper('services_list').remove(idx, ti)} style={btnDanger}>X</button>
                    </div>
                ))}

                <FL label="Bottom Banner Quote"><input {...inp} type="text" value={block.data.bottom_quote || ''} onChange={e => handleBlockChange(idx, 'bottom_quote', e.target.value)} /></FL>
            </>);

            case 'brand_voice_showcase': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <FL label="Description Summary"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.desc || ''} onChange={e => handleBlockChange(idx, 'desc', e.target.value)} /></FL>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>OUR VOICE DEFINITIONS</span>
                </div>
                <FL label="Nutshell Title"><input {...inp} type="text" value={block.data.nutshell_title || ''} onChange={e => handleBlockChange(idx, 'nutshell_title', e.target.value)} /></FL>
                <FL label="Nutshell Text"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.nutshell_text || ''} onChange={e => handleBlockChange(idx, 'nutshell_text', e.target.value)} /></FL>
                <FL label="Nutshell Badge Tag"><input {...inp} type="text" value={block.data.nutshell_badge || ''} onChange={e => handleBlockChange(idx, 'nutshell_badge', e.target.value)} /></FL>

                <FL label="How We Speak Title"><input {...inp} type="text" value={block.data.how_speak_title || ''} onChange={e => handleBlockChange(idx, 'how_speak_title', e.target.value)} /></FL>
                <FL label="How We Speak Text"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.how_speak_text || ''} onChange={e => handleBlockChange(idx, 'how_speak_text', e.target.value)} /></FL>

                {/* Characteristics */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Characteristics ("Our Voice Is")</span>
                    <button type="button" onClick={() => listHelper('voice_is').add(idx, { title: 'Tag', desc: '' })} style={btnSmall}>+ Add</button>
                </div>
                {(block.data.voice_is || []).map((ch, ci) => (
                    <div key={ci} style={{ ...nestedCard, padding: '0.6rem' }}>
                        <FL label="Characteristic Name"><input {...inp} type="text" value={ch.title || ''} onChange={e => listHelper('voice_is').change(idx, ci, 'title', e.target.value)} /></FL>
                        <FL label="Description"><input {...inp} type="text" value={ch.desc || ''} onChange={e => listHelper('voice_is').change(idx, ci, 'desc', e.target.value)} /></FL>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button type="button" onClick={() => listHelper('voice_is').remove(idx, ci)} style={btnDanger}>Remove</button>
                        </div>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>COMMUNICATION RULES</span>
                </div>
                <FL label="Rules Title"><input {...inp} type="text" value={block.data.communicate_title || ''} onChange={e => handleBlockChange(idx, 'communicate_title', e.target.value)} /></FL>
                {/* Do rules checklist */}
                {(block.data.communicate_items || []).map((item, ii) => (
                    <div key={ii} style={{ ...nestedCard, padding: '0.5rem' }}>
                        <FL label="Rule Header"><input {...inp} type="text" value={item.label || ''} onChange={e => listHelper('communicate_items').change(idx, ii, 'label', e.target.value)} /></FL>
                        <FL label="Rule Details"><input {...inp} type="text" value={item.desc || ''} onChange={e => listHelper('communicate_items').change(idx, ii, 'desc', e.target.value)} /></FL>
                    </div>
                ))}

                <FL label="Avoid rules Title"><input {...inp} type="text" value={block.data.voice_not_title || ''} onChange={e => handleBlockChange(idx, 'voice_not_title', e.target.value)} /></FL>
                {/* Don't rules checklist */}
                {(block.data.voice_not_items || []).map((item, ii) => (
                    <div key={ii} style={{ ...nestedCard, padding: '0.5rem' }}>
                        <FL label="Avoid Header"><input {...inp} type="text" value={item.label || ''} onChange={e => listHelper('voice_not_items').change(idx, ii, 'label', e.target.value)} /></FL>
                        <FL label="Avoid Details"><input {...inp} type="text" value={item.desc || ''} onChange={e => listHelper('voice_not_items').change(idx, ii, 'desc', e.target.value)} /></FL>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>EXAMPLES IN ACTION TABLE</span>
                </div>
                <FL label="Table Section Title"><input {...inp} type="text" value={block.data.examples_title || ''} onChange={e => handleBlockChange(idx, 'examples_title', e.target.value)} /></FL>
                {(block.data.examples || []).map((ex, ei) => (
                    <div key={ei} style={{ ...nestedCard, padding: '0.6rem' }}>
                        <FL label="Scenario"><input {...inp} type="text" value={ex.scenario || ''} onChange={e => listHelper('examples').change(idx, ei, 'scenario', e.target.value)} /></FL>
                        <FL label="Voice Tone"><input {...inp} type="text" value={ex.voice || ''} onChange={e => listHelper('examples').change(idx, ei, 'voice', e.target.value)} /></FL>
                        <FL label="Sentence Example"><input {...inp} type="text" value={ex.example || ''} onChange={e => listHelper('examples').change(idx, ei, 'example', e.target.value)} /></FL>
                        <FL label="Why It Works"><input {...inp} type="text" value={ex.why || ''} onChange={e => listHelper('examples').change(idx, ei, 'why', e.target.value)} /></FL>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>BOTTOM CALLOUTS</span>
                </div>
                <FL label="Key Principles Title"><input {...inp} type="text" value={block.data.principles_title || ''} onChange={e => handleBlockChange(idx, 'principles_title', e.target.value)} /></FL>
                {(block.data.principles || []).map((pr, pi) => (
                    <div key={pi} style={{ ...nestedCard, padding: '0.5rem' }}>
                        <FL label="Principle Title"><input {...inp} type="text" value={pr.title || ''} onChange={e => listHelper('principles').change(idx, pi, 'title', e.target.value)} /></FL>
                        <FL label="Principle Desc"><input {...inp} type="text" value={pr.desc || ''} onChange={e => listHelper('principles').change(idx, pi, 'desc', e.target.value)} /></FL>
                    </div>
                ))}
                <FL label="Bottom Quote"><input {...inp} type="text" value={block.data.quote_text || ''} onChange={e => handleBlockChange(idx, 'quote_text', e.target.value)} /></FL>
                <FL label="Bottom Subquote"><input {...inp} type="text" value={block.data.quote_sub || ''} onChange={e => handleBlockChange(idx, 'quote_sub', e.target.value)} /></FL>
            </>);

            case 'brand_mockups_grid': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Section Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Mockup Items</span>
                    <button type="button" onClick={() => listHelper('items').add(idx, { title: 'New Mockup', image: '' })} style={btnSmall}>+ Add Mockup</button>
                </div>
                {(block.data.items || []).map((item, ii) => (
                    <div key={ii} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <FL label="Mockup Title"><input {...inp} type="text" value={item.title || ''} onChange={e => listHelper('items').change(idx, ii, 'title', e.target.value)} /></FL>
                        <ImagePickerInput label="Mockup Image" value={item.image || ''} onChange={val => listHelper('items').change(idx, ii, 'image', val)} />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button type="button" onClick={() => listHelper('items').remove(idx, ii)} style={btnDanger}>Remove Mockup</button>
                        </div>
                    </div>
                ))}
            </>);

            case 'brand_story_quadrants': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Section Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <FL label="Description Text"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={block.data.desc || ''} onChange={e => handleBlockChange(idx, 'desc', e.target.value)} /></FL>
                <ImagePickerInput label="Top Featured Image" value={block.data.top_image || ''} onChange={val => handleBlockChange(idx, 'top_image', val)} />

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>QUADRANT 1: WHO WE ARE</span>
                </div>
                <FL label="Q1 Title"><input {...inp} type="text" value={block.data.q1_title || ''} onChange={e => handleBlockChange(idx, 'q1_title', e.target.value)} /></FL>
                <FL label="Q1 Body Text"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={block.data.q1_text || ''} onChange={e => handleBlockChange(idx, 'q1_text', e.target.value)} /></FL>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>QUADRANT 2: WHAT WE DO</span>
                </div>
                <FL label="Q2 Title"><input {...inp} type="text" value={block.data.q2_title || ''} onChange={e => handleBlockChange(idx, 'q2_title', e.target.value)} /></FL>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: TEXT_MUTED }}>Services List</span>
                    <button type="button" onClick={() => listHelper('q2_items').add(idx, '')} style={btnSmall}>+ Add Service</button>
                </div>
                {(block.data.q2_items || []).map((item, ii) => (
                    <div key={ii} style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.35rem' }}>
                        <input {...inp} style={{ ...inp.style, flex: 1 }} type="text" value={item || ''} onChange={e => listHelper('q2_items').change(idx, ii, '', e.target.value)} />
                        <button type="button" onClick={() => listHelper('q2_items').remove(idx, ii)} style={btnDanger}>X</button>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>QUADRANT 3: MISSION & VISION</span>
                </div>
                <FL label="Mission Title"><input {...inp} type="text" value={block.data.q3_title || ''} onChange={e => handleBlockChange(idx, 'q3_title', e.target.value)} /></FL>
                <FL label="Mission Body"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.q3_text || ''} onChange={e => handleBlockChange(idx, 'q3_text', e.target.value)} /></FL>
                <FL label="Vision Title"><input {...inp} type="text" value={block.data.q3_sub_title || ''} onChange={e => handleBlockChange(idx, 'q3_sub_title', e.target.value)} /></FL>
                <FL label="Vision Body"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.q3_sub_text || ''} onChange={e => handleBlockChange(idx, 'q3_sub_text', e.target.value)} /></FL>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>QUADRANT 4: DIFFERENTIATORS</span>
                </div>
                <FL label="Q4 Title"><input {...inp} type="text" value={block.data.q4_title || ''} onChange={e => handleBlockChange(idx, 'q4_title', e.target.value)} /></FL>
                {(block.data.q4_items || []).map((diff, ii) => (
                    <div key={ii} style={{ ...nestedCard, padding: '0.5rem' }}>
                        <FL label="Feature Label"><input {...inp} type="text" value={diff.label || ''} onChange={e => listHelper('q4_items').change(idx, ii, 'label', e.target.value)} /></FL>
                        <FL label="Description"><input {...inp} type="text" value={diff.desc || ''} onChange={e => listHelper('q4_items').change(idx, ii, 'desc', e.target.value)} /></FL>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>FOOTER CREDITS</span>
                </div>
                <FL label="Left Text"><input {...inp} type="text" value={block.data.footer_left || ''} onChange={e => handleBlockChange(idx, 'footer_left', e.target.value)} /></FL>
                <FL label="Right Text"><input {...inp} type="text" value={block.data.footer_right || ''} onChange={e => handleBlockChange(idx, 'footer_right', e.target.value)} /></FL>
            </>);

            case 'instagram_grid': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Section Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>GRID CELLS (3×3 = 9 total)</span>
                </div>
                {(block.data.cells || []).map((cell, ci) => (
                    <div key={ci} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <div style={{ fontSize: '0.65rem', color: ACCENT, fontWeight: 700, marginBottom: '0.4rem' }}>CELL {ci + 1}</div>
                        <FL label="Cell Type">
                            <select {...inp} value={cell.type || 'image'} onChange={e => listHelper('cells').change(idx, ci, 'type', e.target.value)}>
                                <option value="image">Photo Image</option>
                                <option value="quote">Quote Text Card</option>
                                <option value="text">Brand Text Card</option>
                                <option value="text_dark">Dark Text Card</option>
                                <option value="logo">Logo Center Card</option>
                            </select>
                        </FL>
                        {(cell.type === 'image') && <ImagePickerInput label="Image URL" value={cell.image || ''} onChange={val => listHelper('cells').change(idx, ci, 'image', val)} />}
                        {(cell.type === 'quote' || cell.type === 'text' || cell.type === 'text_dark') && <>
                            <FL label="Label / Tag"><input {...inp} type="text" value={cell.label || ''} onChange={e => listHelper('cells').change(idx, ci, 'label', e.target.value)} /></FL>
                            <FL label="Main Text"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={cell.text || ''} onChange={e => listHelper('cells').change(idx, ci, 'text', e.target.value)} /></FL>
                        </>}
                        {(cell.type !== 'image') && <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <ColorInput label="Background" value={cell.bg_color || '#161107'} onChange={val => listHelper('cells').change(idx, ci, 'bg_color', val)} />
                            <ColorInput label="Text Color" value={cell.text_color || '#fcfbfa'} onChange={val => listHelper('cells').change(idx, ci, 'text_color', val)} />
                        </div>}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                            <button type="button" onClick={() => listHelper('cells').remove(idx, ci)} style={btnDanger}>Remove Cell</button>
                        </div>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('cells').add(idx, { type: 'image', image: '', caption: '' })} style={{ ...btnSmall, width: '100%', marginTop: '0.5rem', padding: '0.4rem' }}>+ Add Cell</button>
            </>);

            case 'presentation_slide': return (<>
                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>BRAND IDENTITY</span>
                </div>
                <FL label="Brand Name"><input {...inp} type="text" value={block.data.brand_name || ''} onChange={e => handleBlockChange(idx, 'brand_name', e.target.value)} /></FL>
                <FL label="Brand Tagline"><input {...inp} type="text" value={block.data.brand_tagline || ''} onChange={e => handleBlockChange(idx, 'brand_tagline', e.target.value)} /></FL>
                <FL label="Website URL"><input {...inp} type="text" value={block.data.website || ''} onChange={e => handleBlockChange(idx, 'website', e.target.value)} /></FL>
                <ImagePickerInput label="Hero / Feature Image" value={block.data.hero_image || ''} onChange={val => handleBlockChange(idx, 'hero_image', val)} />

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>SLIDE CONTENT</span>
                </div>
                <FL label="Slide Label"><input {...inp} type="text" value={block.data.slide_label || ''} onChange={e => handleBlockChange(idx, 'slide_label', e.target.value)} /></FL>
                <FL label="Slide Title"><input {...inp} type="text" value={block.data.slide_title || ''} onChange={e => handleBlockChange(idx, 'slide_title', e.target.value)} /></FL>
                <FL label="Slide Subtitle"><input {...inp} type="text" value={block.data.slide_subtitle || ''} onChange={e => handleBlockChange(idx, 'slide_subtitle', e.target.value)} /></FL>
                <FL label="Mission Title"><input {...inp} type="text" value={block.data.mission_title || ''} onChange={e => handleBlockChange(idx, 'mission_title', e.target.value)} /></FL>
                <FL label="Mission Text"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.mission_text || ''} onChange={e => handleBlockChange(idx, 'mission_text', e.target.value)} /></FL>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>STATISTICS COUNTERS & ALIGNMENT</span>
                </div>
                <FL label="Stats Strip Alignment">
                    <select {...inp} value={block.data.stats_align || 'space-between'} onChange={e => handleBlockChange(idx, 'stats_align', e.target.value)}>
                        <option value="space-between">Space Between (Distributed Across Width)</option>
                        <option value="left">Left Aligned</option>
                        <option value="center">Center Aligned</option>
                        <option value="right">Right Aligned</option>
                    </select>
                </FL>
                <FL label="Stats Text Alignment">
                    <select {...inp} value={block.data.stats_text_align || 'left'} onChange={e => handleBlockChange(idx, 'stats_text_align', e.target.value)}>
                        <option value="left">Left Aligned</option>
                        <option value="center">Center Aligned</option>
                        <option value="right">Right Aligned</option>
                    </select>
                </FL>
                {(block.data.stats || []).map((stat, si) => (
                    <div key={si} style={{ ...nestedCard, padding: '0.6rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.5rem' }}>
                            <FL label="Number"><input {...inp} type="text" value={stat.number || ''} onChange={e => listHelper('stats').change(idx, si, 'number', e.target.value)} /></FL>
                            <FL label="Label"><input {...inp} type="text" value={stat.label || ''} onChange={e => listHelper('stats').change(idx, si, 'label', e.target.value)} /></FL>
                        </div>
                    </div>
                ))}

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>WHAT WE DO LIST</span>
                </div>
                <FL label="What We Do Title"><input {...inp} type="text" value={block.data.what_we_do_title || ''} onChange={e => handleBlockChange(idx, 'what_we_do_title', e.target.value)} /></FL>
                {(block.data.what_we_do_items || []).map((item, ii) => (
                    <div key={ii} style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.35rem' }}>
                        <input {...inp} style={{ ...inp.style, flex: 1 }} type="text" value={item || ''} onChange={e => listHelper('what_we_do_items').change(idx, ii, '', e.target.value)} />
                        <button type="button" onClick={() => listHelper('what_we_do_items').remove(idx, ii)} style={btnDanger}>X</button>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('what_we_do_items').add(idx, '')} style={{ ...btnSmall, marginTop: '0.25rem' }}>+ Add Item</button>
            </>);

            case 'project_proposal': return (<>
                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>PROPOSAL COVER</span>
                </div>
                <FL label="Badge Label"><input {...inp} type="text" value={block.data.label || ''} onChange={e => handleBlockChange(idx, 'label', e.target.value)} /></FL>
                <FL label="Proposal Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Prepared For (Subtitle)"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <ImagePickerInput label="Cover / Hero Image" value={block.data.hero_image || ''} onChange={val => handleBlockChange(idx, 'hero_image', val)} />

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>TABLE OF CONTENTS</span>
                </div>
                <FL label="TOC Title"><input {...inp} type="text" value={block.data.toc_title || ''} onChange={e => handleBlockChange(idx, 'toc_title', e.target.value)} /></FL>
                {(block.data.toc_items || []).map((item, ii) => (
                    <div key={ii} style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.35rem' }}>
                        <input {...inp} style={{ ...inp.style, flex: 1 }} type="text" value={item || ''} onChange={e => listHelper('toc_items').change(idx, ii, '', e.target.value)} />
                        <button type="button" onClick={() => listHelper('toc_items').remove(idx, ii)} style={btnDanger}>X</button>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('toc_items').add(idx, '')} style={{ ...btnSmall, marginTop: '0.25rem' }}>+ Add Item</button>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>OUR APPROACH STEPS</span>
                </div>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.approach_title || ''} onChange={e => handleBlockChange(idx, 'approach_title', e.target.value)} /></FL>
                <FL label="Section Text"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.approach_text || ''} onChange={e => handleBlockChange(idx, 'approach_text', e.target.value)} /></FL>
                {(block.data.approach_steps || []).map((step, si) => (
                    <div key={si} style={{ ...nestedCard, padding: '0.6rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.4rem' }}>
                            <FL label="Icon">
                                <select {...inp} value={step.icon || 'Sparkles'} onChange={e => listHelper('approach_steps').change(idx, si, 'icon', e.target.value)}>
                                    {Object.keys(ICON_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                                </select>
                            </FL>
                            <FL label="Step Label"><input {...inp} type="text" value={step.label || ''} onChange={e => listHelper('approach_steps').change(idx, si, 'label', e.target.value)} /></FL>
                        </div>
                        <FL label="Description"><input {...inp} type="text" value={step.desc || ''} onChange={e => listHelper('approach_steps').change(idx, si, 'desc', e.target.value)} /></FL>
                    </div>
                ))}
            </>);

            case 'email_signature': return (<>
                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>BRAND SIDE</span>
                </div>
                <FL label="Brand Name"><input {...inp} type="text" value={block.data.brand_name || ''} onChange={e => handleBlockChange(idx, 'brand_name', e.target.value)} /></FL>
                <FL label="Brand Tagline"><input {...inp} type="text" value={block.data.brand_tagline || ''} onChange={e => handleBlockChange(idx, 'brand_tagline', e.target.value)} /></FL>
                <ImagePickerInput label="Logo Image" value={block.data.logo_image || ''} onChange={val => handleBlockChange(idx, 'logo_image', val)} />

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>CONTACT PERSON</span>
                </div>
                <FL label="Full Name"><input {...inp} type="text" value={block.data.person_name || ''} onChange={e => handleBlockChange(idx, 'person_name', e.target.value)} /></FL>
                <FL label="Role / Title"><input {...inp} type="text" value={block.data.person_role || ''} onChange={e => handleBlockChange(idx, 'person_role', e.target.value)} /></FL>
                <FL label="Phone"><input {...inp} type="text" value={block.data.phone || ''} onChange={e => handleBlockChange(idx, 'phone', e.target.value)} /></FL>
                <FL label="Email"><input {...inp} type="email" value={block.data.email || ''} onChange={e => handleBlockChange(idx, 'email', e.target.value)} /></FL>
                <FL label="Website"><input {...inp} type="text" value={block.data.website || ''} onChange={e => handleBlockChange(idx, 'website', e.target.value)} /></FL>
                <FL label="Location"><input {...inp} type="text" value={block.data.location || ''} onChange={e => handleBlockChange(idx, 'location', e.target.value)} /></FL>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>SOCIAL LINKS</span>
                </div>
                {(block.data.social_links || []).map((link, li) => (
                    <div key={li} style={{ ...nestedCard, padding: '0.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.4rem' }}>
                            <FL label="Platform"><input {...inp} type="text" value={link.platform || ''} onChange={e => listHelper('social_links').change(idx, li, 'platform', e.target.value)} /></FL>
                            <FL label="URL"><input {...inp} type="text" value={link.url || ''} onChange={e => listHelper('social_links').change(idx, li, 'url', e.target.value)} /></FL>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button type="button" onClick={() => listHelper('social_links').remove(idx, li)} style={btnDanger}>Remove</button>
                        </div>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('social_links').add(idx, { platform: 'Instagram', url: '' })} style={{ ...btnSmall, marginTop: '0.25rem' }}>+ Add Link</button>
            </>);

            case 'portfolio_selected_work': return (<>
                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>PORTFOLIO COVER</span>
                </div>
                <FL label="Cover Badge"><input {...inp} type="text" value={block.data.cover_label || ''} onChange={e => handleBlockChange(idx, 'cover_label', e.target.value)} /></FL>
                <FL label="Cover Title"><input {...inp} type="text" value={block.data.cover_title || ''} onChange={e => handleBlockChange(idx, 'cover_title', e.target.value)} /></FL>
                <FL label="Brand Name"><input {...inp} type="text" value={block.data.brand_name || ''} onChange={e => handleBlockChange(idx, 'brand_name', e.target.value)} /></FL>
                <ImagePickerInput label="Cover Image" value={block.data.cover_image || ''} onChange={val => handleBlockChange(idx, 'cover_image', val)} />
                <FL label="About Title"><input {...inp} type="text" value={block.data.about_title || ''} onChange={e => handleBlockChange(idx, 'about_title', e.target.value)} /></FL>
                <FL label="About Text"><textarea {...inp} style={{ ...inp.style, minHeight: '80px' }} value={block.data.about_text || ''} onChange={e => handleBlockChange(idx, 'about_text', e.target.value)} /></FL>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>FEATURED PROJECTS</span>
                </div>
                <FL label="Featured Section Title"><input {...inp} type="text" value={block.data.featured_title || ''} onChange={e => handleBlockChange(idx, 'featured_title', e.target.value)} /></FL>
                {(block.data.projects || []).map((proj, pi) => (
                    <div key={pi} style={{ ...nestedCard, padding: '0.75rem' }}>
                        <FL label="Project Title"><input {...inp} type="text" value={proj.title || ''} onChange={e => listHelper('projects').change(idx, pi, 'title', e.target.value)} /></FL>
                        <FL label="Category"><input {...inp} type="text" value={proj.category || ''} onChange={e => listHelper('projects').change(idx, pi, 'category', e.target.value)} /></FL>
                        <ImagePickerInput label="Project Image" value={proj.image || ''} onChange={val => listHelper('projects').change(idx, pi, 'image', val)} />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.4rem' }}>
                            <button type="button" onClick={() => listHelper('projects').remove(idx, pi)} style={btnDanger}>Remove</button>
                        </div>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('projects').add(idx, { title: 'New Project', category: '', image: '' })} style={{ ...btnSmall, marginTop: '0.25rem' }}>+ Add Project</button>

                <div style={{ padding: '0.5rem 0', borderBottom: '1px solid #333', marginBottom: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ACCENT }}>PROJECT HIGHLIGHT</span>
                </div>
                <FL label="Highlight Title"><input {...inp} type="text" value={block.data.highlight_title || ''} onChange={e => handleBlockChange(idx, 'highlight_title', e.target.value)} /></FL>
                <FL label="Challenge"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.highlight_challenge || ''} onChange={e => handleBlockChange(idx, 'highlight_challenge', e.target.value)} /></FL>
                <FL label="Approach"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.highlight_approach || ''} onChange={e => handleBlockChange(idx, 'highlight_approach', e.target.value)} /></FL>
                <FL label="Result"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.highlight_result || ''} onChange={e => handleBlockChange(idx, 'highlight_result', e.target.value)} /></FL>
                <ImagePickerInput label="Highlight Image" value={block.data.highlight_image || ''} onChange={val => handleBlockChange(idx, 'highlight_image', val)} />
                {(block.data.highlight_stats || []).map((stat, si) => (
                    <div key={si} style={{ ...nestedCard, padding: '0.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.5rem' }}>
                            <FL label="Number"><input {...inp} type="text" value={stat.number || ''} onChange={e => listHelper('highlight_stats').change(idx, si, 'number', e.target.value)} /></FL>
                            <FL label="Label"><input {...inp} type="text" value={stat.label || ''} onChange={e => listHelper('highlight_stats').change(idx, si, 'label', e.target.value)} /></FL>
                        </div>
                    </div>
                ))}
                <FL label="Thank You Message"><input {...inp} type="text" value={block.data.thankyou_title || ''} onChange={e => handleBlockChange(idx, 'thankyou_title', e.target.value)} /></FL>
            </>);

            case 'lms_hero_portal': return (<>
                <FL label="Eyebrow Badge"><input {...inp} type="text" value={block.data.badge || ''} onChange={e => handleBlockChange(idx, 'badge', e.target.value)} placeholder={`${siteName} LMS • COHORT 2026`} /></FL>
                <FL label="Headline"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '60px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <FL label="Value Highlights (one per line)">
                    <textarea
                        {...inp}
                        style={{ ...inp.style, minHeight: '72px' }}
                        value={(block.data.bullets || []).join('\n')}
                        onChange={e => handleBlockChange(idx, 'bullets', e.target.value.split('\n'))}
                        placeholder="Interactive Lesson Player&#10;Mentor Code Reviews&#10;Verified Certificates"
                    />
                </FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label="Primary CTA Text"><input {...inp} type="text" value={block.data.primary_cta_text || ''} onChange={e => handleBlockChange(idx, 'primary_cta_text', e.target.value)} /></FL>
                    <FL label="Primary CTA Action">
                        <select {...inp} value={block.data.primary_cta_action || 'link'} onChange={e => handleBlockChange(idx, 'primary_cta_action', e.target.value)}>
                            <option value="link">Navigate to URL</option>
                            <option value="enroll_modal">Open Course Enroll Modal</option>
                        </select>
                    </FL>
                </div>
                {block.data.primary_cta_action !== 'enroll_modal' && (
                    <FL label="Primary CTA URL"><input {...inp} type="text" value={block.data.primary_cta_url || ''} onChange={e => handleBlockChange(idx, 'primary_cta_url', e.target.value)} placeholder="/programs" /></FL>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label="Secondary CTA Text"><input {...inp} type="text" value={block.data.secondary_cta_text || ''} onChange={e => handleBlockChange(idx, 'secondary_cta_text', e.target.value)} /></FL>
                    <FL label="Secondary CTA URL"><input {...inp} type="text" value={block.data.secondary_cta_url || ''} onChange={e => handleBlockChange(idx, 'secondary_cta_url', e.target.value)} placeholder="/login" /></FL>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label="Preview Card Course Slug (Optional)"><input {...inp} type="text" value={block.data.preview_course_slug || ''} onChange={e => handleBlockChange(idx, 'preview_course_slug', e.target.value)} placeholder="Auto first course" /></FL>
                    <FL label="Preview Card Title Override"><input {...inp} type="text" value={block.data.preview_title || ''} onChange={e => handleBlockChange(idx, 'preview_title', e.target.value)} /></FL>
                </div>
                <FL label="Preview Card Enroll Button Text"><input {...inp} type="text" value={block.data.preview_cta_text || ''} onChange={e => handleBlockChange(idx, 'preview_cta_text', e.target.value)} /></FL>
            </>);

            case 'lms_student_journey': return (<>
                <FL label="Eyebrow Badge"><input {...inp} type="text" value={block.data.badge || ''} onChange={e => handleBlockChange(idx, 'badge', e.target.value)} placeholder="HOW THE LMS WORKS" /></FL>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '55px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                {(block.data.steps || []).map((st, si) => (
                    <div key={si} style={nestedCard}>
                        <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr', gap: '0.5rem' }}>
                            <FL label="Step #"><input {...inp} type="text" value={st.step || ''} onChange={e => listHelper('steps').change(idx, si, 'step', e.target.value)} /></FL>
                            <FL label="Phase Badge"><input {...inp} type="text" value={st.badge || ''} onChange={e => listHelper('steps').change(idx, si, 'badge', e.target.value)} /></FL>
                            <FL label="Step Title"><input {...inp} type="text" value={st.title || ''} onChange={e => listHelper('steps').change(idx, si, 'title', e.target.value)} /></FL>
                        </div>
                        <FL label="Step Summary"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={st.summary || ''} onChange={e => listHelper('steps').change(idx, si, 'summary', e.target.value)} /></FL>
                        <FL label="Highlights (comma separated)"><input {...inp} type="text" value={st.highlights || ''} onChange={e => listHelper('steps').change(idx, si, 'highlights', e.target.value)} /></FL>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                            <FL label="CTA Label"><input {...inp} type="text" value={st.cta_text || ''} onChange={e => listHelper('steps').change(idx, si, 'cta_text', e.target.value)} /></FL>
                            <FL label="CTA Mode">
                                <select {...inp} value={st.cta_action || 'link'} onChange={e => listHelper('steps').change(idx, si, 'cta_action', e.target.value)}>
                                    <option value="link">Link URL</option>
                                    <option value="enroll_modal">Enroll Modal</option>
                                </select>
                            </FL>
                            <FL label="CTA URL"><input {...inp} type="text" value={st.cta_url || ''} onChange={e => listHelper('steps').change(idx, si, 'cta_url', e.target.value)} /></FL>
                        </div>
                        <button type="button" onClick={() => listHelper('steps').remove(idx, si)} style={btnDanger}>Remove Step</button>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('steps').add(idx, { step: `0${(block.data.steps || []).length + 1}`, badge: 'New Phase', title: 'New LMS Milestone', summary: 'Describe this stage in the student journey.', highlights: 'Milestone checklist item', cta_text: 'Learn More', cta_url: '/programs' })} style={btnSmall}>+ Add Journey Step</button>
            </>);

            case 'lms_courses_grid': return (<>
                <FL label="Eyebrow Badge"><input {...inp} type="text" value={block.data.badge || ''} onChange={e => handleBlockChange(idx, 'badge', e.target.value)} placeholder="LIVE COHORT TRACKS" /></FL>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label="Max Courses"><input {...inp} type="number" min="1" max="12" value={block.data.limit || 4} onChange={e => handleBlockChange(idx, 'limit', parseInt(e.target.value, 10) || 4)} /></FL>
                    <FL label="Category Filter"><input {...inp} type="text" value={block.data.category_filter || ''} onChange={e => handleBlockChange(idx, 'category_filter', e.target.value)} placeholder="All or e.g. Data Science" /></FL>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.76rem', color: '#ccc', marginTop: '0.35rem' }}>
                    <input type="checkbox" checked={block.data.show_filters !== false} onChange={e => handleBlockChange(idx, 'show_filters', e.target.checked)} /> Show Live Category Filter Pills
                </label>
            </>);

            case 'lms_learning_tracks': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                {(block.data.tracks || []).map((tr, ti) => (
                    <div key={ti} style={nestedCard}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <FL label="Track Name"><input {...inp} type="text" value={tr.name || ''} onChange={e => listHelper('tracks').change(idx, ti, 'name', e.target.value)} /></FL>
                            <FL label="Resource Slug"><input {...inp} type="text" value={tr.slug || ''} onChange={e => listHelper('tracks').change(idx, ti, 'slug', e.target.value)} placeholder="python" /></FL>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.5rem' }}>
                            <FL label="Tagline"><input {...inp} type="text" value={tr.tag || ''} onChange={e => listHelper('tracks').change(idx, ti, 'tag', e.target.value)} /></FL>
                            <FL label="Labs Count"><input {...inp} type="text" value={tr.lessons || ''} onChange={e => listHelper('tracks').change(idx, ti, 'lessons', e.target.value)} /></FL>
                        </div>
                        <button type="button" onClick={() => listHelper('tracks').remove(idx, ti)} style={btnDanger}>Remove Track</button>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('tracks').add(idx, { name: 'New Track', slug: 'python', tag: 'Hands-on exercises', lessons: '12 Labs' })} style={btnSmall}>+ Add Track</button>
            </>);

            case 'mentor_team_grid': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                {(block.data.mentors || []).map((m, mi) => (
                    <div key={mi} style={nestedCard}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <FL label="Mentor Name"><input {...inp} type="text" value={m.name || ''} onChange={e => listHelper('mentors').change(idx, mi, 'name', e.target.value)} /></FL>
                            <FL label="Role"><input {...inp} type="text" value={m.role || ''} onChange={e => listHelper('mentors').change(idx, mi, 'role', e.target.value)} /></FL>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <FL label="Background / Exp"><input {...inp} type="text" value={m.company || ''} onChange={e => listHelper('mentors').change(idx, mi, 'company', e.target.value)} /></FL>
                            <FL label="Specialties"><input {...inp} type="text" value={m.specialties || ''} onChange={e => listHelper('mentors').change(idx, mi, 'specialties', e.target.value)} /></FL>
                        </div>
                        <FL label="Bio"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={m.bio || ''} onChange={e => listHelper('mentors').change(idx, mi, 'bio', e.target.value)} /></FL>
                        <ImagePickerInput label="Avatar URL (Optional)" value={m.avatar || ''} onChange={val => listHelper('mentors').change(idx, mi, 'avatar', val)} />
                        <button type="button" onClick={() => listHelper('mentors').remove(idx, mi)} style={btnDanger}>Remove Mentor</button>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('mentors').add(idx, { name: 'New Mentor', role: 'Senior Engineer', company: '10 Yrs Exp', specialties: 'React, SQL', bio: 'Mentors cohorts and reviews code.' })} style={btnSmall}>+ Add Mentor</button>
            </>);

            case 'curriculum_modules': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                {(block.data.modules || []).map((mod, mi) => (
                    <div key={mi} style={nestedCard}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.5rem' }}>
                            <FL label="Weeks / Sprint"><input {...inp} type="text" value={mod.week || ''} onChange={e => listHelper('modules').change(idx, mi, 'week', e.target.value)} /></FL>
                            <FL label="Module Title"><input {...inp} type="text" value={mod.title || ''} onChange={e => listHelper('modules').change(idx, mi, 'title', e.target.value)} /></FL>
                        </div>
                        <FL label="Key Topics"><textarea {...inp} style={{ ...inp.style, minHeight: '45px' }} value={mod.topics || ''} onChange={e => listHelper('modules').change(idx, mi, 'topics', e.target.value)} /></FL>
                        <FL label="Capstone Deliverable"><input {...inp} type="text" value={mod.deliverable || ''} onChange={e => listHelper('modules').change(idx, mi, 'deliverable', e.target.value)} /></FL>
                        <button type="button" onClick={() => listHelper('modules').remove(idx, mi)} style={btnDanger}>Remove Module</button>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('modules').add(idx, { week: 'Weeks 1–4', title: 'New Module', topics: 'Core architecture topics', deliverable: 'Production Lab' })} style={btnSmall}>+ Add Module</button>
            </>);

            case 'scholarship_plans': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                {(block.data.tiers || []).map((tier, ti) => (
                    <div key={ti} style={nestedCard}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <FL label="Plan Name"><input {...inp} type="text" value={tier.name || ''} onChange={e => listHelper('tiers').change(idx, ti, 'name', e.target.value)} /></FL>
                            <FL label="Badge"><input {...inp} type="text" value={tier.badge || ''} onChange={e => listHelper('tiers').change(idx, ti, 'badge', e.target.value)} /></FL>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <FL label="Price"><input {...inp} type="text" value={tier.price || ''} onChange={e => listHelper('tiers').change(idx, ti, 'price', e.target.value)} /></FL>
                            <FL label="Billing Note"><input {...inp} type="text" value={tier.period || ''} onChange={e => listHelper('tiers').change(idx, ti, 'period', e.target.value)} /></FL>
                        </div>
                        <FL label="Features (comma separated)"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={tier.features || ''} onChange={e => listHelper('tiers').change(idx, ti, 'features', e.target.value)} /></FL>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <FL label="CTA Label"><input {...inp} type="text" value={tier.cta_text || ''} onChange={e => listHelper('tiers').change(idx, ti, 'cta_text', e.target.value)} /></FL>
                            <FL label="CTA URL"><input {...inp} type="text" value={tier.cta_url || ''} onChange={e => listHelper('tiers').change(idx, ti, 'cta_url', e.target.value)} /></FL>
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#ccc', marginBottom: '0.5rem' }}>
                            <input type="checkbox" checked={Boolean(tier.highlighted)} onChange={e => listHelper('tiers').change(idx, ti, 'highlighted', e.target.checked)} /> Highlight Featured Plan
                        </label>
                        <button type="button" onClick={() => listHelper('tiers').remove(idx, ti)} style={btnDanger}>Remove Plan</button>
                    </div>
                ))}
                <button type="button" onClick={() => listHelper('tiers').add(idx, { name: 'New Plan', badge: 'Cohort 2026', price: '$2,900', period: 'installment plan', highlighted: false, features: 'Live classes, Career coaching', cta_text: 'Apply Now', cta_url: '/contact' })} style={btnSmall}>+ Add Plan</button>
            </>);

            case 'blog_posts_feed': return (<>
                <FL label="Section Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Subtitle"><input {...inp} type="text" value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label="Max Articles"><input {...inp} type="number" min="1" max="12" value={block.data.limit || 3} onChange={e => handleBlockChange(idx, 'limit', parseInt(e.target.value, 10) || 3)} /></FL>
                    <FL label="Category Filter"><input {...inp} type="text" value={block.data.category_filter || ''} onChange={e => handleBlockChange(idx, 'category_filter', e.target.value)} placeholder="All categories" /></FL>
                </div>
            </>);

            case 'program_spotlight': return (<>
                <FL label="Badge Text"><input {...inp} type="text" value={block.data.badge || ''} onChange={e => handleBlockChange(idx, 'badge', e.target.value)} placeholder="CURRICULUM SYLLABUS" /></FL>
                <FL label="Title Override (Leave blank for Course Title)"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} /></FL>
                <FL label="Description Override"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.subtitle || ''} onChange={e => handleBlockChange(idx, 'subtitle', e.target.value)} /></FL>
                <FL label="Specific Course Program (Blank = Auto / Show All)">
                    <select {...inp} value={block.data.course_slug || ''} onChange={e => handleBlockChange(idx, 'course_slug', e.target.value)}>
                        <option value="">Auto-show all published LMS courses</option>
                        {courses.map(c => <option key={c.id} value={c.slug}>{c.title} ({c.slug})</option>)}
                    </select>
                </FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label="Primary CTA Text"><input {...inp} type="text" value={block.data.cta_text || ''} onChange={e => handleBlockChange(idx, 'cta_text', e.target.value)} /></FL>
                    <FL label="Primary CTA URL"><input {...inp} type="text" value={block.data.cta_url || ''} onChange={e => handleBlockChange(idx, 'cta_url', e.target.value)} /></FL>
                </div>
            </>);

            case 'learning_resource_lab': return (<>
                <FL label="Spotlight Badge"><input {...inp} type="text" value={block.data.badge || ''} onChange={e => handleBlockChange(idx, 'badge', e.target.value)} placeholder="PYTHON TRACK SPOTLIGHT" /></FL>
                <FL label="Spotlight Title"><input {...inp} type="text" value={block.data.title || ''} onChange={e => handleBlockChange(idx, 'title', e.target.value)} placeholder="Practical Python Patterns" /></FL>
                <FL label="Summary Copy"><textarea {...inp} style={{ ...inp.style, minHeight: '50px' }} value={block.data.summary || ''} onChange={e => handleBlockChange(idx, 'summary', e.target.value)} /></FL>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label="Track Slug">
                        <select {...inp} value={block.data.topic_slug || 'python'} onChange={e => handleBlockChange(idx, 'topic_slug', e.target.value)}>
                            <option value="python">Python</option>
                            <option value="javascript">JavaScript</option>
                            <option value="react">React</option>
                            <option value="java">Java</option>
                            <option value="sql">SQL</option>
                            <option value="data-science">Data Science</option>
                        </select>
                    </FL>
                    <FL label="Materials Filter Topic (Blank = Auto)">
                        <input {...inp} type="text" value={block.data.topic_filter || ''} onChange={e => handleBlockChange(idx, 'topic_filter', e.target.value)} placeholder="e.g. Python" />
                    </FL>
                </div>
                <FL label="Code Snippet Override"><textarea {...inp} style={{ ...inp.style, minHeight: '90px', fontFamily: 'monospace', fontSize: '0.76rem' }} value={block.data.code_snippet || ''} onChange={e => handleBlockChange(idx, 'code_snippet', e.target.value)} placeholder="Leave empty for built-in track code snippet" /></FL>
                <FL label="Materials Section Heading"><input {...inp} type="text" value={block.data.materials_heading || ''} onChange={e => handleBlockChange(idx, 'materials_heading', e.target.value)} /></FL>
            </>);

            default: return null;
        }
    };


    const renderStyleForm = (block, idx) => {
        const s = block.data.styles || {};
        return (<>
            <FL label="Text Alignment">
                <div style={{ display: 'flex', gap: '4px' }}>
                    {['left', 'center', 'right'].map(a => (
                        <button key={a} type="button" onClick={() => handleStyleChange(idx, 'align', a)} style={{ flex: 1, padding: '0.35rem', fontSize: '0.7rem', textTransform: 'capitalize', border: `1px solid ${s.align === a ? ACCENT : '#333'}`, borderRadius: '3px', background: s.align === a ? ACCENT : 'transparent', color: s.align === a ? 'var(--btn-primary-text, #ffffff)' : '#aaa', cursor: 'pointer' }}>
                            {a}
                        </button>
                    ))}
                </div>
            </FL>
            <FL label="Colors (Leave transparent / inherit for live Admin Theme)">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <ColorInput label="Background" value={s.bg_color} defaultValue="transparent" onChange={val => handleStyleChange(idx, 'bg_color', val)} />
                    <ColorInput label="Text Color" value={s.text_color} defaultValue="inherit" onChange={val => handleStyleChange(idx, 'text_color', val)} />
                </div>
            </FL>
            <FL label="Typography Font Family">
                <select {...inp} value={s.font_family || 'inherit'} onChange={e => handleStyleChange(idx, 'font_family', e.target.value)}>
                    <option value="inherit">Inherit System Font</option>
                    <option value="sans">Modern Sans-Serif (Inter / Plus Jakarta Sans)</option>
                    <option value="serif">Editorial Serif (Playfair Display)</option>
                    <option value="mono">Technical Monospace (JetBrains Mono)</option>
                </select>
            </FL>

            <FL label="Background Gradient Overlay">
                <select {...inp} value={s.bg_gradient || ''} onChange={e => handleStyleChange(idx, 'bg_gradient', e.target.value)}>
                    <option value="">None (Solid Color / Image)</option>
                    <option value="linear-gradient(135deg, #0b1120 0%, #1e293b 100%)">Dark Obsidian Slate Gradient</option>
                    <option value="linear-gradient(135deg, rgba(255,0,0,0.14) 0%, rgba(15,23,42,0.96) 100%)">Theme Accent Spotlight (Dark)</option>
                    <option value="linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)">Soft Surface Gradient (Light)</option>
                    <option value="linear-gradient(180deg, rgba(2,6,23,0.88) 0%, rgba(15,23,42,1) 100%)">Midnight Fade</option>
                </select>
            </FL>

            <ImagePickerInput
                label="Section Background Image"
                value={s.bg_image || ''}
                onChange={val => handleStyleChange(idx, 'bg_image', val)}
            />
            {s.bg_image && (
                <p style={{ fontSize: '0.66rem', color: TEXT_MUTED, marginTop: '-0.45rem', marginBottom: '0.85rem', lineHeight: 1.4 }}>
                    Background image layers beneath your selected dark scrim or translucent gradient automatically.
                </p>
            )}

            {s.bg_image && (<>
                <FL label="Background Position">
                    <select {...inp} value={s.bg_position || 'center center'} onChange={e => handleStyleChange(idx, 'bg_position', e.target.value)}>
                        <option value="center center">Center Center</option>
                        <option value="top center">Top Center</option>
                        <option value="bottom center">Bottom Center</option>
                        <option value="center left">Center Left</option>
                        <option value="center right">Center Right</option>
                        <option value="top left">Top Left</option>
                        <option value="top right">Top Right</option>
                        <option value="bottom left">Bottom Left</option>
                        <option value="bottom right">Bottom Right</option>
                        <option value="custom">Custom Position</option>
                    </select>
                </FL>

                {s.bg_position === 'custom' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        <FL label={`X Position (${s.bg_pos_x !== undefined ? s.bg_pos_x : 50}%)`}>
                            <input type="range" min="0" max="100" value={s.bg_pos_x !== undefined ? s.bg_pos_x : 50} onChange={e => handleStyleChange(idx, 'bg_pos_x', parseInt(e.target.value))} style={{ width: '100%', accentColor: ACCENT }} />
                        </FL>
                        <FL label={`Y Position (${s.bg_pos_y !== undefined ? s.bg_pos_y : 50}%)`}>
                            <input type="range" min="0" max="100" value={s.bg_pos_y !== undefined ? s.bg_pos_y : 50} onChange={e => handleStyleChange(idx, 'bg_pos_y', parseInt(e.target.value))} style={{ width: '100%', accentColor: ACCENT }} />
                        </FL>
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <FL label="Background Repeat">
                        <select {...inp} value={s.bg_repeat || 'no-repeat'} onChange={e => handleStyleChange(idx, 'bg_repeat', e.target.value)}>
                            <option value="no-repeat">No Repeat</option>
                            <option value="repeat">Repeat All</option>
                            <option value="repeat-x">Repeat Horizontally</option>
                            <option value="repeat-y">Repeat Vertically</option>
                        </select>
                    </FL>
                    <FL label="Background Size">
                        <select {...inp} value={s.bg_size || 'cover'} onChange={e => handleStyleChange(idx, 'bg_size', e.target.value)}>
                            <option value="cover">Cover (Fill Container)</option>
                            <option value="contain">Contain (Fit Aspect)</option>
                            <option value="auto">Auto (Original Size)</option>
                        </select>
                    </FL>
                </div>

                <FL label={`Background Image Opacity (${s.bg_image_opacity !== undefined && s.bg_image_opacity !== '' ? (Number(s.bg_image_opacity) > 1 ? s.bg_image_opacity : Math.round(Number(s.bg_image_opacity) * 100)) : 100}%)`}>
                    <input
                        type="range"
                        min="10"
                        max="100"
                        step="5"
                        value={s.bg_image_opacity !== undefined && s.bg_image_opacity !== '' ? (Number(s.bg_image_opacity) > 1 ? s.bg_image_opacity : Math.round(Number(s.bg_image_opacity) * 100)) : 100}
                        onChange={e => handleStyleChange(idx, 'bg_image_opacity', parseInt(e.target.value, 10))}
                        style={{ width: '100%', accentColor: ACCENT }}
                    />
                </FL>

                <FL label="Background Attachment">
                    <select {...inp} value={s.bg_attachment || 'scroll'} onChange={e => handleStyleChange(idx, 'bg_attachment', e.target.value)}>
                        <option value="scroll">Scroll with Page</option>
                        <option value="fixed">Fixed (Parallax Overlay)</option>
                    </select>
                </FL>
            </>)}

            {/* Elementor-Style Section Background Overlay */}
            <div style={{ margin: '1rem 0', padding: '0.85rem', borderRadius: '8px', border: '1px solid #2e2e2a', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: ACCENT }}>
                        Background Overlay (Color / Image / Blend)
                    </div>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                        <button
                            type="button"
                            onClick={() => handleBulkStyleChange(idx, { bg_color: '#ffffff', bg_gradient: '', bg_image_opacity: 26, bg_overlay_color: '#ffffff', bg_overlay_opacity: 84, text_color: '#0f172a' })}
                            style={{ fontSize: '0.64rem', fontWeight: 700, padding: '0.2rem 0.45rem', borderRadius: '4px', background: '#ffffff', color: '#0f172a', border: '1px solid #cbd5e1', cursor: 'pointer' }}
                        >
                            White Frost
                        </button>
                        <button
                            type="button"
                            onClick={() => handleBulkStyleChange(idx, { bg_color: '#0f172a', bg_image_opacity: 45, bg_overlay_color: '#0b1120', bg_overlay_opacity: 68, text_color: '#ffffff' })}
                            style={{ fontSize: '0.64rem', fontWeight: 700, padding: '0.2rem 0.45rem', borderRadius: '4px', background: '#0f172a', color: '#ffffff', border: '1px solid #334155', cursor: 'pointer' }}
                        >
                            Dark Overlay
                        </button>
                    </div>
                </div>
                <ColorInput label="Overlay Color" value={s.bg_overlay_color} defaultValue="transparent" onChange={val => handleStyleChange(idx, 'bg_overlay_color', val)} />
                <ImagePickerInput
                    label="Overlay Pattern / Image (Optional)"
                    value={s.bg_overlay_image || ''}
                    onChange={val => handleStyleChange(idx, 'bg_overlay_image', val)}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <FL label={`Overlay Opacity (${s.bg_overlay_opacity !== undefined && s.bg_overlay_opacity !== '' ? (Number(s.bg_overlay_opacity) > 1 ? s.bg_overlay_opacity : Math.round(Number(s.bg_overlay_opacity) * 100)) : (s.bg_image ? 62 : 0)}%)`}>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={s.bg_overlay_opacity !== undefined && s.bg_overlay_opacity !== '' ? (Number(s.bg_overlay_opacity) > 1 ? s.bg_overlay_opacity : Math.round(Number(s.bg_overlay_opacity) * 100)) : (s.bg_image ? 62 : 0)}
                            onChange={e => handleStyleChange(idx, 'bg_overlay_opacity', parseInt(e.target.value, 10))}
                            style={{ width: '100%', accentColor: ACCENT }}
                        />
                    </FL>
                    <FL label="Blend Mode">
                        <select {...inp} value={s.bg_overlay_blend || 'normal'} onChange={e => handleStyleChange(idx, 'bg_overlay_blend', e.target.value)}>
                            <option value="normal">Normal</option>
                            <option value="multiply">Multiply</option>
                            <option value="screen">Screen</option>
                            <option value="overlay">Overlay</option>
                            <option value="darken">Darken</option>
                            <option value="soft-light">Soft Light</option>
                        </select>
                    </FL>
                </div>
            </div>

            {/* Widget-Wide Heading, Card & Button Style Overrides */}
            <div style={{ margin: '1rem 0', padding: '0.85rem', borderRadius: '8px', border: '1px solid #2e2e2a', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: ACCENT, marginBottom: '0.75rem' }}>
                    Widget Button &amp; Surface Styles
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <ColorInput label="Heading Override" value={s.heading_color} defaultValue="inherit" onChange={val => handleStyleChange(idx, 'heading_color', val)} />
                    <ColorInput label="Card Fill Override" value={s.card_bg_color} defaultValue="transparent" onChange={val => handleStyleChange(idx, 'card_bg_color', val)} />
                    <ColorInput label="Button Bg Override" value={s.btn_bg_color} defaultValue="transparent" onChange={val => handleStyleChange(idx, 'btn_bg_color', val)} />
                    <ColorInput label="Button Text Override" value={s.btn_text_color} defaultValue="inherit" onChange={val => handleStyleChange(idx, 'btn_text_color', val)} />
                </div>
                <FL label={`Widget Button Corner Radius (${s.btn_radius !== undefined && s.btn_radius !== '' ? s.btn_radius : 8}px)`}>
                    <input
                        type="range"
                        min="0"
                        max="36"
                        step="2"
                        value={s.btn_radius !== undefined && s.btn_radius !== '' ? parseInt(s.btn_radius, 10) : 8}
                        onChange={e => handleStyleChange(idx, 'btn_radius', parseInt(e.target.value, 10))}
                        style={{ width: '100%', accentColor: ACCENT }}
                    />
                </FL>
            </div>

            <FL label="Section Video Background URL (.mp4 / WebM / YouTube)">
                <input
                    {...inp}
                    type="text"
                    value={s.bg_video || ''}
                    onChange={e => handleStyleChange(idx, 'bg_video', e.target.value)}
                    placeholder="https://example.com/background.mp4"
                />
            </FL>
            {s.bg_video && (
                <p style={{ fontSize: '0.68rem', color: ACCENT, marginTop: '-0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Video size={13} /> Video background enabled for this section
                </p>
            )}
            {/* Section Width & Height Controls (Elementor Style) */}
            <FL label="Content Container Width">
                <select {...inp} value={s.content_width || 'boxed'} onChange={e => handleStyleChange(idx, 'content_width', e.target.value)}>
                    <option value="boxed">Boxed (Standard 1200px)</option>
                    <option value="full_width">Full Width (100% Stretch)</option>
                    <option value="custom">Custom Width</option>
                </select>
            </FL>

            {s.content_width === 'custom' && (
                <FL label={`Custom Max Width (${parseInt(s.custom_width || 1200, 10) || 1200}px)`}>
                    <input
                        type="range"
                        min="600"
                        max="1800"
                        step="20"
                        value={parseInt(s.custom_width || 1200, 10) || 1200}
                        onChange={e => handleStyleChange(idx, 'custom_width', parseInt(e.target.value, 10))}
                        style={{ width: '100%', accentColor: ACCENT }}
                    />
                </FL>
            )}

            <FL label="Section Minimum Height">
                <select {...inp} value={s.height_mode || 'auto'} onChange={e => handleStyleChange(idx, 'height_mode', e.target.value)}>
                    <option value="auto">Default (Content Height + Padding)</option>
                    <option value="fit_screen">Fit to Screen (100vh Full Screen)</option>
                    <option value="custom">Custom Minimum Height (px)</option>
                </select>
            </FL>

            {s.height_mode === 'custom' && (
                <FL label={`Minimum Height (${s.min_height || 500}px)`}>
                    <input
                        type="range"
                        min="200"
                        max="1200"
                        step="25"
                        value={s.min_height || 500}
                        onChange={e => handleStyleChange(idx, 'min_height', parseInt(e.target.value))}
                        style={{ width: '100%', accentColor: ACCENT }}
                    />
                </FL>
            )}

            {s.height_mode !== 'auto' && (
                <FL label="Vertical Content Alignment">
                    <div style={{ display: 'flex', gap: '4px' }}>
                        {[
                            ['top', 'Top'],
                            ['middle', 'Middle'],
                            ['bottom', 'Bottom']
                        ].map(([val, label]) => (
                            <button
                                key={val}
                                type="button"
                                onClick={() => handleStyleChange(idx, 'vertical_align', val)}
                                style={{
                                    flex: 1,
                                    padding: '0.35rem',
                                    fontSize: '0.7rem',
                                    border: `1px solid ${s.vertical_align === val ? ACCENT : '#333'}`,
                                    borderRadius: '3px',
                                    background: s.vertical_align === val ? ACCENT : 'transparent',
                                    color: s.vertical_align === val ? 'var(--btn-primary-text, #ffffff)' : '#aaa',
                                    cursor: 'pointer'
                                }}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </FL>
            )}

            <UnitInput
                label="Font Size Override"
                value={s.font_size}
                onChange={val => handleStyleChange(idx, 'font_size', val)}
                units={['px', 'em', 'rem', '%', 'vh', 'vw']}
                defaultUnit="px"
            />

            <UnitInput
                label="Border Radius"
                value={s.border_radius}
                onChange={val => handleStyleChange(idx, 'border_radius', val)}
                units={['px', '%', 'em', 'rem']}
                defaultUnit="px"
            />

            <FL label="Border Style">
                <select {...inp} value={s.border_style || 'none'} onChange={e => handleStyleChange(idx, 'border_style', e.target.value)}>
                    <option value="none">None</option>
                    <option value="solid">Solid</option>
                    <option value="dashed">Dashed</option>
                    <option value="dotted">Dotted</option>
                    <option value="double">Double</option>
                </select>
            </FL>

            {s.border_style && s.border_style !== 'none' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <UnitInput
                        label="Border Width"
                        value={s.border_width}
                        onChange={val => handleStyleChange(idx, 'border_width', val)}
                        units={['px', 'em', 'rem']}
                        defaultUnit="px"
                    />
                    <ColorInput label="Border Color" value={s.border_color} defaultValue="#333333" onChange={val => handleStyleChange(idx, 'border_color', val)} />
                </div>
            )}

            <FL label="Box Shadow Preset">
                <select {...inp} value={s.box_shadow || 'none'} onChange={e => handleStyleChange(idx, 'box_shadow', e.target.value)}>
                    <option value="none">None</option>
                    <option value="subtle">Subtle Soft Shadow</option>
                    <option value="deep">Deep Ambient Shadow</option>
                    <option value="glass">Glassmorphism Blur Shadow</option>
                    <option value="glow">Theme Accent Glow</option>
                </select>
            </FL>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <FL label="Hover Transition">
                    <select {...inp} value={s.hover_effect || 'none'} onChange={e => handleStyleChange(idx, 'hover_effect', e.target.value)}>
                        <option value="none">None</option>
                        <option value="lift">Elevate Lift</option>
                        <option value="glow">Accent Glow</option>
                        <option value="scale">Subtle Zoom (1.012x)</option>
                    </select>
                </FL>
                <FL label="Overflow Handling">
                    <select {...inp} value={s.overflow || 'hidden'} onChange={e => handleStyleChange(idx, 'overflow', e.target.value)}>
                        <option value="hidden">Hidden (Clipped)</option>
                        <option value="visible">Visible</option>
                    </select>
                </FL>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <FL label={`Opacity (${s.opacity !== undefined && s.opacity !== '' ? (Number(s.opacity) > 1 ? s.opacity : Math.round(Number(s.opacity) * 100)) : 100}%)`}>
                    <input
                        type="range"
                        min="10"
                        max="100"
                        step="5"
                        value={s.opacity !== undefined && s.opacity !== '' ? (Number(s.opacity) > 1 ? s.opacity : Math.round(Number(s.opacity) * 100)) : 100}
                        onChange={e => handleStyleChange(idx, 'opacity', parseInt(e.target.value, 10))}
                        style={{ width: '100%', accentColor: ACCENT }}
                    />
                </FL>
                <FL label={`Backdrop Blur (${parseInt(s.backdrop_blur || 0, 10) || 0}px)`}>
                    <input
                        type="range"
                        min="0"
                        max="24"
                        step="2"
                        value={parseInt(s.backdrop_blur || 0, 10) || 0}
                        onChange={e => handleStyleChange(idx, 'backdrop_blur', parseInt(e.target.value, 10))}
                        style={{ width: '100%', accentColor: ACCENT }}
                    />
                </FL>
            </div>

            <UnitInput
                label="Top Padding"
                value={s.padding_top}
                onChange={val => handleStyleChange(idx, 'padding_top', val)}
                units={['px', '%', 'em', 'rem', 'vh']}
                defaultUnit="px"
            />
            <UnitInput
                label="Bottom Padding"
                value={s.padding_bottom}
                onChange={val => handleStyleChange(idx, 'padding_bottom', val)}
                units={['px', '%', 'em', 'rem', 'vh']}
                defaultUnit="px"
            />
            <UnitInput
                label="Top Margin"
                value={s.margin_top}
                onChange={val => handleStyleChange(idx, 'margin_top', val)}
                units={['px', '%', 'em', 'rem', 'vh']}
                defaultUnit="px"
            />
            <UnitInput
                label="Bottom Margin"
                value={s.margin_bottom}
                onChange={val => handleStyleChange(idx, 'margin_bottom', val)}
                units={['px', '%', 'em', 'rem', 'vh']}
                defaultUnit="px"
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <UnitInput label="Left Padding" value={s.padding_left} onChange={val => handleStyleChange(idx, 'padding_left', val)} units={['px', '%', 'em', 'rem', 'vw']} defaultUnit="px" />
                <UnitInput label="Right Padding" value={s.padding_right} onChange={val => handleStyleChange(idx, 'padding_right', val)} units={['px', '%', 'em', 'rem', 'vw']} defaultUnit="px" />
                <UnitInput label="Left Margin" value={s.margin_left} onChange={val => handleStyleChange(idx, 'margin_left', val)} units={['px', '%', 'em', 'rem', 'vw']} defaultUnit="px" />
                <UnitInput label="Right Margin" value={s.margin_right} onChange={val => handleStyleChange(idx, 'margin_right', val)} units={['px', '%', 'em', 'rem', 'vw']} defaultUnit="px" />
            </div>

            <FL label="Gaps (Row / Column)">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div>
                        <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Row Gap</div>
                        <input {...inp} type="text" value={s.row_gap || ''} placeholder="e.g. 1rem" onChange={e => handleStyleChange(idx, 'row_gap', e.target.value)} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Column Gap</div>
                        <input {...inp} type="text" value={s.col_gap || ''} placeholder="e.g. 2rem" onChange={e => handleStyleChange(idx, 'col_gap', e.target.value)} />
                    </div>
                </div>
            </FL>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
                <FL label="Letter Spacing">
                    <input {...inp} type="text" value={s.letter_spacing || ''} placeholder="0.05em" onChange={e => handleStyleChange(idx, 'letter_spacing', e.target.value)} />
                </FL>
                <FL label="Line Height">
                    <input {...inp} type="text" value={s.line_height || ''} placeholder="1.6" onChange={e => handleStyleChange(idx, 'line_height', e.target.value)} />
                </FL>
            </div>

            <FL label="Flex Alignment">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div>
                        <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Justify Content</div>
                        <select {...inp} value={s.justify_content || ''} onChange={e => handleStyleChange(idx, 'justify_content', e.target.value)}>
                            <option value="">Default</option>
                            <option value="flex-start">Left / Start</option>
                            <option value="center">Center</option>
                            <option value="flex-end">Right / End</option>
                            <option value="space-between">Space Between</option>
                            <option value="space-around">Space Around</option>
                        </select>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Align Items</div>
                        <select {...inp} value={s.align_items || ''} onChange={e => handleStyleChange(idx, 'align_items', e.target.value)}>
                            <option value="">Default</option>
                            <option value="flex-start">Top / Start</option>
                            <option value="center">Center</option>
                            <option value="flex-end">Bottom / End</option>
                            <option value="stretch">Stretch</option>
                        </select>
                    </div>
                </div>
            </FL>

        </>);
    };





    const renderAdvancedForm = (block, idx) => {
        const a = block.data.advanced || {};
        return (<>
            <FL label="Entrance Animation">
                <select {...inp} value={a.animation || 'none'} onChange={e => handleAdvancedChange(idx, 'animation', e.target.value)}>
                    <option value="none">None (Static)</option>
                    <option value="fade-in">Fade In</option>
                    <option value="slide-up">Slide Up</option>
                    <option value="slide-down">Slide Down</option>
                    <option value="zoom-in">Zoom In</option>
                    <option value="bounce-in">Bounce In</option>
                    <option value="flip-in">3D Flip In</option>
                </select>
            </FL>
            <FL label="Z-Index Priority (Layer order)">
                <input {...inp} type="number" placeholder="Auto (e.g. 1, 10, 999)" value={a.z_index !== undefined ? a.z_index : ''} onChange={e => handleAdvancedChange(idx, 'z_index', e.target.value)} />
            </FL>
            <FL label="CSS ID"><input {...inp} type="text" placeholder="e.g. my-hero-section" value={a.css_id || ''} onChange={e => handleAdvancedChange(idx, 'css_id', e.target.value)} /></FL>

            <FL label="CSS Classes"><input {...inp} type="text" placeholder="e.g. text-gold border-glow" value={a.css_class || ''} onChange={e => handleAdvancedChange(idx, 'css_class', e.target.value)} /></FL>

            {/* Responsive Layout & Mobile Behavior Controls */}
            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #2e2e2a' }}>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: ACCENT, fontWeight: 700, display: 'block', marginBottom: '0.6rem' }}>
                    Mobile & Tablet Responsiveness Settings
                </span>
                <FL label="Mobile Grid Behavior">
                    <select {...inp} value={a.mobile_layout || 'auto'} onChange={e => handleAdvancedChange(idx, 'mobile_layout', e.target.value)}>
                        <option value="auto">Auto Stack 1-Column (Recommended)</option>
                        <option value="horizontal_scroll">Horizontal Touch Carousel Swipe</option>
                        <option value="force_stack">Force Vertical Stack All Items</option>
                        <option value="keep_grid">Preserve Multi-Column Layout</option>
                    </select>
                </FL>

                <FL label="Mobile Text Alignment">
                    <select {...inp} value={a.mobile_text_align || 'inherit'} onChange={e => handleAdvancedChange(idx, 'mobile_text_align', e.target.value)}>
                        <option value="inherit">Inherit Desktop Alignment</option>
                        <option value="center">Force Center Alignment on Mobile</option>
                        <option value="left">Force Left Alignment on Mobile</option>
                    </select>
                </FL>

                <FL label="Mobile Section Padding">
                    <select {...inp} value={a.mobile_padding || 'default'} onChange={e => handleAdvancedChange(idx, 'mobile_padding', e.target.value)}>
                        <option value="default">Standard Responsive Padding</option>
                        <option value="compact">Compact Mobile Padding (20px)</option>
                        <option value="spacious">Spacious Mobile Padding (60px)</option>
                    </select>
                </FL>
            </div>

            {/* Responsive Visibility Controls (Elementor Style) */}
            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #2e2e2a' }}>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: ACCENT, fontWeight: 700, display: 'block', marginBottom: '0.6rem' }}>
                    Responsive Visibility
                </span>
                {[
                    ['hide_desktop', 'Hide on Desktop (> 992px)'],
                    ['hide_tablet', 'Hide on Tablet (768px - 991px)'],
                    ['hide_mobile', 'Hide on Mobile (< 767px)']
                ].map(([key, label]) => (
                    <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', cursor: 'pointer', fontSize: '0.75rem', color: '#ccc' }}>
                        <input
                            type="checkbox"
                            checked={Boolean(a[key] || block.data?.styles?.[key])}
                            onChange={e => handleAdvancedChange(idx, key, e.target.checked)}
                            style={{ accentColor: ACCENT }}
                        />
                        <span>{label}</span>
                    </label>
                ))}
            </div>
        </>);
    };

    const findBlockById = (blocksList, targetId) => {
        if (!blocksList || !Array.isArray(blocksList)) return null;
        for (let b of blocksList) {
            if (b.id === targetId) return b;
            if (b.type === 'section_container' && b.data) {
                for (let c = 1; c <= 6; c++) {
                    const colKey = `col${c}_blocks`;
                    if (b.data[colKey] && Array.isArray(b.data[colKey])) {
                        const found = findBlockById(b.data[colKey], targetId);
                        if (found) return found;
                    }
                }
            }
        }
        return null;
    };
    const renderFocusedWidgetEditor = (block, idxOrPath) => {
        if (!block) return null;
        const subTab = getActiveSubTab(block.id);
        const IcoW = getWidgetIcon(block.type);
        const meta = getWidgetMeta(block.type);

        // Compute path details
        const isPathObject = typeof idxOrPath === 'object' && idxOrPath !== null;
        const path = isPathObject ? idxOrPath : findBlockPathById(block.id);
        const canMoveUp = path ? path.canMoveUp : false;
        const canMoveDown = path ? path.canMoveDown : false;

        // For forms, we pass block.id as the second parameter (idx/bi) to handle edits by ID.
        const targetId = block.id;

        return (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Focused Editor Top Bar */}
                <div style={{ padding: '0.65rem 0.85rem', background: '#161614', borderBottom: '1px solid #2e2e2a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                        type="button"
                        onClick={() => setExpandedBlockId(null)}
                        style={{ background: 'transparent', border: 'none', color: ACCENT, cursor: 'pointer', fontSize: '0.72rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem', padding: 0 }}
                    >
                        <ArrowLeft size={13} /> All Sections
                    </button>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#eee', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        {IcoW && <IcoW size={14} color={ACCENT} />}
                        <span>Edit {meta.label}</span>
                    </div>
                </div>

                {/* Action Toolbar */}
                <div style={{ display: 'flex', gap: '4px', padding: '0.5rem 0.85rem', background: '#141412', borderBottom: '1px solid #2e2e2a', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                        <button type="button" onClick={() => handleMoveUp(block.id)} disabled={!canMoveUp} title="Move Up"
                            style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #333', background: 'transparent', color: !canMoveUp ? '#333' : '#aaa', cursor: !canMoveUp ? 'default' : 'pointer', borderRadius: '4px', padding: 0 }}>
                            <ArrowUp size={12} />
                        </button>
                        <button type="button" onClick={() => handleMoveDown(block.id)} disabled={!canMoveDown} title="Move Down"
                            style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #333', background: 'transparent', color: !canMoveDown ? '#333' : '#aaa', cursor: !canMoveDown ? 'default' : 'pointer', borderRadius: '4px', padding: 0 }}>
                            <ArrowDown size={12} />
                        </button>
                        <button type="button" onClick={() => handleDuplicateBlock(block.id)} title="Duplicate Section"
                            style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #333', background: 'transparent', color: '#aaa', cursor: 'pointer', borderRadius: '4px', padding: 0 }}>
                            <Copy size={12} />
                        </button>
                    </div>
                    <button type="button" onClick={() => requestDeleteBlock(block.id, meta.label)} title="Delete Section"
                        style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.06)', color: '#f87171', cursor: 'pointer', borderRadius: '4px', padding: 0 }}>
                        <Trash2 size={12} />
                    </button>
                </div>

                {/* Elementor Subtabs Header */}
                <div style={{ display: 'flex', borderBottom: '1px solid #2e2e2a', background: '#161614', flexShrink: 0 }}>
                    {[
                        { key: 'content', Ico: FileText, label: 'Content' },
                        { key: 'style', Ico: Palette, label: 'Style' },
                        { key: 'advanced', Ico: SlidersHorizontal, label: 'Advanced' },
                    ].map(({ key, Ico, label }) => {
                        const active = subTab === key;
                        return (
                            <button key={key} type="button" onClick={() => setActiveSubTab(block.id, key)}
                                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', padding: '0.65rem 0.25rem', background: 'transparent', border: 'none', borderBottom: active ? `2px solid ${ACCENT}` : '2px solid transparent', color: active ? ACCENT : TEXT_MUTED, cursor: 'pointer', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: active ? 700 : 500, transition: 'all 0.15s' }}>
                                <Ico size={12} />
                                {label}
                            </button>
                        );
                    })}
                </div>

                {/* Subtab Form Body */}
                <div style={{ padding: '0.9rem 0.85rem', flexGrow: 1, overflowY: 'auto' }}>
                    {subTab === 'content' && renderContentForm(block, targetId)}
                    {subTab === 'style' && renderStyleForm(block, targetId)}
                    {subTab === 'advanced' && renderAdvancedForm(block, targetId)}
                </div>
            </div>
        );
    };


    const btnSmall = { fontSize: '0.68rem', padding: '0.2rem 0.5rem', border: `1px solid ${ACCENT}`, background: 'transparent', color: ACCENT, cursor: 'pointer', borderRadius: '3px' };
    const btnDanger = { fontSize: '0.68rem', padding: '0.2rem 0.5rem', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.06)', color: '#f87171', cursor: 'pointer', borderRadius: '3px' };
    const nestedCard = { background: '#1e1e1c', border: '1px solid #2e2e2a', borderRadius: '4px', padding: '0.85rem', marginBottom: '0.75rem' };

    const widgetCategories = ['All', 'LMS', 'Academy', 'Layout', 'Basic', 'Content', 'Social', 'Media', 'Dynamic', 'Commerce', 'Header & Footer', 'Brand Identity', 'Presentation'];

    const filteredWidgets = WIDGET_CATALOG.filter(w => {
        const matchesCategory = widgetCategory === 'All' || w.category.toLowerCase() === widgetCategory.toLowerCase();
        const matchesSearch = w.label.toLowerCase().includes(widgetSearch.toLowerCase()) || w.category.toLowerCase().includes(widgetSearch.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <MediaPickerContext.Provider value={openMediaPicker}>
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 999999,
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#111110',
                fontFamily: "'Inter', -apple-system, sans-serif",
                overflow: 'hidden'
            }}>
                <Head title={`Builder — ${data.title}`} />
                <ThemeProvider />
                <style dangerouslySetInnerHTML={{
                    __html: `
                ::-webkit-scrollbar {
                    width: 5px;
                    height: 5px;
                }
                ::-webkit-scrollbar-track {
                    background: #121210;
                }
                ::-webkit-scrollbar-thumb {
                    background: #2a2a28;
                    border-radius: 3px;
                }
                ::-webkit-scrollbar-thumb:hover {
                    background: ${ACCENT};
                }
            ` }} />


                {/* Top Bar */}
                <div style={{ minHeight: '56px', backgroundColor: '#1a1a18', borderBottom: '1px solid #2e2e2a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', padding: '0.45rem 1.15rem', position: 'sticky', top: 0, zIndex: 200, gap: '0.75rem' }}>

                    {/* Left: back + page name */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
                        <button
                            type="button"
                            onClick={() => {
                                requestNavigation(() => {
                                    if (window.opener) {
                                        window.close();
                                    } else {
                                        window.location.href = '/admin/pages';
                                    }
                                });
                            }}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: TEXT_MUTED, background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '0.78rem', whiteSpace: 'nowrap', transition: 'color 0.2s', padding: 0 }}
                        >
                            <ArrowLeft size={14} />
                            <span>Exit Builder</span>
                        </button>
                        <span style={{ color: '#2e2e2a', fontSize: '1.2rem' }}>|</span>
                        <span style={{ color: '#ddd', fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {data.title}
                        </span>
                        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '0.5rem' }}>
                            <a
                                href={headerPageId ? `/admin/pages/${headerPageId}/edit` : '/admin/menus'}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '4px', background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.3)', color: '#60a5fa', fontSize: '0.7rem', fontWeight: 600, textDecoration: 'none' }}
                            >
                                <Edit3 size={11} /> Edit Header ↗
                            </a>
                            <a
                                href={footerPageId ? `/admin/pages/${footerPageId}/edit` : '/admin/settings'}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '4px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b', fontSize: '0.7rem', fontWeight: 600, textDecoration: 'none' }}
                            >
                                <Edit3 size={11} /> Edit Footer ↗
                            </a>
                        </div>
                    </div>

                    {/* Center: Viewport toggles */}
                    <div style={{ display: 'flex', gap: '2px', backgroundColor: '#111110', padding: '3px', borderRadius: '6px', border: '1px solid #2e2e2a', flexShrink: 0 }}>
                        {[
                            { key: 'desktop', Ico: Monitor, label: 'Desktop' },
                            { key: 'tablet', Ico: Tablet, label: 'Tablet' },
                            { key: 'mobile', Ico: Smartphone, label: 'Mobile' },
                        ].map(({ key, Ico, label }) => {
                            const active = viewportSize === key;
                            return (
                                <button key={key} type="button" onClick={() => setViewportSize(key)}
                                    title={label}
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: `5px ${active ? '10px' : '7px'}`, border: 'none', cursor: 'pointer', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 600, transition: 'all 0.2s', background: active ? ACCENT : 'transparent', color: active ? 'var(--btn-primary-text, #ffffff)' : TEXT_MUTED }}>
                                    <Ico size={15} />
                                    {active && <span>{label}</span>}
                                </button>
                            );
                        })}
                    </div>

                    {/* Right: Save Draft & Publish buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {/* Undo / Redo controls */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', borderRight: '1px solid #2e2e2a', paddingRight: '0.75rem' }}>
                            <button
                                type="button"
                                onClick={handleUndo}
                                disabled={!canUndo}
                                title="Undo change (Ctrl+Z)"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    padding: '0.4rem 0.65rem',
                                    background: 'transparent',
                                    color: canUndo ? '#ffffff' : '#555550',
                                    border: `1px solid ${canUndo ? '#3a3a38' : '#222220'}`,
                                    borderRadius: '5px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    cursor: canUndo ? 'pointer' : 'not-allowed',
                                    opacity: canUndo ? 1 : 0.45,
                                    transition: 'all 0.2s'
                                }}
                            >
                                <RotateCcw size={13} />
                                <span>Undo</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleRedo}
                                disabled={!canRedo}
                                title="Redo change (Ctrl+Y)"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    padding: '0.4rem 0.65rem',
                                    background: 'transparent',
                                    color: canRedo ? '#ffffff' : '#555550',
                                    border: `1px solid ${canRedo ? '#3a3a38' : '#222220'}`,
                                    borderRadius: '5px',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    cursor: canRedo ? 'pointer' : 'not-allowed',
                                    opacity: canRedo ? 1 : 0.45,
                                    transition: 'all 0.2s'
                                }}
                            >
                                <RotateCw size={13} />
                                <span>Redo</span>
                            </button>
                        </div>

                        {savedToast && (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                padding: '0.4rem 0.8rem',
                                backgroundColor: 'rgba(34,197,94,0.15)',
                                border: '1px solid rgba(34,197,94,0.4)',
                                color: '#4ade80',
                                borderRadius: '5px',
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                animation: 'fadeIn 0.3s ease'
                            }}>
                                <CheckCircle2 size={14} />
                                <span>{savedToast}</span>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={handlePreview}
                            disabled={processing}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                padding: '0.45rem 0.95rem',
                                background: 'transparent',
                                color: '#ccc',
                                border: '1px solid #3a3a38',
                                borderRadius: '5px',
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                cursor: processing ? 'wait' : 'pointer',
                                transition: 'all 0.2s',
                                flexShrink: 0
                            }}
                        >
                            <Eye size={14} />
                            Preview
                        </button>
                        <button
                            type="button"
                            onClick={handleSaveDraft}
                            disabled={processing}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                padding: '0.45rem 0.95rem',
                                background: 'transparent',
                                color: '#ccc',
                                border: '1px solid #3a3a38',
                                borderRadius: '5px',
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                cursor: processing ? 'wait' : 'pointer',
                                transition: 'all 0.2s',
                                flexShrink: 0
                            }}
                        >
                            <FileText size={14} />
                            Save Draft
                        </button>
                        <button onClick={handleSubmit} disabled={processing} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 1.1rem', background: processing ? '#3a3a38' : ACCENT, color: '#111', border: 'none', borderRadius: '5px', fontWeight: 700, fontSize: '0.8rem', cursor: processing ? 'wait' : 'pointer', transition: 'all 0.2s', flexShrink: 0, letterSpacing: '0.03em' }}>
                            <Save size={14} />
                            {processing ? 'Publishing...' : 'Publish Changes'}
                        </button>
                    </div>


                </div>

                {/*     Main workspace                                                     */}
                <div style={{ display: 'flex', flexGrow: 1, height: 'calc(100vh - 56px)', overflow: 'hidden' }}>

                    {/*    LEFT PANEL (Elementor-style)    */}
                    <div style={{ width: '300px', flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid #2e2e2a', backgroundColor: PANEL_BG, height: '100%', overflow: 'hidden' }}>

                        {/* Panel tab bar   bottom style like Elementor */}
                        <div style={{ display: 'flex', borderBottom: '1px solid #2e2e2a', backgroundColor: '#141412', flexShrink: 0 }}>
                            {[
                                { key: 'elements', Ico: LayoutGrid, title: 'Widgets' },
                                { key: 'navigator', Ico: List, title: 'Navigator' },
                                { key: 'revisions', Ico: History, title: 'Revisions' },
                                { key: 'settings', Ico: Settings2, title: 'Page Settings' },
                            ].map(({ key, Ico, title }) => {
                                const active = sidebarTab === key;
                                return (
                                    <button key={key} type="button" onClick={() => setSidebarTab(key)} title={title}
                                        style={{ flex: 1, padding: '0.75rem 0.35rem', background: 'transparent', border: 'none', borderBottom: active ? `2px solid ${ACCENT}` : '2px solid transparent', color: active ? ACCENT : TEXT_MUTED, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: active ? 700 : 500, transition: 'all 0.15s' }}>
                                        <Ico size={16} />
                                        {title}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Panel body */}
                        <div style={{ flexGrow: 1, overflowY: 'auto', overflowX: 'hidden' }}>

                            {/*  ELEMENTS (Widget Picker)  */}
                            {sidebarTab === 'elements' && (
                                <div style={{ padding: '0.85rem' }}>
                                    {/* Search bar */}
                                    <div style={{ position: 'relative', marginBottom: '0.9rem' }}>
                                        <span style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: TEXT_MUTED, pointerEvents: 'none', display: 'flex' }}>
                                            <Search size={13} />
                                        </span>
                                        <input
                                            type="text"
                                            placeholder="Search widgets"
                                            value={widgetSearch}
                                            onChange={e => setWidgetSearch(e.target.value)}
                                            style={{ width: '100%', padding: '0.45rem 0.6rem 0.45rem 2rem', background: '#111110', border: '1px solid #2e2e2a', borderRadius: '5px', color: '#ddd', fontSize: '0.78rem', outline: 'none', boxSizing: 'border-box' }}
                                        />
                                    </div>

                                    {/* Widget grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                                        {filteredWidgets.map(({ type, label }) => {
                                            const IcoW = getWidgetIcon(type);
                                            return (
                                                <button key={type} type="button" onClick={() => handleAddBlock(type)}
                                                    draggable
                                                    onDragStart={e => handleWidgetDragStart(e, type)}
                                                    title={`Click or Drag ${label} onto canvas`}
                                                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.85rem 0.4rem', background: '#111110', border: '1px solid #2a2a28', borderRadius: '6px', cursor: 'grab', color: TEXT_MUTED, fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, lineHeight: 1.3, transition: 'all 0.18s', textAlign: 'center' }}
                                                    onMouseEnter={e => { e.currentTarget.style.borderColor = ACCENT; e.currentTarget.style.color = ACCENT; e.currentTarget.style.background = 'var(--accent-gold-subtle)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a2a28'; e.currentTarget.style.color = TEXT_MUTED; e.currentTarget.style.background = '#111110'; e.currentTarget.style.transform = 'none'; }}>
                                                    {IcoW && <IcoW size={24} />}
                                                    {label}
                                                </button>

                                            );
                                        })}
                                        {filteredWidgets.length === 0 && (
                                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '2rem', color: TEXT_MUTED, fontSize: '0.78rem' }}>No widgets found.</div>
                                        )}
                                    </div>

                                    {/* Saved Custom Widgets Section */}
                                    {customWidgets.length > 0 && (
                                        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #2e2e2a' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                                                <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: ACCENT, fontWeight: 700 }}>
                                                    ⭐ Custom Saved Widgets ({customWidgets.length})
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                                {customWidgets.map((cw) => (
                                                    <div key={cw.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: '#161614', border: '1px solid #2e2e2a', borderRadius: '5px', fontSize: '0.75rem' }}>
                                                        <div onClick={() => handleAddCustomWidget(cw)} style={{ cursor: 'pointer', flex: 1, display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#eee', fontWeight: 600 }}>
                                                            <Sparkles size={13} color={ACCENT} />
                                                            <span>{cw.name}</span>
                                                        </div>
                                                        <button type="button" onClick={() => handleDeleteCustomWidget(cw.id)} title="Delete custom widget" style={{ background: 'transparent', border: 'none', color: '#666', cursor: 'pointer', padding: '0.2rem' }}>
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}


                            {/*    NAVIGATOR (Elementor Pro Focused Widget Editor Panel)    */}
                            {sidebarTab === 'navigator' && (
                                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                    {expandedBlockId && findBlockPathById(expandedBlockId) ? (() => {
                                        const path = findBlockPathById(expandedBlockId);
                                        return renderFocusedWidgetEditor(path.block, path);
                                    })() : (
                                        <>
                                            {/* Page meta */}
                                            <div style={{ padding: '0.85rem', borderBottom: '1px solid #2e2e2a' }}>
                                                <FL label="Page Title">
                                                    <input {...inp} type="text" value={data.title} onChange={e => setData('title', e.target.value)} />
                                                </FL>
                                                {!isCorePage && (
                                                    <FL label="URL Slug">
                                                        <input {...inp} type="text" value={data.slug} onChange={e => setData('slug', e.target.value)} />
                                                        {errors.slug && <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.slug}</p>}
                                                    </FL>
                                                )}
                                            </div>

                                            {/* Section count header */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', borderBottom: '1px solid #2e2e2a' }}>
                                                <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUTED, fontWeight: 600 }}>Sections ({data.blocks.length})</span>
                                                <button type="button" onClick={() => setSidebarTab('elements')} style={{ ...btnSmall, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                    <Plus size={10} /> Add
                                                </button>
                                            </div>

                                            <div style={{ flexGrow: 1, overflowY: 'auto' }}>
                                                {data.blocks.length === 0 ? (
                                                    <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: TEXT_MUTED, fontSize: '0.8rem' }}>
                                                        No sections yet.<br />
                                                        <button type="button" onClick={() => setSidebarTab('elements')} style={{ ...btnSmall, marginTop: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                            <Plus size={11} /> Add Widget
                                                        </button>
                                                    </div>
                                                ) : data.blocks.map((block, idx) => {
                                                    const isExpanded = expandedBlockId === block.id;
                                                    const IcoW = getWidgetIcon(block.type);
                                                    const meta = getWidgetMeta(block.type);
                                                    return (
                                                        <div key={block.id || idx}
                                                            ref={el => blockRefs.current[block.id] = el}
                                                            draggable
                                                            onDragStart={e => handleDragStart(e, idx)}
                                                            onDragOver={e => handleDragOver(e, idx)}
                                                            onDragEnd={handleDragEnd}
                                                            style={{ borderBottom: '1px solid #2e2e2a', opacity: draggedIndex === idx ? 0.4 : 1, transition: 'opacity 0.2s' }}>

                                                            {/* Block row item */}
                                                            <div
                                                                onClick={() => setExpandedBlockId(block.id)}
                                                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 0.85rem', cursor: 'pointer', background: isExpanded ? 'var(--accent-gold-subtle)' : 'transparent', borderLeft: isExpanded ? `2px solid ${ACCENT}` : '2px solid transparent', transition: 'all 0.15s' }}>

                                                                <span style={{ color: '#444', cursor: 'grab', display: 'flex', flexShrink: 0 }}>
                                                                    <GripVertical size={14} />
                                                                </span>

                                                                <span style={{ color: isExpanded ? ACCENT : '#666', display: 'flex', flexShrink: 0 }}>
                                                                    {IcoW && <IcoW size={15} />}
                                                                </span>

                                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: isExpanded ? '#eee' : '#bbb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                        {meta.label}
                                                                    </div>
                                                                    <div style={{ fontSize: '0.63rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{meta.category}</div>
                                                                </div>

                                                                <span style={{ color: '#555', display: 'flex', flexShrink: 0 }}>
                                                                    <ChevronRight size={13} />
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}




                            {/*    REVISIONS & ROLLBACK HISTORY    */}
                            {sidebarTab === 'revisions' && (
                                <div style={{ padding: '0.85rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                                        <div>
                                            <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', margin: 0, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Revision History</h4>
                                            <span style={{ fontSize: '0.62rem', color: TEXT_MUTED }}>Roll back & undo deleted changes</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setSidebarTab('elements')}
                                            style={{ background: 'transparent', border: 'none', color: ACCENT, cursor: 'pointer', fontSize: '0.68rem', fontWeight: 600 }}
                                        >
                                            + Add Widget
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                        {revisions.map((rev, rIdx) => (
                                            <div key={rev.id || rIdx} style={{
                                                background: '#161614',
                                                border: '1px solid #2e2e2a',
                                                borderRadius: '8px',
                                                padding: '0.75rem',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '0.4rem',
                                                transition: 'all 0.2s'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontSize: '0.65rem', color: ACCENT, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Clock size={11} />
                                                        {rev.timestamp}
                                                    </span>
                                                    <span style={{ fontSize: '0.6rem', color: TEXT_MUTED, background: '#222', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                                                        {rev.count} widgets
                                                    </span>
                                                </div>

                                                <div style={{ fontSize: '0.78rem', color: '#eee', fontWeight: 600 }}>
                                                    {rev.action}
                                                </div>

                                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => restoreRevision(rev)}
                                                        style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '0.3rem',
                                                            padding: '0.3rem 0.65rem',
                                                            background: 'var(--accent-gold-subtle)',
                                                            color: ACCENT,
                                                            border: '1px solid var(--accent-soft-border)',
                                                            borderRadius: '4px',
                                                            fontSize: '0.68rem',
                                                            fontWeight: 700,
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s'
                                                        }}
                                                    >
                                                        <RotateCcw size={11} />
                                                        Rollback / Restore
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* SETTINGS (SEO & SITE LAYOUT) */}
                            {sidebarTab === 'settings' && (
                                <div style={{ padding: '0.85rem' }}>

                                    {/* ══ HEADER / FOOTER TEMPLATE SECTION SETTINGS ══ */}
                                    {(page.slug === 'header' || page.slug === 'footer') && (() => {
                                        const ws = data.wrapper_styles || {};
                                        const setWs = (field, value) => setData('wrapper_styles', { ...ws, [field]: value });
                                        const isHeader = page.slug === 'header';
                                        return (
                                            <div style={{ marginBottom: '1.5rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', padding: '0.75rem', background: isHeader ? 'rgba(96,165,250,0.07)' : 'rgba(251,191,36,0.07)', borderRadius: '6px', border: `1px solid ${isHeader ? 'rgba(96,165,250,0.25)' : 'rgba(251,191,36,0.25)'}` }}>
                                                    <LayoutTemplate size={16} color={isHeader ? '#60a5fa' : '#f59e0b'} />
                                                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ddd' }}>
                                                        {isHeader ? 'Header' : 'Footer'} Section Settings
                                                    </span>
                                                </div>

                                                {/* BG Color */}
                                                <FL label="Section Background Color">
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.5rem', border: '1px solid #333', borderRadius: '4px', background: '#161614' }}>
                                                        <input type="color" value={ws.bg_color || '#121210'} onChange={e => setWs('bg_color', e.target.value)} style={{ width: '28px', height: '28px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                                        <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#aaa' }}>{ws.bg_color || '#121210'}</span>
                                                        <button type="button" onClick={() => setWs('bg_color', 'transparent')} style={{ marginLeft: 'auto', fontSize: '0.65rem', color: '#666', background: 'transparent', border: '1px solid #333', borderRadius: '3px', padding: '0.15rem 0.4rem', cursor: 'pointer' }}>transparent</button>
                                                    </div>
                                                </FL>

                                                {/* Background Image */}
                                                <ImagePickerInput label="Background Image" value={ws.bg_image || ''} onChange={val => setWs('bg_image', val)} />

                                                {/* Text Color */}
                                                <FL label="Default Text Color">
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.5rem', border: '1px solid #333', borderRadius: '4px', background: '#161614' }}>
                                                        <input type="color" value={ws.text_color || '#ffffff'} onChange={e => setWs('text_color', e.target.value)} style={{ width: '28px', height: '28px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                                        <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#aaa' }}>{ws.text_color || '#ffffff'}</span>
                                                    </div>
                                                </FL>

                                                {/* Padding */}
                                                <FL label="Vertical Padding (px)">
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                                        <div>
                                                            <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Top</div>
                                                            <input {...inp} type="number" min="0" max="120" value={ws.padding_top ?? 14} onChange={e => setWs('padding_top', parseInt(e.target.value))} />
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Bottom</div>
                                                            <input {...inp} type="number" min="0" max="120" value={ws.padding_bottom ?? 14} onChange={e => setWs('padding_bottom', parseInt(e.target.value))} />
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Left</div>
                                                            <input {...inp} type="number" min="0" max="200" value={ws.padding_left ?? 24} onChange={e => setWs('padding_left', parseInt(e.target.value))} />
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Right</div>
                                                            <input {...inp} type="number" min="0" max="200" value={ws.padding_right ?? 24} onChange={e => setWs('padding_right', parseInt(e.target.value))} />
                                                        </div>
                                                    </div>
                                                </FL>

                                                {/* Gap between blocks */}
                                                <FL label="Gap Between Blocks (px)">
                                                    <input {...inp} type="number" min="0" max="80" value={ws.gap ?? 0} onChange={e => setWs('gap', parseInt(e.target.value))} />
                                                </FL>

                                                {/* Border */}
                                                <FL label={isHeader ? 'Bottom Border' : 'Top Border'}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.4rem' }}>
                                                        <div>
                                                            <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Style</div>
                                                            <select {...inp} value={ws.border_style || 'none'} onChange={e => setWs('border_style', e.target.value)}>
                                                                <option value="none">None</option>
                                                                <option value="solid">Solid</option>
                                                                <option value="dashed">Dashed</option>
                                                                <option value="dotted">Dotted</option>
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Width (px)</div>
                                                            <input {...inp} type="number" min="0" max="10" value={ws.border_width ?? 1} onChange={e => setWs('border_width', parseInt(e.target.value))} />
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '0.62rem', color: TEXT_MUTED, marginBottom: '0.2rem' }}>Color</div>
                                                            <input type="color" value={ws.border_color || '#2a2a28'} onChange={e => setWs('border_color', e.target.value)} style={{ width: '100%', height: '30px', border: '1px solid #333', borderRadius: '4px', cursor: 'pointer', padding: '2px' }} />
                                                        </div>
                                                    </div>
                                                </FL>

                                                {/* Box Shadow */}
                                                <FL label="Box Shadow">
                                                    <select {...inp} value={ws.box_shadow || 'none'} onChange={e => setWs('box_shadow', e.target.value)}>
                                                        <option value="none">None</option>
                                                        <option value="0 2px 8px rgba(0,0,0,0.3)">Subtle Shadow</option>
                                                        <option value="0 4px 20px rgba(0,0,0,0.5)">Medium Shadow</option>
                                                        <option value="0 8px 40px rgba(0,0,0,0.7)">Deep Shadow</option>
                                                        <option value="0 0 20px rgba(197,168,128,0.2)">Gold Glow</option>
                                                        <option value="0 4px 24px rgba(0,0,0,0.5), inset 0 -1px 0 rgba(255,255,255,0.04)">Glass Edge</option>
                                                    </select>
                                                </FL>

                                                {/* Sticky / Position */}
                                                {isHeader && (
                                                    <FL label="Header Position / Sticky">
                                                        <select {...inp} value={ws.position || 'static'} onChange={e => setWs('position', e.target.value)}>
                                                            <option value="static">Static (Normal Flow)</option>
                                                            <option value="sticky">Sticky (Sticks on Scroll)</option>
                                                            <option value="fixed">Fixed (Always Visible)</option>
                                                        </select>
                                                    </FL>
                                                )}

                                                {/* Z-Index */}
                                                {ws.position && ws.position !== 'static' && (
                                                    <FL label="Z-Index">
                                                        <input {...inp} type="number" min="1" max="9999" value={ws.z_index ?? 1000} onChange={e => setWs('z_index', parseInt(e.target.value))} />
                                                    </FL>
                                                )}

                                                {/* Flex layout for blocks inside wrapper */}
                                                <FL label="Block Layout Direction">
                                                    <select {...inp} value={ws.flex_direction || 'row'} onChange={e => setWs('flex_direction', e.target.value)}>
                                                        <option value="row">Row (Horizontal — Side by Side)</option>
                                                        <option value="column">Column (Vertical — Stacked)</option>
                                                    </select>
                                                </FL>

                                                <FL label="Block Alignment (Horizontal)">
                                                    <select {...inp} value={ws.justify_content || 'space-between'} onChange={e => setWs('justify_content', e.target.value)}>
                                                        <option value="flex-start">Left / Start</option>
                                                        <option value="center">Center</option>
                                                        <option value="flex-end">Right / End</option>
                                                        <option value="space-between">Space Between</option>
                                                        <option value="space-around">Space Around</option>
                                                    </select>
                                                </FL>

                                                <FL label="Block Alignment (Vertical)">
                                                    <select {...inp} value={ws.align_items || 'center'} onChange={e => setWs('align_items', e.target.value)}>
                                                        <option value="flex-start">Top</option>
                                                        <option value="center">Center</option>
                                                        <option value="flex-end">Bottom</option>
                                                        <option value="stretch">Stretch</option>
                                                    </select>
                                                </FL>

                                                {/* Backdrop blur / glassmorphism */}
                                                <FL label="Background Blur (Glassmorphism)">
                                                    <input {...inp} type="number" min="0" max="40" value={ws.backdrop_blur ?? 0} onChange={e => setWs('backdrop_blur', parseInt(e.target.value))} placeholder="0 = Off, 8 = Soft Glass, 20 = Heavy" />
                                                </FL>

                                                {/* Opacity */}
                                                <FL label={`Background Opacity (${Math.round((ws.bg_opacity ?? 1) * 100)}%)`}>
                                                    <input type="range" min="0" max="1" step="0.05" value={ws.bg_opacity ?? 1} onChange={e => setWs('bg_opacity', parseFloat(e.target.value))} style={{ width: '100%', accentColor: ACCENT }} />
                                                </FL>

                                                <p style={{ fontSize: '0.68rem', color: '#555', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                                                    💡 These settings control the <strong style={{ color: '#777' }}>{isHeader ? 'header bar' : 'footer bar'}</strong> wrapper itself. Use the blocks above to edit the content inside.
                                                </p>
                                            </div>
                                        );
                                    })()}
                                    {/* Auth Portal Appearance Studio (for auth-login & auth-register) */}
                                    {isAuthTemplate && (() => {
                                        const ws = data.wrapper_styles || {};
                                        const setWs = (k, v) => setData('wrapper_styles', { ...ws, [k]: v });
                                        const authBlockData = data.blocks?.[0]?.data || {};
                                        const setAuthCopy = (k, v) => {
                                            const baseBlock = data.blocks?.[0] || { id: `${page.slug}-hero`, type: 'auth_appearance', data: {} };
                                            const rest = Array.isArray(data.blocks) ? data.blocks.slice(1) : [];
                                            setData('blocks', [{ ...baseBlock, data: { ...(baseBlock.data || {}), [k]: v } }, ...rest]);
                                        };
                                        return (
                                            <div style={{ marginBottom: '1.75rem', paddingBottom: '1.5rem', borderBottom: '1px solid #2e2e2a' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', padding: '0.75rem', background: 'var(--accent-gold-subtle)', borderRadius: '6px', border: '1px solid var(--accent-soft-border)' }}>
                                                    <Sparkles size={16} color={ACCENT} />
                                                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ddd' }}>
                                                        {page.slug === 'auth-login' ? 'Login Page UI & Animation Studio' : 'Register Page UI & Animation Studio'}
                                                    </span>
                                                </div>

                                                <FL label="Portal Tagline">
                                                    <input {...inp} type="text" value={authBlockData.portal_label || ''} onChange={e => setAuthCopy('portal_label', e.target.value)} placeholder="Student Learning Portal" />
                                                </FL>
                                                <FL label="Top Pill Badge">
                                                    <input {...inp} type="text" value={authBlockData.badge || ''} onChange={e => setAuthCopy('badge', e.target.value)} placeholder="Student Portal" />
                                                </FL>
                                                <FL label="Card Headline">
                                                    <input {...inp} type="text" value={authBlockData.headline || ''} onChange={e => setAuthCopy('headline', e.target.value)} placeholder="Student Portal Login" />
                                                </FL>
                                                <FL label="Card Subtitle">
                                                    <textarea {...inp} style={{ ...inp.style, minHeight: '64px' }} value={authBlockData.subtitle || ''} onChange={e => setAuthCopy('subtitle', e.target.value)} />
                                                </FL>

                                                <FL label="Theme Motion Animation">
                                                    <select {...inp} value={ws.animation_preset || 'floating_orbs'} onChange={e => setWs('animation_preset', e.target.value)}>
                                                        <option value="floating_orbs">Theme Glowing Orbs (Smooth)</option>
                                                        <option value="grid_pulse">Animated Tech Grid Pulse</option>
                                                        <option value="aurora_wave">Theme Aurora Wave</option>
                                                        <option value="particles">Rising Glowing Particles</option>
                                                        <option value="none">No Background Animation</option>
                                                    </select>
                                                </FL>

                                                <FL label="Auth Card Surface Style">
                                                    <select {...inp} value={ws.card_style || 'elevated'} onChange={e => setWs('card_style', e.target.value)}>
                                                        <option value="elevated">Elevated Clean Card (Default)</option>
                                                        <option value="glass">Frosted Glassmorphism</option>
                                                        <option value="bordered">Theme-Accented Bordered Card</option>
                                                    </select>
                                                </FL>

                                                <ColorInput label="Background Base Color" value={ws.bg_color || '#f8fafc'} defaultValue="#f8fafc" onChange={val => setWs('bg_color', val)} />

                                                <FL label="Background Gradient CSS">
                                                    <input {...inp} type="text" value={ws.bg_gradient || ''} onChange={e => setWs('bg_gradient', e.target.value)} placeholder="radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--accent-gold) 10%, transparent) 0%, transparent 45%), linear-gradient(135deg, #ffffff 0%, #f8fafc 54%, #f1f5f9 100%)" />
                                                </FL>

                                                <FL label="Background Image URL">
                                                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                                                        <input {...inp} type="text" value={ws.bg_image || ''} onChange={e => setWs('bg_image', e.target.value)} placeholder="https://... or /storage/media/..." style={{ ...inp.style, flex: 1 }} />
                                                        <button type="button" onClick={() => openMediaPicker(ws.bg_image || '', (url) => setWs('bg_image', url))} style={btnSmall}>
                                                            Media
                                                        </button>
                                                    </div>
                                                </FL>

                                                <FL label={`Background Image Opacity (${ws.bg_image_opacity ?? 28}%)`}>
                                                    <input type="range" min="0" max="100" step="5" value={ws.bg_image_opacity ?? 28} onChange={e => setWs('bg_image_opacity', parseInt(e.target.value, 10))} style={{ width: '100%', accentColor: ACCENT }} />
                                                </FL>

                                                <ColorInput label="Overlay Tint Color" value={ws.bg_overlay_color || '#ffffff'} defaultValue="#ffffff" onChange={val => setWs('bg_overlay_color', val)} />

                                                <FL label={`Overlay Opacity (${ws.bg_overlay_opacity ?? 84}%)`}>
                                                    <input type="range" min="0" max="100" step="5" value={ws.bg_overlay_opacity ?? 84} onChange={e => setWs('bg_overlay_opacity', parseInt(e.target.value, 10))} style={{ width: '100%', accentColor: ACCENT }} />
                                                </FL>
                                            </div>
                                        );
                                    })()}

                                    {/* Site Layout & Page Frame */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', padding: '0.75rem', background: 'var(--accent-gold-subtle)', borderRadius: '6px', border: '1px solid var(--accent-soft-border)' }}>
                                        <Settings2 size={16} color={ACCENT} />
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ddd' }}>Site Layout & Frame</span>
                                    </div>


                                    <FL label="Layout Mode">
                                        <select {...inp} value={data.layout_mode || 'default'} onChange={e => setData('layout_mode', e.target.value)}>
                                            <option value="default">Default Theme Container</option>
                                            <option value="full_width">Full Width Canvas</option>
                                            <option value="boxed">Boxed Frame (Centered)</option>
                                        </select>
                                    </FL>

                                    <FL label="Header & Navigation">
                                        <select {...inp} value={data.hide_header ? 'hide' : 'show'} onChange={e => setData('hide_header', e.target.value === 'hide')}>
                                            <option value="show">Show Global Header</option>
                                            <option value="hide">Hide Header (Landing Page Canvas)</option>
                                        </select>
                                        <a
                                            href="/admin/menus"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.4rem', color: '#60a5fa', fontSize: '0.72rem', textDecoration: 'none', fontWeight: 600 }}
                                        >
                                            <Sliders size={12} /> Manage Header Menu ↗
                                        </a>
                                    </FL>

                                    <FL label="Footer">
                                        <select {...inp} value={data.hide_footer ? 'hide' : 'show'} onChange={e => setData('hide_footer', e.target.value === 'hide')}>
                                            <option value="show">Show Global Footer</option>
                                            <option value="hide">Hide Footer</option>
                                        </select>
                                        <a
                                            href="/admin/settings"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.4rem', color: '#f59e0b', fontSize: '0.72rem', textDecoration: 'none', fontWeight: 600 }}
                                        >
                                            <Sparkles size={12} /> Manage Site Settings & Logo ↗
                                        </a>
                                    </FL>

                                    {/* Theme Styling Controls */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', marginBottom: '1rem', padding: '0.75rem', background: 'var(--accent-gold-subtle)', borderRadius: '6px', border: '1px solid var(--accent-soft-border)' }}>
                                        <Palette size={16} color={ACCENT} />
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ddd' }}>Page Theme Colors</span>
                                    </div>
                                    <FL label="Page Primary Accent Color">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.5rem', border: '1px solid #333', borderRadius: '4px', background: '#161614' }}>
                                            <input type="color" value={data.theme_accent || '#ff0000'} onChange={e => setData('theme_accent', e.target.value)} style={{ width: '28px', height: '28px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#aaa' }}>{data.theme_accent || '#ff0000'}</span>
                                        </div>
                                    </FL>
                                    <FL label="Theme Text Color">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.5rem', border: '1px solid #333', borderRadius: '4px', background: '#161614' }}>
                                            <input type="color" value={data.theme_text_color || '#ffffff'} onChange={e => setData('theme_text_color', e.target.value)} style={{ width: '28px', height: '28px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#aaa' }}>{data.theme_text_color || '#ffffff'}</span>
                                        </div>
                                    </FL>

                                    {/* Layout Template Tools */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', marginBottom: '1rem', padding: '0.75rem', background: 'var(--accent-gold-subtle)', borderRadius: '6px', border: '1px solid var(--accent-soft-border)' }}>
                                        <Download size={16} color={ACCENT} />
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ddd' }}>Template Export & Import</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                        <button type="button" onClick={handleExportTemplate} style={{ ...btnSmall, flex: 1, padding: '0.45rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
                                            <Download size={13} /> Export JSON
                                        </button>
                                        <label style={{ ...btnSmall, flex: 1, padding: '0.45rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', margin: 0 }}>
                                            <Upload size={13} /> Import JSON
                                            <input type="file" accept=".json" onChange={handleImportTemplate} style={{ display: 'none' }} />
                                        </label>
                                    </div>

                                    {/* SEO Settings */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', marginBottom: '1rem', padding: '0.75rem', background: 'var(--accent-gold-subtle)', borderRadius: '6px', border: '1px solid var(--accent-soft-border)' }}>
                                        <Search size={16} color={ACCENT} />
                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ddd' }}>Page SEO Settings</span>
                                    </div>
                                    <FL label="Meta Title"><input {...inp} type="text" value={data.meta_title} onChange={e => setData('meta_title', e.target.value)} /></FL>
                                    <FL label="Meta Description"><textarea {...inp} style={{ ...inp.style, minHeight: '90px' }} value={data.meta_description} onChange={e => setData('meta_description', e.target.value)} /></FL>
                                    <FL label="Meta Keywords"><input {...inp} type="text" value={data.meta_keywords} onChange={e => setData('meta_keywords', e.target.value)} /></FL>

                                    <div style={{ marginTop: '1.5rem', padding: '0.75rem', background: '#111110', border: '1px solid #2e2e2a', borderRadius: '6px' }}>
                                        <div style={{ fontSize: '0.65rem', color: TEXT_MUTED, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '0.5rem' }}>Google Search Preview</div>
                                        <div style={{ fontSize: '0.78rem', color: '#6aacf7', marginBottom: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{data.meta_title || data.title}</div>
                                        <div style={{ fontSize: '0.68rem', color: '#5f9a5f', marginBottom: '0.3rem' }}>yoursite.com/{data.slug}</div>
                                        <div style={{ fontSize: '0.72rem', color: '#aaa', lineHeight: 1.5 }}>{data.meta_description || 'No meta description set yet.'}</div>
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>

                    {/*    RIGHT CANVAS    */}
                    <div style={{ flex: '1 1 0%', minWidth: 0, backgroundColor: '#0e0e0c', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0', position: 'relative' }}>

                        {/* Canvas toolbar hint */}
                        <div style={{ width: '100%', padding: '0.5rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(14,14,12,0.9)', borderBottom: '1px solid #1e1e1c', position: 'sticky', top: 0, zIndex: 10 }}>
                            <span style={{ fontSize: '0.65rem', color: '#444', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                Live Preview   click a section to edit in Navigator
                            </span>
                            <span style={{ fontSize: '0.65rem', color: '#333', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                {getViewportWidth() !== '100%' ? getViewportWidth() : 'Full Width'}
                            </span>
                        </div>

                        {/* Header / Footer Template Info Banner */}
                        {(page.slug === 'header' || page.slug === 'footer') && (
                            <div style={{ width: '100%', padding: '0.6rem 1.5rem', background: 'var(--accent-gold-subtle)', borderBottom: '1px solid var(--accent-soft-border)', display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
                                <LayoutTemplate size={14} color={ACCENT} />
                                <span style={{ fontSize: '0.72rem', color: ACCENT, fontWeight: 600 }}>
                                    {page.slug === 'header' ? 'Global Header Template' : 'Global Footer Template'}
                                </span>
                                <span style={{ fontSize: '0.7rem', color: '#666' }}>
                                    — Widgets added here appear on <strong style={{ color: '#888' }}>every page</strong> of your site. Add blocks, then Save &amp; Publish.
                                </span>
                            </div>
                        )}

                        {/* Device frame */}
                        <div style={{ padding: viewportSize !== 'desktop' ? '1.5rem' : '0', width: '100%', display: 'flex', justifyContent: 'center', flexGrow: 1 }}>
                            <div className={`c2w-preview-frame c2w-preview-${viewportSize}`} style={{
                                width: getViewportWidth(),
                                transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                backgroundColor: 'var(--bg-primary, #f8fafc)',
                                color: 'var(--text-primary, #0f172a)',
                                minHeight: '100%',
                                border: viewportSize !== 'desktop' ? '10px solid #2a2a28' : 'none',
                                borderRadius: viewportSize === 'mobile' ? '24px' : viewportSize === 'tablet' ? '10px' : '0',
                                boxShadow: viewportSize !== 'desktop' ? '0 20px 60px rgba(0,0,0,0.7)' : 'none',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column'
                            }}>
                                {/* Simulated Interactive Header bar */}
                                {!isAuthTemplate && !data.hide_header && page.slug !== 'header' && (
                                    <div
                                        title="Click to Edit Global Header in Page Builder"
                                        onClick={() => {
                                            const targetUrl = headerPageId ? `/admin/pages/${headerPageId}/edit` : '/admin/menus';
                                            window.open(targetUrl, '_blank');
                                        }}
                                        style={{
                                            position: 'relative',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                        }}
                                        onMouseEnter={() => setHoveringHeader(true)}
                                        onMouseLeave={() => setHoveringHeader(false)}
                                    >
                                        {headerBlocks && headerBlocks.length > 0 ? (
                                            <div style={{ pointerEvents: 'none', opacity: 0.85 }}>
                                                <BlockRenderer blocks={headerBlocks} />
                                            </div>
                                        ) : (
                                            <div
                                                style={{
                                                    padding: '0.9rem 2rem',
                                                    borderBottom: '1px solid #2a2a28',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    background: 'rgba(18,18,16,0.97)',
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <span style={{ fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.12em', color: '#ddd' }}>
                                                        {siteName}
                                                    </span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                                    <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.72rem', textTransform: 'uppercase', color: '#888' }}>
                                                        {['Home', 'About', 'Events', 'Contact'].map(n => <span key={n}>{n}</span>)}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {/* Hover Overlay */}
                                        <div
                                            style={{
                                                position: 'absolute',
                                                inset: 0,
                                                backgroundColor: 'rgba(18, 18, 16, 0.4)',
                                                border: '1.5px dashed var(--accent-gold, #ff0000)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                opacity: hoveringHeader ? 1 : 0,
                                                transition: 'opacity 0.2s ease',
                                                zIndex: 10,
                                            }}
                                        >
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: '#111110', border: `1px solid ${ACCENT}`, color: ACCENT, fontSize: '0.75rem', fontWeight: 700, padding: '0.4rem 0.9rem', borderRadius: '20px', letterSpacing: '0.05em', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
                                                <Edit3 size={12} /> EDIT GLOBAL HEADER ↗
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Block previews */}
                                {isAuthTemplate ? (
                                    <div style={{ position: 'relative' }}>
                                        <GuestLayout
                                            maxWidth={page.slug === 'auth-register' ? '560px' : '450px'}
                                            overrideAppearance={{
                                                wrapper_styles: data.wrapper_styles || {},
                                                content: data.blocks?.[0]?.data || {},
                                            }}
                                            portalLabel={data.blocks?.[0]?.data?.portal_label || 'Student Learning Portal'}
                                        >
                                            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                                                <div style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                                    padding: '0.25rem 0.75rem', borderRadius: '20px',
                                                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                                                    fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem',
                                                }}>
                                                    {data.blocks?.[0]?.data?.badge || (page.slug === 'auth-login' ? 'Student Portal' : 'New Student Enrollment')}
                                                </div>
                                                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                                                    {data.blocks?.[0]?.data?.headline || (page.slug === 'auth-login' ? 'Student Portal Login' : `Join ${siteName}`)}
                                                </h2>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', margin: 0 }}>
                                                    {data.blocks?.[0]?.data?.subtitle || 'Preview of your customizable student auth portal.'}
                                                </p>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', pointerEvents: 'none' }}>
                                                <div className="form-control" style={{ opacity: 0.7 }}>you@example.com</div>
                                                <div className="form-control" style={{ opacity: 0.7 }}>••••••••••••</div>
                                                <button type="button" className="btn btn-primary" style={{ width: '100%' }}>
                                                    {page.slug === 'auth-login' ? 'Sign In to Portal' : 'Create Student Account'}
                                                </button>
                                            </div>
                                        </GuestLayout>
                                    </div>
                                ) : data.blocks.length > 0 ? data.blocks.map((block, index) => {
                                    const isSelected = expandedBlockId === block.id;
                                    const IcoW = getWidgetIcon(block.type);
                                    const meta = getWidgetMeta(block.type);
                                    return (
                                        <div key={block.id || index}
                                            onContextMenu={e => handleContextMenu(e, index, block.id)}
                                            onDragOver={e => e.preventDefault()}
                                            onDrop={e => handleDropWidgetOnBlock(e, index)}
                                            onClick={() => { setSidebarTab('navigator'); setExpandedBlockId(block.id); setTimeout(() => blockRefs.current[block.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); }}
                                            style={{ cursor: 'pointer', position: 'relative', outline: isSelected ? `2px solid ${ACCENT}` : '2px solid transparent', outlineOffset: '-2px', transition: 'outline 0.15s' }}>


                                            {/* Selection label */}
                                            {isSelected && (
                                                <div style={{ position: 'absolute', top: 0, left: 0, background: ACCENT, color: 'var(--btn-primary-text, #ffffff)', fontSize: '0.58rem', padding: '0.2rem 0.6rem', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.06em', zIndex: 5, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    {IcoW && <IcoW size={10} />}
                                                    {meta.label}
                                                </div>
                                            )}

                                            {/* Vertical Height / Padding Mouse Drag Resize Handle */}
                                            {isSelected && (
                                                <div
                                                    onMouseDown={e => handleStartMouseResize(e, index, 'vertical')}
                                                    title="Drag mouse up/down to adjust section height & padding"
                                                    style={{
                                                        position: 'absolute',
                                                        bottom: 0,
                                                        left: 0,
                                                        right: 0,
                                                        height: '14px',
                                                        background: 'linear-gradient(180deg, transparent, var(--accent-soft-border))',
                                                        cursor: 'ns-resize',
                                                        zIndex: 20,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}
                                                >
                                                    <div style={{ width: '45px', height: '4px', background: ACCENT, borderRadius: '2px', boxShadow: '0 2px 8px rgba(0,0,0,0.6)' }} />
                                                </div>
                                            )}

                                            {/* Horizontal Container Width Mouse Drag Resize Handle */}
                                            {isSelected && (
                                                <div
                                                    onMouseDown={e => handleStartMouseResize(e, index, 'horizontal')}
                                                    title="Drag mouse left/right to adjust container width"
                                                    style={{
                                                        position: 'absolute',
                                                        top: 0,
                                                        bottom: 0,
                                                        right: 0,
                                                        width: '14px',
                                                        background: 'linear-gradient(90deg, transparent, var(--accent-soft-border))',
                                                        cursor: 'ew-resize',
                                                        zIndex: 20,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}
                                                >
                                                    <div style={{ height: '45px', width: '4px', background: ACCENT, borderRadius: '2px', boxShadow: '0 2px 8px rgba(0,0,0,0.6)' }} />
                                                </div>
                                            )}


                                            {/* Hover overlay */}
                                            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transition: 'background 0.15s', zIndex: 4, background: isSelected ? 'transparent' : 'transparent' }}
                                                onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--accent-gold-subtle)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                                            />
                                            <BlockRenderer
                                                blocks={[block]}
                                                blockIndex={index}
                                                onColumnDrop={handleDropWidgetOnBlock}
                                                onSelectWidget={(selectedWidget) => {
                                                    setSidebarTab('navigator');
                                                    setExpandedBlockId(selectedWidget.id);
                                                }}
                                                selectedWidgetId={expandedBlockId}
                                                featuredEvents={mockFeaturedEvents}
                                                events={mockFeaturedEvents}
                                                filters={{ search: '' }}
                                                contactForm={
                                                    <div className="card" style={{ pointerEvents: 'none' }}>
                                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: ACCENT }}>Contact Form</h3>
                                                        <div className="form-group"><input type="text" className="form-control" placeholder="Your Name" readOnly /></div>
                                                        <div className="form-group"><input type="email" className="form-control" placeholder="Email Address" readOnly /></div>
                                                        <button type="button" className="btn btn-primary" style={{ width: '100%' }}>Send Inquiry</button>
                                                    </div>
                                                }
                                            />

                                        </div>
                                    );
                                }) : (
                                    <div style={{ padding: '4rem 2rem', textAlign: 'center', color: TEXT_MUTED }}>
                                        {(page.slug === 'header' || page.slug === 'footer') ? (
                                            <div style={{ maxWidth: '480px', margin: '0 auto' }}>
                                                <div style={{ fontSize: '3rem', marginBottom: '1.25rem', opacity: 0.2 }}>
                                                    <LayoutTemplate size={64} />
                                                </div>
                                                <p style={{ fontSize: '1.05rem', fontWeight: 700, color: '#888', marginBottom: '0.5rem' }}>
                                                    {page.slug === 'header' ? 'Global Header Template' : 'Global Footer Template'}
                                                </p>
                                                <p style={{ fontSize: '0.82rem', color: '#555', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                                                    {page.slug === 'header'
                                                        ? 'This template appears at the top of every page on your site. Add widgets like Site Logo Branding and Navigation Menu to build your header.'
                                                        : 'This template appears at the bottom of every page on your site. Add Footer Copyright Bar, social links, or contact info widgets.'}
                                                </p>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
                                                    {(page.slug === 'header'
                                                        ? ['site_logo', 'navigation_menu']
                                                        : ['footer_copyright', 'rich_text', 'social_links']
                                                    ).map(wType => {
                                                        const meta = getWidgetMeta(wType);
                                                        const Ico = getWidgetIcon(wType);
                                                        return (
                                                            <button
                                                                key={wType}
                                                                type="button"
                                                                onClick={() => {
                                                                    const id = `${wType}-${Date.now()}`;
                                                                    const newBlock = { id, type: wType, data: getDefaultBlockData(wType) };
                                                                    setData('blocks', [...data.blocks, newBlock]);
                                                                    setExpandedBlockId(id);
                                                                    setSidebarTab('navigator');
                                                                }}
                                                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 0.9rem', fontSize: '0.75rem', fontWeight: 600, background: 'var(--accent-gold-subtle)', border: `1px solid ${ACCENT}`, color: ACCENT, borderRadius: '6px', cursor: 'pointer' }}
                                                            >
                                                                <Ico size={13} /> + {meta.label}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.15 }}>
                                                    <LayoutGrid size={64} />
                                                </div>
                                                <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#555', marginBottom: '0.5rem' }}>Empty Canvas</p>
                                                <p style={{ fontSize: '0.85rem', color: '#444' }}>Go to Widgets tab and click a widget to add it here.</p>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Elementor Style "+ Add New Section Container" Bar */}

                                <div style={{
                                    margin: '2rem 1.5rem',
                                    padding: '1.75rem',
                                    border: `2px dashed ${PANEL_BORDER}`,
                                    borderRadius: '8px',
                                    background: 'rgba(255,255,255,0.015)',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: ACCENT, fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>
                                        <Plus size={18} />
                                        <span>Add New Container / Section Layout</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                        {[
                                            { cols: 1, label: '1 Column', desc: '100% Full Width' },
                                            { cols: 2, label: '2 Columns', desc: '50% / 50%' },
                                            { cols: 3, label: '3 Columns', desc: '33% x 3' },
                                            { cols: 4, label: '4 Columns', desc: '25% x 4' },
                                        ].map(({ cols, label, desc }) => (
                                            <button
                                                key={cols}
                                                type="button"
                                                onClick={() => {
                                                    const id = `section_container-${Date.now()}`;
                                                    const newBlockData = { ...getDefaultBlockData('section_container'), columns: cols };
                                                    setData('blocks', [...data.blocks, { id, type: 'section_container', data: newBlockData }]);
                                                    setExpandedBlockId(id);
                                                    setSidebarTab('navigator');
                                                }}
                                                style={{
                                                    padding: '0.75rem 1rem',
                                                    background: '#1a1a18',
                                                    border: '1px solid #333',
                                                    borderRadius: '6px',
                                                    color: '#ddd',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    gap: '0.2rem',
                                                    transition: 'all 0.2s',
                                                    minWidth: '110px'
                                                }}
                                            >
                                                <div style={{ display: 'flex', gap: '3px', marginBottom: '0.25rem' }}>
                                                    {Array.from({ length: cols }).map((_, i) => (
                                                        <div key={i} style={{ width: `${60 / cols}px`, height: '24px', background: ACCENT, borderRadius: '2px', opacity: 0.8 }} />
                                                    ))}
                                                </div>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{label}</span>
                                                <span style={{ fontSize: '0.62rem', color: TEXT_MUTED }}>{desc}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Simulated Interactive Footer bar */}
                                {!isAuthTemplate && !data.hide_footer && page.slug !== 'footer' && (
                                    <div
                                        title="Click to Edit Global Footer in Page Builder"
                                        onClick={() => {
                                            const targetUrl = footerPageId ? `/admin/pages/${footerPageId}/edit` : '/admin/settings';
                                            window.open(targetUrl, '_blank');
                                        }}
                                        style={{
                                            position: 'relative',
                                            cursor: 'pointer',
                                            marginTop: 'auto',
                                            transition: 'all 0.2s ease',
                                        }}
                                        onMouseEnter={() => setHoveringFooter(true)}
                                        onMouseLeave={() => setHoveringFooter(false)}
                                    >
                                        {footerBlocks && footerBlocks.length > 0 ? (
                                            <div style={{ pointerEvents: 'none', opacity: 0.85 }}>
                                                <BlockRenderer blocks={footerBlocks} />
                                            </div>
                                        ) : (
                                            <div
                                                style={{
                                                    padding: '1.5rem 2rem',
                                                    borderTop: '1px solid #2a2a28',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    background: 'rgba(10,10,9,0.99)',
                                                }}
                                            >
                                                <div style={{ fontSize: '0.75rem', color: '#888' }}>
                                                    © {new Date().getFullYear()} {siteName}. All rights reserved.
                                                </div>
                                            </div>
                                        )}
                                        {/* Hover Overlay */}
                                        <div
                                            style={{
                                                position: 'absolute',
                                                inset: 0,
                                                backgroundColor: 'rgba(18, 18, 16, 0.4)',
                                                border: '1.5px dashed var(--accent-gold, #ff0000)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                opacity: hoveringFooter ? 1 : 0,
                                                transition: 'opacity 0.2s ease',
                                                zIndex: 10,
                                            }}
                                        >
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: '#111110', border: `1px solid ${ACCENT}`, color: ACCENT, fontSize: '0.75rem', fontWeight: 700, padding: '0.4rem 0.9rem', borderRadius: '20px', letterSpacing: '0.05em', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
                                                <Edit3 size={12} /> EDIT GLOBAL FOOTER ↗
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Media Picker Modal Dialog */}
                <MediaPickerModal
                    isOpen={mediaPickerOpen}
                    onClose={() => setMediaPickerOpen(false)}
                    currentUrl={mediaPickerTarget.currentUrl}
                    onSelectImage={handleMediaSelect}
                />

                {/* Elementor Right-Click Context Menu */}
                {contextMenu.visible && (
                    <div style={{
                        position: 'fixed',
                        top: `${contextMenu.y}px`,
                        left: `${contextMenu.x}px`,
                        zIndex: 100000,
                        backgroundColor: '#1d1d1a',
                        border: '1px solid #35352e',
                        borderRadius: '6px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
                        width: '180px',
                        padding: '0.3rem 0',
                        fontSize: '0.78rem',
                        color: '#eee'
                    }}>
                        <div onClick={() => handleDuplicateBlock(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <Copy size={13} color={ACCENT} />
                            <span>Duplicate</span>
                        </div>
                        {data.blocks[contextMenu.idx]?.type === 'section_container' && (
                            <>
                                <div onClick={() => handleAddColumn(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: ACCENT }}>
                                    <Plus size={13} />
                                    <span>Add New Column</span>
                                </div>
                                <div onClick={() => handleRemoveColumn(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                    <Minus size={13} />
                                    <span>Remove Column</span>
                                </div>
                            </>
                        )}

                        <div onClick={() => handleCopyBlock(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <Copy size={13} />
                            <span>Copy Block</span>
                        </div>
                        <div onClick={() => handlePasteBlock(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: copiedBlock ? 'pointer' : 'not-allowed', opacity: copiedBlock ? 1 : 0.4 }}>
                            <Plus size={13} />
                            <span>Paste Block</span>
                        </div>
                        <div style={{ height: '1px', backgroundColor: '#2a2a28', margin: '0.25rem 0' }} />
                        <div onClick={() => handleCopyStyle(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <Palette size={13} color={ACCENT} />
                            <span>Copy Style</span>
                        </div>
                        <div onClick={() => handlePasteStyle(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: copiedStyle ? 'pointer' : 'not-allowed', opacity: copiedStyle ? 1 : 0.4 }}>
                            <Palette size={13} />
                            <span>Paste Style</span>
                        </div>
                        <div style={{ height: '1px', backgroundColor: '#2a2a28', margin: '0.25rem 0' }} />
                        <div onClick={() => handleSaveCustomWidget(contextMenu.idx)} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: ACCENT, fontWeight: 600 }}>
                            <Save size={13} />
                            <span>Save as Custom Widget</span>
                        </div>
                        <div style={{ height: '1px', backgroundColor: '#2a2a28', margin: '0.25rem 0' }} />

                        <div onClick={() => {
                            const targetBlock = data.blocks[contextMenu.idx];
                            const bId = contextMenu.blockId || targetBlock?.id || contextMenu.idx;
                            const label = targetBlock ? getWidgetMeta(targetBlock.type).label : 'Section';
                            requestDeleteBlock(bId, label);
                            closeContextMenu();
                        }} style={{ padding: '0.5rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#f87171' }}>
                            <Trash2 size={13} />
                            <span>Delete Section</span>
                        </div>
                    </div>
                )}

                {/* Custom Delete Confirmation Modal Dialog */}
                {deleteTarget && (
                    <div style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 110000,
                        backgroundColor: 'rgba(0,0,0,0.75)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem'
                    }}>
                        <div style={{
                            width: '100%',
                            maxWidth: '420px',
                            backgroundColor: '#1d1d1a',
                            border: '1px solid #35352e',
                            borderRadius: '12px',
                            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)',
                            padding: '1.5rem',
                            textAlign: 'center',
                            color: '#eee'
                        }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                backgroundColor: 'rgba(239,68,68,0.12)',
                                border: '1px solid rgba(239,68,68,0.3)',
                                color: '#f87171',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1rem'
                            }}>
                                <Trash2 size={24} />
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', color: '#fff' }}>
                                Delete Section?
                            </h3>
                            <p style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                                Are you sure you want to delete <strong style={{ color: '#fff' }}>"{deleteTarget.label}"</strong>? This action will remove the section from your layout.
                            </p>
                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget(null)}
                                    style={{
                                        flex: 1,
                                        padding: '0.65rem 1rem',
                                        borderRadius: '6px',
                                        border: '1px solid #3d3d37',
                                        background: 'transparent',
                                        color: '#ccc',
                                        fontWeight: 600,
                                        fontSize: '0.82rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmDeleteBlock}
                                    style={{
                                        flex: 1,
                                        padding: '0.65rem 1rem',
                                        borderRadius: '6px',
                                        border: 'none',
                                        background: '#ef4444',
                                        color: '#ffffff',
                                        fontWeight: 700,
                                        fontSize: '0.82rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
            <UnsavedChangesDialog />
            {confirmModal}
        </MediaPickerContext.Provider>
    );
}





