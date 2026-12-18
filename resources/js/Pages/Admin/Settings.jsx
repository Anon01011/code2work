import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import MediaPickerModal from '@/Components/MediaPickerModal';
import {
    Globe, Search, Share2, Mail, BookOpen, Shield,
    Upload, CheckCircle2, AlertTriangle, Eye, EyeOff,
    Send, RefreshCw, Loader, Sun, Image as ImageIcon, Trash2, CreditCard
} from 'lucide-react';

const ACCENT = 'var(--accent-gold, #ff0000)';
const THEME_PRESETS = [
    { name: 'Crimson Red & Black (Default)', theme: 'light', primary: '#ff0000', bg: '#ffffff', text: '#000000', heading: '#000000', btnBg: '#ff0000', btnText: '#ffffff' },
    { name: 'Emerald Engineering', theme: 'light', primary: '#0f766e', bg: '#f8fafc', text: '#0f172a', heading: '#0f172a', btnBg: '#0f766e', btnText: '#ffffff' },
    { name: 'Obsidian Night (Dark)', theme: 'dark', primary: '#ff0000', bg: '#0b1120', text: '#f8fafc', heading: '#f8fafc', btnBg: '#ff0000', btnText: '#ffffff' },
    { name: 'Amber Terminal', theme: 'light', primary: '#b45309', bg: '#fafaf9', text: '#1c1917', heading: '#1c1917', btnBg: '#b45309', btnText: '#ffffff' },
    { name: 'Royal Violet', theme: 'light', primary: '#6d28d9', bg: '#faf8ff', text: '#1e1b4b', heading: '#1e1b4b', btnBg: '#6d28d9', btnText: '#ffffff' },
];
const TABS = [
    { key: 'general', label: 'General', icon: Globe },
    { key: 'theme', label: 'Appearance', icon: Sun },
    { key: 'payments', label: 'Payments', icon: CreditCard },
    { key: 'seo', label: 'SEO', icon: Search },
    { key: 'social', label: 'Social', icon: Share2 },
    { key: 'email', label: 'Email/SMTP', icon: Mail },
    { key: 'reading', label: 'Reading', icon: BookOpen },
    { key: 'security', label: 'Security', icon: Shield },
];

const FL = ({ label, hint, children, error }) => (
    <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: '#888', fontWeight: 600, marginBottom: '0.4rem' }}>{label}</label>
        {children}
        {hint && <p style={{ fontSize: '0.7rem', color: '#555', marginTop: '0.3rem' }}>{hint}</p>}
        {error && <p style={{ fontSize: '0.72rem', color: '#f87171', marginTop: '0.3rem' }}>{error}</p>}
    </div>
);

const inp = { className: 'form-control', style: { fontSize: '0.85rem', padding: '0.5rem 0.75rem' } };

export default function Settings({ settingsData }) {
    const [activeTab, setActiveTab] = useState('general');
    const [showSmtpPass, setShowSmtpPass] = useState(false);
    const [smtpTesting, setSmtpTesting] = useState(false);
    const [testEmail, setTestEmail] = useState('');
    const [mediaPickerTarget, setMediaPickerTarget] = useState({ open: false, field: null, currentUrl: '' });

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        // General
        site_name: settingsData.site_name || '',
        site_tagline: settingsData.site_tagline || '',
        contact_email: settingsData.contact_email || '',
        contact_phone: settingsData.contact_phone || '',
        address: settingsData.address || '',
        working_hours: settingsData.working_hours || '',
        footer_text: settingsData.footer_text || '',
        footer_description: settingsData.footer_description || '',
        header_logo: null,
        footer_logo: null,
        site_favicon: null,
        header_logo_url: settingsData.header_logo || '',
        footer_logo_url: settingsData.footer_logo || '',
        site_favicon_url: settingsData.site_favicon || '',
        // Theme & Appearance
        site_theme: settingsData.site_theme || 'light',
        primary_color: settingsData.primary_color || '#ff0000',
        global_text_color: settingsData.global_text_color || '#000000',
        global_heading_color: settingsData.global_heading_color || '#000000',
        global_button_bg: settingsData.global_button_bg || '#ff0000',
        global_button_text: settingsData.global_button_text || '#ffffff',
        global_bg_color: settingsData.global_bg_color || '#ffffff',
        h1_size: settingsData.h1_size || '2.5rem',
        h2_size: settingsData.h2_size || '2rem',
        h3_size: settingsData.h3_size || '1.5rem',
        h4_size: settingsData.h4_size || '1.25rem',
        h5_size: settingsData.h5_size || '1.1rem',
        h6_size: settingsData.h6_size || '1rem',
        // SEO
        default_meta_title: settingsData.default_meta_title || '',
        default_meta_description: settingsData.default_meta_description || '',
        default_meta_keywords: settingsData.default_meta_keywords || '',
        google_analytics_id: settingsData.google_analytics_id || '',
        google_search_console: settingsData.google_search_console || '',
        // Social
        facebook_link: settingsData.facebook_link || '',
        instagram_link: settingsData.instagram_link || '',
        linkedin_link: settingsData.linkedin_link || '',
        youtube_link: settingsData.youtube_link || '',
        twitter_link: settingsData.twitter_link || '',
        // SMTP
        smtp_host: settingsData.smtp_host || '',
        smtp_port: settingsData.smtp_port || '587',
        smtp_username: settingsData.smtp_username || '',
        smtp_password: '',
        smtp_encryption: settingsData.smtp_encryption || 'tls',
        smtp_from_email: settingsData.smtp_from_email || '',
        smtp_from_name: settingsData.smtp_from_name || '',
        // Reading / System & Security Controls
        items_per_page: settingsData.items_per_page || '10',
        maintenance_mode: settingsData.maintenance_mode === '1' ? '1' : '0',
        registration_open: settingsData.registration_open === '1' ? '1' : '0',
        allow_student_self_enroll: settingsData.allow_student_self_enroll === '1' ? '1' : '0',
        max_login_attempts: settingsData.max_login_attempts || '5',
        lockout_duration_minutes: settingsData.lockout_duration_minutes || '15',
        enable_honeypot_bot_trap: settingsData.enable_honeypot_bot_trap === '0' ? '0' : '1',
        custom_admin_slug: settingsData.custom_admin_slug || '',
        admin_login_key: settingsData.admin_login_key || '',
        enable_mobile_otp_login: settingsData.enable_mobile_otp_login === '1' ? '1' : '0',
        otp_delivery_channel: settingsData.otp_delivery_channel || 'email',
        otp_expiry_minutes: settingsData.otp_expiry_minutes || '10',
        otp_webhook_url: settingsData.otp_webhook_url || '',
        otp_webhook_secret: '',
        show_footer_social: settingsData.show_footer_social !== '0' ? '1' : '0',
        show_contact_social: settingsData.show_contact_social !== '0' ? '1' : '0',
        show_facebook_footer: settingsData.show_facebook_footer !== '0' ? '1' : '0',
        show_facebook_contact: settingsData.show_facebook_contact !== '0' ? '1' : '0',
        show_instagram_footer: settingsData.show_instagram_footer !== '0' ? '1' : '0',
        show_instagram_contact: settingsData.show_instagram_contact !== '0' ? '1' : '0',
        show_linkedin_footer: settingsData.show_linkedin_footer !== '0' ? '1' : '0',
        show_linkedin_contact: settingsData.show_linkedin_contact !== '0' ? '1' : '0',
        show_youtube_footer: settingsData.show_youtube_footer !== '0' ? '1' : '0',
        show_youtube_contact: settingsData.show_youtube_contact !== '0' ? '1' : '0',
        show_twitter_footer: settingsData.show_twitter_footer !== '0' ? '1' : '0',
        show_twitter_contact: settingsData.show_twitter_contact !== '0' ? '1' : '0',
        // Payment Gateways
        payment_currency: settingsData.payment_currency || 'INR',
        razorpay_enabled: settingsData.razorpay_enabled === '1' ? '1' : '0',
        razorpay_mode: settingsData.razorpay_mode || 'test',
        razorpay_key_id: settingsData.razorpay_key_id || '',
        razorpay_key_secret: '',
        razorpay_webhook_secret: '',
        offline_payment_enabled: settingsData.offline_payment_enabled === '0' ? '0' : '1',
        offline_payment_title: settingsData.offline_payment_title || 'Offline Bank Transfer / UPI Verification',
        offline_payment_instructions: settingsData.offline_payment_instructions || 'Transfer course fee via IMPS / NEFT / UPI and submit your Transaction Reference ID & receipt screenshot below. Admissions verifies within 2–12 hours.',
        offline_require_proof: settingsData.offline_require_proof === '1' ? '1' : '0',
    });


    const handleSubmit = (e) => { e.preventDefault(); post('/admin/settings'); };

    const handleSmtpTest = () => {
        if (!testEmail) return;
        setSmtpTesting(true);
        router.post('/admin/settings/test-smtp', { test_email: testEmail }, {
            onFinish: () => setSmtpTesting(false),
        });
    };

    const ToggleSwitch = ({ field, label, hint }) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0.85rem 1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '1rem' }}>
            <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</div>
                {hint && <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{hint}</div>}
            </div>
            <button type="button" onClick={() => setData(field, data[field] === '1' ? '0' : '1')}
                style={{ width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer', position: 'relative', background: data[field] === '1' ? ACCENT : '#666', transition: 'background 0.2s', flexShrink: 0 }}>
                <span style={{ position: 'absolute', top: '3px', left: data[field] === '1' ? '22px' : '3px', width: '18px', height: '18px', background: '#fff', borderRadius: '50%', transition: 'left 0.2s', display: 'block' }} />
            </button>
        </div>
    );

    const success = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('success');

    return (
        <AdminLayout>
            <Head title="Settings" />

            <div style={{ marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem', fontFamily: 'var(--font-title)' }}>Settings</h2>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Manage site configuration, default public theme, SMTP email, SEO, and security.</div>
            </div>

            {/* Tab navigation */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '1.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '6px', flexWrap: 'wrap' }}>
                {TABS.map(({ key, label, icon: Icon }) => (
                    <button key={key} type="button" onClick={() => setActiveTab(key)}
                        style={{ flex: '1 1 auto', minWidth: '95px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', padding: '0.6rem 0.85rem', border: 'none', borderRadius: '7px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, background: activeTab === key ? ACCENT : 'transparent', color: activeTab === key ? '#ffffff' : 'var(--text-secondary)', transition: 'all 0.18s' }}>
                        <Icon size={14} />
                        {label}
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit}>
                {Object.keys(errors).length > 0 && (
                    <div style={{ marginBottom: '1rem', padding: '0.9rem 1.05rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: '8px', color: '#dc2626', fontSize: '0.82rem' }}>
                        <strong>Unable to save settings — please fix:</strong>
                        <ul style={{ margin: '0.35rem 0 0 1.15rem', padding: 0 }}>
                            {Object.entries(errors).map(([field, msg]) => (
                                <li key={field}><code>{field}</code>: {msg}</li>
                            ))}
                        </ul>
                    </div>
                )}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '2rem', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>

                    {/* ── GENERAL ── */}
                    {activeTab === 'general' && (
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Globe size={16} /> Branding & Contact</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <FL label="Site / Brand Name" error={errors.site_name}>
                                    <input {...inp} type="text" value={data.site_name} onChange={e => setData('site_name', e.target.value)} required />
                                </FL>
                                <FL label="Site Tagline" error={errors.site_tagline}>
                                    <input {...inp} type="text" value={data.site_tagline} onChange={e => setData('site_tagline', e.target.value)} placeholder="From Code to Career" required />
                                </FL>
                                <FL label="Contact Email" error={errors.contact_email}>
                                    <input {...inp} type="email" value={data.contact_email} onChange={e => setData('contact_email', e.target.value)} required />
                                </FL>
                                <FL label="Contact Phone" error={errors.contact_phone}>
                                    <input {...inp} type="text" value={data.contact_phone} onChange={e => setData('contact_phone', e.target.value)} required />
                                </FL>
                                <FL label="Headquarters / Physical Address" hint="Displayed in the public footer & contact page.">
                                    <input {...inp} type="text" value={data.address} onChange={e => setData('address', e.target.value)} placeholder="450 Mission Street, Suite 400, San Francisco, CA" />
                                </FL>
                                <FL label="Business / Working Hours" hint="Displayed in contact widgets & footer.">
                                    <input {...inp} type="text" value={data.working_hours} onChange={e => setData('working_hours', e.target.value)} placeholder="Mon - Sat: 9:00 AM - 7:00 PM" />
                                </FL>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <FL label="Footer About / Description" hint="Brief company introduction shown in footer column 1.">
                                    <textarea className="form-control" style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem', minHeight: '75px' }} value={data.footer_description} onChange={e => setData('footer_description', e.target.value)} placeholder="Bespoke event planning, technical production, and visual art installations..." />
                                </FL>
                                <FL label="Footer Copyright Text" hint="Copyright line shown at bottom of site.">
                                    <textarea className="form-control" style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem', minHeight: '75px' }} value={data.footer_text} onChange={e => setData('footer_text', e.target.value)} placeholder="© {year} {site_name}. All rights reserved." />
                                </FL>
                            </div>
                            <hr style={{ borderColor: 'var(--border-color, #e6e4df)', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary, #1a1a18)', marginBottom: '1rem', fontWeight: 700 }}>Logo & Branding Assets</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                                {[
                                    ['header_logo', 'Header Navigation Logo', settingsData.header_logo],
                                    ['footer_logo', 'Footer Branding Logo', settingsData.footer_logo],
                                    ['site_favicon', 'Site Favicon (Tab Icon)', settingsData.site_favicon]
                                ].map(([field, label, current]) => {
                                    const logoUrl = data[field + '_url'] || (typeof data[field] === 'string' ? data[field] : null) || current;
                                    const isFavicon = field === 'site_favicon';
                                    return (
                                        <FL key={field} label={label} error={errors[field]}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                                {logoUrl && (
                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'var(--bg-secondary, #f8f6f0)', border: '1px solid var(--border-color, #e6e4df)', borderRadius: '8px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                            <img src={logoUrl} alt="Logo preview" style={{ maxHeight: '42px', maxWidth: '140px', objectFit: 'contain', background: 'var(--bg-card, #ffffff)', padding: '4px', borderRadius: '4px', border: '1px solid var(--border-color, #e6e4df)' }} />
                                                            <span style={{ fontSize: '0.72rem', color: 'var(--text-primary, #1a1a18)', fontWeight: 600 }}>
                                                                {isFavicon ? 'Active Favicon' : 'Active Logo'}
                                                            </span>
                                                        </div>
                                                        <button type="button" onClick={() => setData(prev => ({ ...prev, [field]: '', [field + '_url']: '' }))} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', fontSize: '0.7rem', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>
                                                            <Trash2 size={12} /> Remove
                                                        </button>
                                                    </div>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => setMediaPickerTarget({ open: true, field, currentUrl: logoUrl || '' })}
                                                    className="btn btn-secondary"
                                                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8rem', padding: '0.65rem 1rem', cursor: 'pointer', background: 'var(--bg-secondary, #f8f6f0)', border: `1px solid var(--border-color, #e6e4df)`, color: 'var(--text-primary, #1a1a18)', borderRadius: '6px', fontWeight: 600, transition: 'all 0.2s' }}
                                                    onMouseEnter={e => { e.currentTarget.style.borderColor = ACCENT; e.currentTarget.style.color = ACCENT; }}
                                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color, #e6e4df)'; e.currentTarget.style.color = 'var(--text-primary, #1a1a18)'; }}
                                                >
                                                    <ImageIcon size={15} color={ACCENT} />
                                                    <span>Choose Media</span>
                                                </button>
                                            </div>
                                        </FL>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ── THEME & APPEARANCE ── */}
                    {activeTab === 'theme' && (
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Sun size={16} /> Site Theme &amp; Global Color Scheme</h3>
                            <p style={{ color: '#888', fontSize: '0.8rem', marginBottom: '1.5rem' }}>Configure global color palette, button styling, and heading typography sizes across the entire website.</p>

                            <FL label="Default Public Site Theme" error={errors.site_theme}>
                                <select {...inp} value={data.site_theme} onChange={e => setData('site_theme', e.target.value)}>
                                    <option value="light">Light Academy Mode (Custom Accent &amp; Surface)</option>
                                    <option value="dark">Dark Academy Mode (Obsidian Slate &amp; Bright Accent)</option>
                                </select>
                            </FL>

                            <div style={{ marginBottom: '1.25rem' }}>
                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: '#888', fontWeight: 600, marginBottom: '0.5rem' }}>
                                    One-Click Theme Presets
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {THEME_PRESETS.map(p => (
                                        <button
                                            key={p.name}
                                            type="button"
                                            onClick={() => setData(prev => ({
                                                ...prev,
                                                site_theme: p.theme,
                                                primary_color: p.primary,
                                                global_bg_color: p.bg,
                                                global_text_color: p.text,
                                                global_heading_color: p.heading,
                                                global_button_bg: p.btnBg,
                                                global_button_text: p.btnText,
                                            }))}
                                            style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                                                padding: '0.45rem 0.8rem', borderRadius: '8px', cursor: 'pointer',
                                                border: data.primary_color?.toLowerCase() === p.primary ? `2px solid ${p.primary}` : '1px solid #334155',
                                                background: 'rgba(15, 23, 42, 0.55)', color: '#e2e8f0', fontSize: '0.78rem', fontWeight: 600,
                                            }}
                                        >
                                            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: p.primary, display: 'inline-block' }} />
                                            {p.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <hr style={{ borderColor: '#2a2a28', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: ACCENT, marginBottom: '1rem', fontWeight: 700 }}>Global Color Palette</h4>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <FL label="Primary Accent Color">
                                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                        <input type="color" value={data.primary_color} onChange={e => setData('primary_color', e.target.value)} style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                        <input {...inp} type="text" value={data.primary_color} onChange={e => setData('primary_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                    </div>
                                </FL>
                                <FL label="Global Text Color">
                                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                        <input type="color" value={data.global_text_color} onChange={e => setData('global_text_color', e.target.value)} style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                        <input {...inp} type="text" value={data.global_text_color} onChange={e => setData('global_text_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                    </div>
                                </FL>
                                <FL label="Global Heading (H1-H6) Color">
                                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                        <input type="color" value={data.global_heading_color} onChange={e => setData('global_heading_color', e.target.value)} style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                        <input {...inp} type="text" value={data.global_heading_color} onChange={e => setData('global_heading_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                    </div>
                                </FL>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <FL label="Button Background Color">
                                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                        <input type="color" value={data.global_button_bg} onChange={e => setData('global_button_bg', e.target.value)} style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                        <input {...inp} type="text" value={data.global_button_bg} onChange={e => setData('global_button_bg', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                    </div>
                                </FL>
                                <FL label="Button Text Color">
                                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                        <input type="color" value={data.global_button_text} onChange={e => setData('global_button_text', e.target.value)} style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                        <input {...inp} type="text" value={data.global_button_text} onChange={e => setData('global_button_text', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                    </div>
                                </FL>
                                <FL label="Global Background Color">
                                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                        <input type="color" value={data.global_bg_color} onChange={e => setData('global_bg_color', e.target.value)} style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                        <input {...inp} type="text" value={data.global_bg_color} onChange={e => setData('global_bg_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                    </div>
                                </FL>
                            </div>

                            <hr style={{ borderColor: '#2a2a28', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: ACCENT, marginBottom: '1rem', fontWeight: 700 }}>Heading Typography Sizes (H1 – H6)</h4>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                                <FL label="H1 Size"><input {...inp} type="text" value={data.h1_size} onChange={e => setData('h1_size', e.target.value)} placeholder="2.5rem" /></FL>
                                <FL label="H2 Size"><input {...inp} type="text" value={data.h2_size} onChange={e => setData('h2_size', e.target.value)} placeholder="2.0rem" /></FL>
                                <FL label="H3 Size"><input {...inp} type="text" value={data.h3_size} onChange={e => setData('h3_size', e.target.value)} placeholder="1.5rem" /></FL>
                                <FL label="H4 Size"><input {...inp} type="text" value={data.h4_size} onChange={e => setData('h4_size', e.target.value)} placeholder="1.25rem" /></FL>
                                <FL label="H5 Size"><input {...inp} type="text" value={data.h5_size} onChange={e => setData('h5_size', e.target.value)} placeholder="1.1rem" /></FL>
                                <FL label="H6 Size"><input {...inp} type="text" value={data.h6_size} onChange={e => setData('h6_size', e.target.value)} placeholder="1.0rem" /></FL>
                            </div>
                        </div>
                    )}

                    {/* ── PAYMENT GATEWAYS (RAZORPAY & OFFLINE) ── */}
                    {activeTab === 'payments' && (
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <CreditCard size={16} /> Course Payment Gateways (Razorpay Online &amp; Offline Manual)
                            </h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.5rem' }}>
                                Enable Razorpay instant checkout and/or Offline Bank/UPI verification. When enabled, students can enroll and pay directly from any Course page or the Student Portal.
                            </p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                <FL label="Default Checkout Currency" error={errors.payment_currency}>
                                    <select {...inp} value={data.payment_currency} onChange={e => setData('payment_currency', e.target.value)}>
                                        <option value="INR">INR (₹ Indian Rupee)</option>
                                        <option value="USD">USD ($ US Dollar)</option>
                                        <option value="EUR">EUR (€ Euro)</option>
                                        <option value="GBP">GBP (£ British Pound)</option>
                                        <option value="SGD">SGD (S$ Singapore Dollar)</option>
                                        <option value="AED">AED (United Arab Emirates Dirham)</option>
                                    </select>
                                </FL>
                                <FL label="Razorpay Environment Mode" error={errors.razorpay_mode}>
                                    <select {...inp} value={data.razorpay_mode} onChange={e => setData('razorpay_mode', e.target.value)}>
                                        <option value="test">Test / Sandbox (rzp_test_...)</option>
                                        <option value="live">Live Production (rzp_live_...)</option>
                                    </select>
                                </FL>
                            </div>

                            {/* Razorpay Online Section */}
                            <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem', background: 'var(--bg-secondary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
                                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                        1. Razorpay Online Payment Gateway
                                    </div>
                                    {(() => {
                                        const hasKeys = Boolean((data.razorpay_key_id || '').trim()) && (Boolean((data.razorpay_key_secret || '').trim()) || settingsData.razorpay_key_secret_configured === '1');
                                        const ready = data.razorpay_enabled === '1' && hasKeys;
                                        return (
                                            <span style={{
                                                fontSize: '0.72rem', fontWeight: 700, padding: '0.22rem 0.65rem', borderRadius: '999px',
                                                background: ready ? 'rgba(16,185,129,0.14)' : (data.razorpay_enabled === '1' ? 'rgba(245,158,11,0.15)' : 'rgba(100,116,139,0.14)'),
                                                color: ready ? '#059669' : (data.razorpay_enabled === '1' ? '#d97706' : 'var(--text-secondary)'),
                                            }}>
                                                {ready ? 'Ready for Checkout' : (data.razorpay_enabled === '1' ? 'Key ID & Secret Required' : 'Disabled')}
                                            </span>
                                        );
                                    })()}
                                </div>
                                <ToggleSwitch
                                    field="razorpay_enabled"
                                    label="Enable Razorpay Online Checkout"
                                    hint="Displays 'Pay Online with Razorpay' on paid Course pages & Student Checkout (requires both Razorpay Key ID and Key Secret below)."
                                />
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                                    <FL label="Razorpay Key ID" error={errors.razorpay_key_id} hint="Public API key ID from Razorpay Dashboard -> Settings -> API Keys.">
                                        <input {...inp} type="text" value={data.razorpay_key_id} onChange={e => setData('razorpay_key_id', e.target.value)} placeholder="rzp_test_XXXXXXXXXXXXXX" />
                                    </FL>
                                    <FL
                                        label="Razorpay Key Secret"
                                        error={errors.razorpay_key_secret}
                                        hint={settingsData.razorpay_key_secret_configured === '1'
                                            ? 'Secret already saved on server (never exposed). Leave blank to keep existing secret.'
                                            : 'Required for server-side Order creation and HMAC-SHA256 verification.'}
                                    >
                                        <input
                                            {...inp}
                                            type="password"
                                            value={data.razorpay_key_secret}
                                            onChange={e => setData('razorpay_key_secret', e.target.value)}
                                            placeholder={settingsData.razorpay_key_secret_configured === '1' ? '•••••••• (Configured)' : 'Enter Razorpay Key Secret'}
                                        />
                                    </FL>
                                </div>
                                <FL
                                    label="Razorpay Webhook Secret (Optional)"
                                    error={errors.razorpay_webhook_secret}
                                    hint={`Webhook URL: ${(typeof window !== 'undefined' ? window.location.origin : '')}/payments/razorpay/webhook${settingsData.razorpay_webhook_secret_configured === '1' ? ' (Secret configured — leave blank to keep)' : ''}`}
                                >
                                    <input
                                        {...inp}
                                        type="password"
                                        value={data.razorpay_webhook_secret}
                                        onChange={e => setData('razorpay_webhook_secret', e.target.value)}
                                        placeholder={settingsData.razorpay_webhook_secret_configured === '1' ? '•••••••• (Configured)' : 'Enter Webhook Signing Secret'}
                                    />
                                </FL>
                            </div>

                            {/* Offline / Manual Verification Gateway */}
                            <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', background: 'var(--bg-secondary)' }}>
                                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                                    2. Offline Payment Gateway (Manual Verification)
                                </div>
                                <ToggleSwitch
                                    field="offline_payment_enabled"
                                    label="Enable Offline / Bank Transfer Verification"
                                    hint="Lets students submit Bank / UPI / Cash transaction reference IDs & receipt proofs. Course unlocks after Admin verifies the payment."
                                />
                                <FL label="Gateway Display Label" error={errors.offline_payment_title}>
                                    <input {...inp} type="text" value={data.offline_payment_title} onChange={e => setData('offline_payment_title', e.target.value)} placeholder="Offline Bank Transfer / UPI Verification" />
                                </FL>
                                <FL label="Bank / UPI Instructions Shown on Checkout" error={errors.offline_payment_instructions}>
                                    <textarea
                                        className="form-control"
                                        style={{ fontSize: '0.85rem', padding: '0.55rem 0.75rem', minHeight: '85px' }}
                                        value={data.offline_payment_instructions}
                                        onChange={e => setData('offline_payment_instructions', e.target.value)}
                                        placeholder="Bank Name, Account Number, IFSC / SWIFT, UPI ID, and Admissions contact..."
                                    />
                                </FL>
                                <ToggleSwitch
                                    field="offline_require_proof"
                                    label="Require Receipt / Screenshot Upload"
                                    hint="When ON, students must attach a JPG, PNG, WEBP, or PDF payment proof before submitting."
                                />
                            </div>
                        </div>
                    )}

                    {/* ── SEO ── */}
                    {activeTab === 'seo' && (
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', padding: '0.85rem 1.1rem', background: 'rgba(197, 168, 128, 0.08)', border: '1px solid rgba(197, 168, 128, 0.25)', borderRadius: '8px' }}>
                                <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                                    Looking for <strong>Sitemap generation</strong>, <strong>robots.txt editor</strong>, <strong>Open Graph</strong> &amp; <strong>IndexNow</strong>?
                                </div>
                                <a href="/admin/seo" className="btn btn-secondary btn-small" style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>
                                    Open SEO &amp; Sitemap Manager &rarr;
                                </a>
                            </div>

                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Search size={16} /> Default SEO Meta</h3>
                            <p style={{ color: '#666', fontSize: '0.8rem', marginBottom: '1.5rem' }}>These values are used as fallbacks when a page doesn't have custom SEO settings.</p>
                            <FL label="Default Meta Title" error={errors.default_meta_title}>
                                <input {...inp} type="text" value={data.default_meta_title} onChange={e => setData('default_meta_title', e.target.value)} required />
                                <div style={{ fontSize: '0.68rem', color: data.default_meta_title.length > 60 ? '#f87171' : '#666', marginTop: '0.25rem' }}>{data.default_meta_title.length}/60 chars (recommended max)</div>
                            </FL>
                            <FL label="Default Meta Description" error={errors.default_meta_description}>
                                <textarea className="form-control" style={{ fontSize: '0.85rem', minHeight: '90px' }} value={data.default_meta_description} onChange={e => setData('default_meta_description', e.target.value)} required />
                                <div style={{ fontSize: '0.68rem', color: data.default_meta_description.length > 160 ? '#f87171' : '#666', marginTop: '0.25rem' }}>{data.default_meta_description.length}/160 chars</div>
                            </FL>
                            <FL label="Default Keywords" hint="Comma-separated keywords, e.g. event management, visual media" error={errors.default_meta_keywords}>
                                <input {...inp} type="text" value={data.default_meta_keywords} onChange={e => setData('default_meta_keywords', e.target.value)} required />
                            </FL>
                            <hr style={{ borderColor: '#2a2a28', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: '#ddd', marginBottom: '1rem', fontWeight: 700 }}>Tracking & Verification</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <FL label="Google Analytics ID" hint="e.g. G-XXXXXXXXXX or UA-XXXXX-Y" error={errors.google_analytics_id}>
                                    <input {...inp} type="text" value={data.google_analytics_id} onChange={e => setData('google_analytics_id', e.target.value)} placeholder="G-XXXXXXXXXX" />
                                </FL>
                                <FL label="Google Search Console Verification" hint="Meta tag content value from GSC" error={errors.google_search_console}>
                                    <input {...inp} type="text" value={data.google_search_console} onChange={e => setData('google_search_console', e.target.value)} placeholder="verification_token_here" />
                                </FL>
                            </div>
                        </div>
                    )}

                    {/* ── SOCIAL ── */}
                    {activeTab === 'social' && (
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Share2 size={16} /> Social Network Links</h3>
                            {[
                                ['facebook_link', 'Facebook Profile URL', 'https://facebook.com/yourpage', 'facebook'],
                                ['instagram_link', 'Instagram Profile URL', 'https://instagram.com/yourhandle', 'instagram'],
                                ['linkedin_link', 'LinkedIn Company URL', 'https://linkedin.com/company/yourco', 'linkedin'],
                                ['youtube_link', 'YouTube Channel URL', 'https://youtube.com/@yourchannel', 'youtube'],
                                ['twitter_link', 'X / Twitter Profile', 'https://x.com/yourhandle', 'twitter'],
                            ].map(([field, label, placeholder, name]) => {
                                const footerField = `show_${name}_footer`;
                                const contactField = `show_${name}_contact`;
                                return (
                                    <div key={field} style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                                        <FL label={label} error={errors[field]}>
                                            <input {...inp} type="url" value={data[field]} onChange={e => setData(field, e.target.value)} placeholder={placeholder} />
                                        </FL>
                                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem', paddingLeft: '0.25rem' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 500 }}>
                                                <input type="checkbox" checked={data[footerField] === '1'} onChange={e => setData(footerField, e.target.checked ? '1' : '0')} style={{ cursor: 'pointer' }} />
                                                Show in Footer
                                            </label>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 500 }}>
                                                <input type="checkbox" checked={data[contactField] === '1'} onChange={e => setData(contactField, e.target.checked ? '1' : '0')} style={{ cursor: 'pointer' }} />
                                                Show in Contact Page
                                            </label>
                                        </div>
                                    </div>
                                );
                            })}

                            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: ACCENT, marginTop: '2rem', marginBottom: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>Visibility Controls</h3>
                            <ToggleSwitch field="show_footer_social" label="Show Social Links in Footer" hint="Display configured social media links in the website global footer." />
                            <ToggleSwitch field="show_contact_social" label="Show Social Links in Contact Page" hint="Display social media links in the contact info card on the Contact page." />
                        </div>
                    )}

                    {/* ── EMAIL / SMTP ── */}
                    {activeTab === 'email' && (
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Mail size={16} /> SMTP Email Configuration</h3>
                            <p style={{ color: '#666', fontSize: '0.8rem', marginBottom: '1.5rem' }}>Configure outgoing email delivery for contact form replies and system notifications.</p>

                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem', marginBottom: '0' }}>
                                <FL label="SMTP Host" error={errors.smtp_host}>
                                    <input {...inp} type="text" value={data.smtp_host} onChange={e => setData('smtp_host', e.target.value)} placeholder="smtp.gmail.com" />
                                </FL>
                                <FL label="SMTP Port" error={errors.smtp_port}>
                                    <input {...inp} type="number" value={data.smtp_port} onChange={e => setData('smtp_port', e.target.value)} placeholder="587" />
                                </FL>
                                <FL label="Encryption" error={errors.smtp_encryption}>
                                    <select {...inp} value={data.smtp_encryption} onChange={e => setData('smtp_encryption', e.target.value)}>
                                        <option value="tls">TLS (Recommended)</option>
                                        <option value="ssl">SSL</option>
                                        <option value="none">None</option>
                                    </select>
                                </FL>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <FL label="SMTP Username / Email" error={errors.smtp_username}>
                                    <input {...inp} type="email" value={data.smtp_username} onChange={e => setData('smtp_username', e.target.value)} placeholder="you@gmail.com" />
                                </FL>
                                <FL label="SMTP Password" hint="Leave blank to keep existing password." error={errors.smtp_password}>
                                    <div style={{ position: 'relative' }}>
                                        <input {...inp} type={showSmtpPass ? 'text' : 'password'} value={data.smtp_password} onChange={e => setData('smtp_password', e.target.value)} placeholder="App password or SMTP key" style={{ ...inp.style, paddingRight: '2.5rem', width: '100%', boxSizing: 'border-box' }} />
                                        <button type="button" onClick={() => setShowSmtpPass(!showSmtpPass)}
                                            style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex' }}>
                                            {showSmtpPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                        </button>
                                    </div>
                                </FL>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <FL label="From Name" error={errors.smtp_from_name}>
                                    <input {...inp} type="text" value={data.smtp_from_name} onChange={e => setData('smtp_from_name', e.target.value)} placeholder={data.site_name || 'Your Brand Name'} />
                                </FL>
                                <FL label="From Email Address" error={errors.smtp_from_email}>
                                    <input {...inp} type="email" value={data.smtp_from_email} onChange={e => setData('smtp_from_email', e.target.value)} placeholder="noreply@yourdomain.com" />
                                </FL>
                            </div>

                            {/* SMTP Test */}
                            <div style={{ background: '#111110', border: '1px solid #2a2a28', borderRadius: '8px', padding: '1.25rem', marginTop: '0.5rem' }}>
                                <h4 style={{ fontSize: '0.82rem', color: '#ddd', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Send size={13} color={ACCENT} /> Test SMTP Connection</h4>
                                <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '0.85rem' }}>Save settings first, then send a test email to verify your configuration works correctly.</p>
                                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                                    <div style={{ flex: 1 }}>
                                        <input {...inp} type="email" value={testEmail} onChange={e => setTestEmail(e.target.value)} placeholder="recipient@example.com" />
                                    </div>
                                    <button type="button" onClick={handleSmtpTest} disabled={smtpTesting || !testEmail}
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: smtpTesting ? '#333' : 'var(--btn-primary-bg, var(--accent-gold))', color: smtpTesting ? '#888' : 'var(--btn-primary-text, #ffffff)', border: 'none', borderRadius: '6px', cursor: smtpTesting ? 'wait' : 'pointer', fontWeight: 700, fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                                        {smtpTesting ? <><Loader size={13} /> Sending…</> : <><Send size={13} /> Send Test</>}
                                    </button>
                                </div>
                                {errors.smtp_test && (
                                    <div style={{ marginTop: '0.75rem', padding: '0.6rem 0.85rem', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: '6px', color: '#f87171', fontSize: '0.78rem' }}>
                                        <AlertTriangle size={12} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                                        {errors.smtp_test}
                                    </div>
                                )}
                            </div>

                            {/* Quick guides */}
                            <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', borderRadius: '8px' }}>
                                <h5 style={{ fontSize: '0.75rem', color: ACCENT, fontWeight: 700, marginBottom: '0.5rem' }}>Common Configurations</h5>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', fontSize: '0.68rem', color: '#888' }}>
                                    <div><strong style={{ color: '#aaa' }}>Gmail</strong><br />Host: smtp.gmail.com<br />Port: 587 / TLS<br />(Use App Password)</div>
                                    <div><strong style={{ color: '#aaa' }}>Outlook / 365</strong><br />Host: smtp.office365.com<br />Port: 587 / TLS</div>
                                    <div><strong style={{ color: '#aaa' }}>Mailgun / SES</strong><br />Use API credentials<br />Port: 587 / TLS</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── READING ── */}
                    {activeTab === 'reading' && (
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BookOpen size={16} /> Reading & System</h3>
                            <FL label="Items Per Page" hint="Number of events/posts shown per page on the public listing." error={errors.items_per_page}>
                                <input {...inp} type="number" min="1" max="100" value={data.items_per_page} onChange={e => setData('items_per_page', e.target.value)} style={{ ...inp.style, maxWidth: '120px' }} />
                            </FL>
                            <hr style={{ borderColor: '#2a2a28', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: '#ddd', marginBottom: '1rem', fontWeight: 700 }}>Site Status</h4>
                            <ToggleSwitch field="maintenance_mode" label="Maintenance Mode"
                                hint="When enabled, public visitors see a maintenance page. Admin access is unaffected." />
                            <ToggleSwitch field="registration_open" label="Open Student Self-Registration"
                                hint="Allow new students to self-register at /register (otherwise Admins create accounts in LMS)." />
                            <ToggleSwitch field="allow_student_self_enroll" label="Allow Student Self-Enrollment in Courses"
                                hint="When OFF (recommended), students only see courses, materials, and assignments explicitly assigned by an Admin." />
                        </div>
                    )}

                    {/* ── SECURITY ── */}
                    {activeTab === 'security' && (
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: ACCENT, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Shield size={16} /> Security Settings</h3>

                            {/* Security check list */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
                                {[
                                    { label: 'Separated Admin & Student Auth', ok: true, note: 'Admins sign in via /admin/login; Students sign in via /login.' },
                                    { label: 'Strict LMS Course Isolation', ok: data.allow_student_self_enroll !== '1', note: 'Students only access materials for assigned courses when self-enroll is disabled.' },
                                    { label: 'HTTPS recommended', ok: window?.location?.protocol === 'https:', note: 'Serve over HTTPS to protect credentials in transit.' },
                                    { label: 'Session-based auth', ok: true, note: 'Laravel session guards with role checks are active.' },
                                ].map((item, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.6rem 0.85rem', background: item.ok ? 'rgba(74,222,128,0.04)' : 'rgba(250,204,21,0.04)', border: `1px solid ${item.ok ? 'rgba(74,222,128,0.15)' : 'rgba(250,204,21,0.15)'}`, borderRadius: '7px' }}>
                                        {item.ok ? <CheckCircle2 size={14} color="#4ade80" /> : <AlertTriangle size={14} color="#facc15" />}
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '0.8rem', color: '#ddd', fontWeight: 600 }}>{item.label}</div>
                                            <div style={{ fontSize: '0.68rem', color: '#666' }}>{item.note}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <hr style={{ borderColor: '#2a2a28', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: ACCENT, marginBottom: '1rem', fontWeight: 700 }}>Brute-Force &amp; Bot Defense Policy</h4>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1rem' }}>
                                <FL label="Max Failed Login Attempts" hint="Number of failed attempts before locking the IP/account." error={errors.max_login_attempts}>
                                    <input {...inp} type="number" min="1" max="20" value={data.max_login_attempts} onChange={e => setData('max_login_attempts', e.target.value)} />
                                </FL>
                                <FL label="Lockout Duration (Minutes)" hint="How long an account/IP stays locked after max failed attempts." error={errors.lockout_duration_minutes}>
                                    <input {...inp} type="number" min="1" max="1440" value={data.lockout_duration_minutes} onChange={e => setData('lockout_duration_minutes', e.target.value)} />
                                </FL>
                            </div>

                            <ToggleSwitch field="enable_honeypot_bot_trap" label="Enable Honeypot Bot Trap"
                                hint="Injects an invisible form field on login to trick automated brute-force bots." />

                            <hr style={{ borderColor: 'var(--border-color, #e6e4df)', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: ACCENT, marginBottom: '0.75rem', fontWeight: 700 }}>Student Mobile Number &amp; OTP Login</h4>
                            <ToggleSwitch
                                field="enable_mobile_otp_login"
                                label="Enable Login with Mobile Number & OTP"
                                hint="When enabled, students can sign in at /login using their registered mobile number + a 6-digit single-use OTP (admin login stays password-only)."
                            />

                            {data.enable_mobile_otp_login === '1' && (
                                <div style={{ padding: '1rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <FL label="OTP Delivery Channel" hint="Use Email (uses configured SMTP) cleanly out-of-the-box, or integrate an HTTPS SMS/WhatsApp webhook." error={errors.otp_delivery_channel}>
                                            <select {...inp} value={data.otp_delivery_channel} onChange={e => setData('otp_delivery_channel', e.target.value)}>
                                                <option value="email">Registered Student Email (Built-In SMTP)</option>
                                                <option value="sms_webhook">SMS / WhatsApp HTTPS Webhook</option>
                                                <option value="email_and_webhook">Both Email &amp; SMS/WhatsApp Webhook</option>
                                            </select>
                                        </FL>
                                        <FL label="OTP Validity (Minutes)" hint="Single-use code expiration window (3–30 minutes)." error={errors.otp_expiry_minutes}>
                                            <input {...inp} type="number" min="3" max="30" value={data.otp_expiry_minutes} onChange={e => setData('otp_expiry_minutes', e.target.value)} />
                                        </FL>
                                    </div>

                                    {data.otp_delivery_channel !== 'email' && (
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                            <FL label="HTTPS SMS / WhatsApp Webhook URL" hint="Must use https:// on a public endpoint (localhost/private IPs are blocked)." error={errors.otp_webhook_url}>
                                                <input {...inp} type="url" value={data.otp_webhook_url} onChange={e => setData('otp_webhook_url', e.target.value)} placeholder="https://sms-gateway.example.com/send-otp" />
                                            </FL>
                                            <FL label="Webhook Bearer Secret (Optional)" hint={settingsData.otp_webhook_secret_configured === '1' ? 'Configured (leave blank to keep existing secret).' : 'Sent in Authorization: Bearer header.'} error={errors.otp_webhook_secret}>
                                                <input {...inp} type="password" value={data.otp_webhook_secret} onChange={e => setData('otp_webhook_secret', e.target.value)} placeholder="Leave blank to keep existing" />
                                            </FL>
                                        </div>
                                    )}
                                </div>
                            )}

                            <hr style={{ borderColor: 'var(--border-color, #e6e4df)', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: ACCENT, marginBottom: '1rem', fontWeight: 700 }}>Custom Admin URL Path & Secret Key Protection</h4>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1rem' }}>
                                <FL label="Custom Admin Path Slug" hint="Obscures default /admin route (e.g. portal_admin or secret_panel)." error={errors.custom_admin_slug}>
                                    <input {...inp} type="text" value={data.custom_admin_slug} onChange={e => setData('custom_admin_slug', e.target.value)} placeholder="admin" />
                                </FL>
                                <FL label="Secret URL Access Key" hint="If set, requires ?secret=KEY URL parameter on login (e.g. ?secret=mysecret123)." error={errors.admin_login_key}>
                                    <input {...inp} type="text" value={data.admin_login_key} onChange={e => setData('admin_login_key', e.target.value)} placeholder="mysecret123" />
                                </FL>
                            </div>

                            <hr style={{ borderColor: '#2a2a28', margin: '1.5rem 0' }} />
                            <h4 style={{ fontSize: '0.85rem', color: '#ddd', marginBottom: '1rem', fontWeight: 700 }}>Analytics &amp; Tracking</h4>

                            <FL label="Google Analytics Measurement ID" hint="e.g. G-XXXXXXXXXX — script is injected automatically." error={errors.google_analytics_id}>
                                <input {...inp} type="text" value={data.google_analytics_id} onChange={e => setData('google_analytics_id', e.target.value)} placeholder="G-XXXXXXXXXX" />
                            </FL>
                            <FL label="Google Search Console Meta Verification" hint="Paste just the content= value from the GSC verification meta tag." error={errors.google_search_console}>
                                <input {...inp} type="text" value={data.google_search_console} onChange={e => setData('google_search_console', e.target.value)} placeholder="abc123xyz..." />
                            </FL>

                            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(248,113,113,0.04)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: '8px' }}>
                                <h5 style={{ fontSize: '0.75rem', color: '#f87171', fontWeight: 700, marginBottom: '0.4rem' }}>Change Admin Password</h5>
                                <p style={{ fontSize: '0.73rem', color: '#888', marginBottom: '0.75rem' }}>To update your admin password, use the <a href="/admin/profile" style={{ color: ACCENT }}>Profile page</a>.</p>
                            </div>
                        </div>
                    )}

                    {/* Save button */}
                    <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color, #e6e4df)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button type="submit" disabled={processing} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1.5rem', background: processing ? '#666' : 'var(--btn-primary-bg, #ff0000)', color: 'var(--btn-primary-text, #ffffff)', border: 'none', borderRadius: '7px', fontWeight: 700, fontSize: '0.85rem', cursor: processing ? 'wait' : 'pointer' }}>
                            {processing ? <><RefreshCw size={14} /> Saving…</> : 'Save Settings'}
                        </button>
                        {activeTab !== 'email' && (
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #555)' }}>Changes apply immediately after saving.</p>
                        )}
                    </div>
                </div>
            </form>

            {/* Media Picker Modal */}
            <MediaPickerModal
                isOpen={mediaPickerTarget.open}
                onClose={() => setMediaPickerTarget({ open: false, field: null, currentUrl: '' })}
                currentUrl={mediaPickerTarget.currentUrl}
                onSelectImage={(url) => {
                    if (mediaPickerTarget.field) {
                        const f = mediaPickerTarget.field;
                        setData(prev => ({
                            ...prev,
                            [f + '_url']: url,
                            [f]: url,
                        }));
                    }
                    setMediaPickerTarget({ open: false, field: null, currentUrl: '' });
                }}
            />
        </AdminLayout>
    );
}
