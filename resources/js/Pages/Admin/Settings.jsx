import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import MediaPickerModal from '@/Components/MediaPickerModal';
import {
    Globe, Search, Share2, Mail, BookOpen, Shield,
    CheckCircle2, AlertTriangle, Eye, EyeOff,
    Send, RefreshCw, Loader, Sun, Image as ImageIcon, Trash2,
    CreditCard, Scale, ExternalLink, Edit3, Lock, LayoutDashboard
} from 'lucide-react';

const ACCENT = 'var(--accent-gold, #ff0000)';
const ACCENT_TEXT = 'var(--btn-primary-text, #ffffff)';

const THEME_PRESETS = [
    { name: 'Crimson Red & Black (Default)', theme: 'light', primary: '#ff0000', bg: '#ffffff', text: '#000000', heading: '#000000', btnBg: '#ff0000', btnText: '#ffffff' },
    { name: 'Emerald Engineering', theme: 'light', primary: '#0f766e', bg: '#f8fafc', text: '#0f172a', heading: '#0f172a', btnBg: '#0f766e', btnText: '#ffffff' },
    { name: 'Obsidian Night (Dark)', theme: 'dark', primary: '#ff0000', bg: '#0b1120', text: '#f8fafc', heading: '#f8fafc', btnBg: '#ff0000', btnText: '#ffffff' },
    { name: 'Amber Terminal', theme: 'light', primary: '#b45309', bg: '#fafaf9', text: '#1c1917', heading: '#1c1917', btnBg: '#b45309', btnText: '#ffffff' },
    { name: 'Royal Violet', theme: 'light', primary: '#6d28d9', bg: '#faf8ff', text: '#1e1b4b', heading: '#1e1b4b', btnBg: '#6d28d9', btnText: '#ffffff' },
];

const TABS = [
    { key: 'general', label: 'General & Brand', desc: 'Site identity, contacts & logos', icon: Globe },
    { key: 'theme', label: 'Appearance & Theme', desc: 'Palette, buttons & H1-H6 scale', icon: Sun },
    { key: 'payments', label: 'Payment Gateways', desc: 'Razorpay & offline verification', icon: CreditCard },
    { key: 'email', label: 'Email / SMTP', desc: 'Outgoing mail & test delivery', icon: Mail },
    { key: 'seo', label: 'SEO & Tracking', desc: 'Meta defaults & analytics', icon: Search },
    { key: 'social', label: 'Social Channels', desc: 'Profiles & footer visibility', icon: Share2 },
    { key: 'reading', label: 'LMS & Reading', desc: 'Pagination, maintenance & enroll', icon: BookOpen },
    { key: 'dashboard', label: 'Dashboard Layout', desc: 'Widgets, trackers & live refresh', icon: LayoutDashboard },
    { key: 'legal', label: 'Legal Pages', desc: 'Terms, privacy, refund & cookies', icon: Scale },
    { key: 'security', label: 'Security & OTP', desc: 'Lockouts, OTP, admin slug & key', icon: Shield },
];

const TAB_ERROR_FIELDS = {
    general: ['site_name', 'site_tagline', 'contact_email', 'contact_phone', 'address', 'working_hours', 'footer_text', 'footer_description', 'header_logo', 'footer_logo', 'site_favicon'],
    theme: ['site_theme', 'primary_color', 'global_text_color', 'global_heading_color', 'global_button_bg', 'global_button_text', 'global_bg_color', 'h1_size', 'h2_size', 'h3_size', 'h4_size', 'h5_size', 'h6_size'],
    payments: ['payment_currency', 'razorpay_enabled', 'razorpay_mode', 'razorpay_key_id', 'razorpay_key_secret', 'razorpay_webhook_secret', 'offline_payment_enabled', 'offline_payment_title', 'offline_payment_instructions', 'offline_require_proof', 'allow_installment_payments', 'installment_default_interval', 'installment_unlock_policy', 'installment_certificate_policy', 'installment_suspend_overdue_access', 'installment_grace_days', 'invoice_number_prefix', 'invoice_tax_id', 'invoice_footer_note', 'auto_reminders_enabled', 'reminder_days_before', 'reminder_send_due_today', 'auto_overdue_reminders_enabled', 'reminder_days_after', 'reminder_max_count', 'reminder_frequency_hours', 'reminder_timezone', 'reminder_attach_invoice_link', 'admin_notifications_enabled', 'admin_notify_installment_enrolled', 'admin_notify_payment_paid', 'admin_notify_payment_failed', 'admin_notify_offline_submitted', 'admin_notify_installment_overdue', 'admin_notify_reminder_failed', 'admin_notify_payment_refunded'],
    email: ['smtp_host', 'smtp_port', 'smtp_username', 'smtp_password', 'smtp_encryption', 'smtp_from_email', 'smtp_from_name'],
    seo: ['default_meta_title', 'default_meta_description', 'default_meta_keywords', 'google_analytics_id', 'google_search_console'],
    social: ['facebook_link', 'instagram_link', 'linkedin_link', 'youtube_link', 'twitter_link'],
    reading: ['items_per_page', 'maintenance_mode', 'registration_open', 'allow_student_self_enroll'],
    dashboard: ['dashboard_show_kpis', 'dashboard_show_action_queue', 'dashboard_show_charts', 'dashboard_show_security_tracker', 'dashboard_show_live_trackers', 'dashboard_show_courses_events', 'dashboard_show_activity_feeds', 'dashboard_auto_refresh_seconds', 'dashboard_default_range'],
    legal: ['enable_terms_page', 'enable_privacy_page', 'enable_refund_page', 'enable_cookie_page'],
    security: ['max_login_attempts', 'lockout_duration_minutes', 'enable_honeypot_bot_trap', 'custom_admin_slug', 'admin_login_key', 'enable_mobile_otp_login', 'enable_email_otp_login', 'require_email_verification', 'otp_delivery_channel', 'otp_expiry_minutes', 'otp_webhook_url', 'otp_webhook_secret'],
};

const FL = ({ label, hint, children, error }) => (
    <div style={{ marginBottom: '1.15rem' }}>
        <label style={{ display: 'block', fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '0.38rem' }}>{label}</label>
        {children}
        {hint && <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.28rem', lineHeight: 1.45 }}>{hint}</p>}
        {error && <p style={{ fontSize: '0.73rem', color: '#dc2626', fontWeight: 600, marginTop: '0.28rem' }}>{error}</p>}
    </div>
);

const inp = { className: 'form-control', style: { fontSize: '0.85rem', padding: '0.52rem 0.78rem', width: '100%', boxSizing: 'border-box' } };

const dividerStyle = { border: 'none', borderTop: '1px solid var(--border-color, #e2e8f0)', margin: '1.5rem 0' };

export default function Settings({ settingsData, legalPagesSummary = [], storageLinked = true }) {
    const [activeTab, setActiveTab] = useState('general');
    const [showSmtpPass, setShowSmtpPass] = useState(false);
    const [showAdminKey, setShowAdminKey] = useState(false);
    const [smtpTesting, setSmtpTesting] = useState(false);
    const [testEmail, setTestEmail] = useState('');
    const [mediaPickerTarget, setMediaPickerTarget] = useState({ open: false, field: null, currentUrl: '' });

    const { data, setData, post, processing, errors, isDirty, recentlySuccessful } = useForm({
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
        clear_smtp_password: '0',
        smtp_encryption: settingsData.smtp_encryption || 'tls',
        smtp_from_email: settingsData.smtp_from_email || '',
        smtp_from_name: settingsData.smtp_from_name || '',
        // Reading / System & Security Controls
        items_per_page: settingsData.items_per_page || '9',
        maintenance_mode: settingsData.maintenance_mode === '1' ? '1' : '0',
        registration_open: settingsData.registration_open === '1' ? '1' : '0',
        allow_student_self_enroll: settingsData.allow_student_self_enroll === '1' ? '1' : '0',
        // Dashboard Visibility & Live Refresh
        dashboard_show_kpis: settingsData.dashboard_show_kpis === '0' ? '0' : '1',
        dashboard_show_action_queue: settingsData.dashboard_show_action_queue === '0' ? '0' : '1',
        dashboard_show_charts: settingsData.dashboard_show_charts === '0' ? '0' : '1',
        dashboard_show_security_tracker: settingsData.dashboard_show_security_tracker === '0' ? '0' : '1',
        dashboard_show_live_trackers: settingsData.dashboard_show_live_trackers === '0' ? '0' : '1',
        dashboard_show_courses_events: settingsData.dashboard_show_courses_events === '0' ? '0' : '1',
        dashboard_show_activity_feeds: settingsData.dashboard_show_activity_feeds === '0' ? '0' : '1',
        dashboard_auto_refresh_seconds: settingsData.dashboard_auto_refresh_seconds || '0',
        dashboard_default_range: settingsData.dashboard_default_range || '30d',
        max_login_attempts: settingsData.max_login_attempts || '5',
        lockout_duration_minutes: settingsData.lockout_duration_minutes || '15',
        enable_honeypot_bot_trap: settingsData.enable_honeypot_bot_trap === '0' ? '0' : '1',
        custom_admin_slug: settingsData.custom_admin_slug || '',
        admin_login_key: '',
        clear_admin_login_key: '0',
        enable_mobile_otp_login: settingsData.enable_mobile_otp_login === '1' ? '1' : '0',
        enable_email_otp_login: settingsData.enable_email_otp_login === '1' ? '1' : '0',
        require_email_verification: settingsData.require_email_verification === '1' ? '1' : '0',
        enable_terms_page: settingsData.enable_terms_page === '0' ? '0' : '1',
        enable_privacy_page: settingsData.enable_privacy_page === '0' ? '0' : '1',
        enable_refund_page: settingsData.enable_refund_page === '0' ? '0' : '1',
        enable_cookie_page: settingsData.enable_cookie_page === '0' ? '0' : '1',
        otp_delivery_channel: settingsData.otp_delivery_channel || 'email',
        otp_expiry_minutes: settingsData.otp_expiry_minutes || '10',
        otp_webhook_url: settingsData.otp_webhook_url || '',
        otp_webhook_secret: '',
        clear_otp_webhook_secret: '0',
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
        clear_razorpay_key_secret: '0',
        razorpay_webhook_secret: '',
        clear_razorpay_webhook_secret: '0',
        offline_payment_enabled: settingsData.offline_payment_enabled === '0' ? '0' : '1',
        offline_payment_title: settingsData.offline_payment_title || 'Offline Bank Transfer / UPI Verification',
        offline_payment_instructions: settingsData.offline_payment_instructions || 'Transfer course fee via IMPS / NEFT / UPI and submit your Transaction Reference ID & receipt screenshot below. Admissions verifies within 2–12 hours.',
        offline_require_proof: settingsData.offline_require_proof === '1' ? '1' : '0',
        // Flexible Installment Plan Policy
        allow_installment_payments: settingsData.allow_installment_payments === '0' ? '0' : '1',
        installment_default_interval: settingsData.installment_default_interval || 'auto_duration',
        installment_unlock_policy: settingsData.installment_unlock_policy || 'on_first_payment',
        installment_certificate_policy: settingsData.installment_certificate_policy || 'require_full_payment',
        installment_suspend_overdue_access: settingsData.installment_suspend_overdue_access === '1' ? '1' : '0',
        installment_grace_days: settingsData.installment_grace_days ?? '7',
        // Invoicing, Automated Reminders & Admin Alerts
        invoice_number_prefix: settingsData.invoice_number_prefix || 'INV',
        invoice_tax_id: settingsData.invoice_tax_id || '',
        invoice_footer_note: settingsData.invoice_footer_note || '',
        auto_reminders_enabled: settingsData.auto_reminders_enabled === '0' ? '0' : '1',
        reminder_days_before: settingsData.reminder_days_before || '7,3,1',
        reminder_send_due_today: settingsData.reminder_send_due_today === '0' ? '0' : '1',
        auto_overdue_reminders_enabled: settingsData.auto_overdue_reminders_enabled === '0' ? '0' : '1',
        reminder_days_after: settingsData.reminder_days_after || '1,3,7',
        reminder_max_count: settingsData.reminder_max_count ?? '6',
        reminder_frequency_hours: settingsData.reminder_frequency_hours ?? '24',
        reminder_timezone: settingsData.reminder_timezone || 'UTC',
        reminder_attach_invoice_link: settingsData.reminder_attach_invoice_link === '0' ? '0' : '1',
        admin_notifications_enabled: settingsData.admin_notifications_enabled === '0' ? '0' : '1',
        admin_notify_installment_enrolled: settingsData.admin_notify_installment_enrolled === '0' ? '0' : '1',
        admin_notify_payment_paid: settingsData.admin_notify_payment_paid === '0' ? '0' : '1',
        admin_notify_payment_failed: settingsData.admin_notify_payment_failed === '0' ? '0' : '1',
        admin_notify_offline_submitted: settingsData.admin_notify_offline_submitted === '0' ? '0' : '1',
        admin_notify_installment_overdue: settingsData.admin_notify_installment_overdue === '0' ? '0' : '1',
        admin_notify_reminder_failed: settingsData.admin_notify_reminder_failed === '0' ? '0' : '1',
        admin_notify_payment_refunded: settingsData.admin_notify_payment_refunded === '0' ? '0' : '1',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/settings', { preserveScroll: true });
    };

    const handleSmtpTest = () => {
        if (!testEmail) return;
        setSmtpTesting(true);
        router.post('/admin/settings/test-smtp', { test_email: testEmail }, {
            preserveScroll: true,
            onFinish: () => setSmtpTesting(false),
        });
    };

    const countTabErrors = (tabKey) => {
        const fields = TAB_ERROR_FIELDS[tabKey] || [];
        return fields.filter((f) => Boolean(errors[f])).length;
    };

    const ToggleSwitch = ({ field, label, hint }) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '0.85rem 1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', marginBottom: '0.9rem' }}>
            <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>{label}</div>
                {hint && <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.45 }}>{hint}</div>}
            </div>
            <button type="button" onClick={() => setData(field, data[field] === '1' ? '0' : '1')}
                style={{ width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer', position: 'relative', background: data[field] === '1' ? ACCENT : '#94a3b8', transition: 'background 0.2s', flexShrink: 0 }}>
                <span style={{ position: 'absolute', top: '3px', left: data[field] === '1' ? '22px' : '3px', width: '18px', height: '18px', background: '#fff', borderRadius: '50%', transition: 'left 0.2s', display: 'block' }} />
            </button>
        </div>
    );

    const SecretClearControl = ({ configured, clearField, label }) => {
        if (configured !== '1') return null;
        return (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.35rem', fontSize: '0.73rem', color: data[clearField] === '1' ? '#dc2626' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600 }}>
                <input
                    type="checkbox"
                    checked={data[clearField] === '1'}
                    onChange={(e) => setData(clearField, e.target.checked ? '1' : '0')}
                />
                <Lock size={11} /> Clear stored {label} on save
            </label>
        );
    };

    return (
        <AdminLayout>
            <Head title="Settings" />

            <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.15rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <AdminBackButton href="/admin" label="Back to Dashboard" isDirty={isDirty} />
                    <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>
                        Platform Settings &amp; Configuration
                    </h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                        Centralized branding, appearance, payment gateways, SMTP, legal visibility, and admin security.
                    </div>
                </div>

                {/* Live Save State Pill */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    {isDirty ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.78rem', borderRadius: '999px', background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', fontSize: '0.75rem', fontWeight: 700 }}>
                            <AlertTriangle size={13} /> Unsaved changes
                        </span>
                    ) : recentlySuccessful ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.78rem', borderRadius: '999px', background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', fontSize: '0.75rem', fontWeight: 700 }}>
                            <CheckCircle2 size={13} /> Settings saved
                        </span>
                    ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.78rem', borderRadius: '999px', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', fontSize: '0.75rem', fontWeight: 600 }}>
                            Synced with database
                        </span>
                    )}
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {!storageLinked && (
                    <div role="alert" style={{ marginBottom: '1.15rem', padding: '0.9rem 1.05rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', color: '#92400e', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <AlertTriangle size={16} style={{ flexShrink: 0, color: '#d97706' }} />
                        <span>
                            <strong>Storage link missing:</strong> <code>public/storage</code> is not linked. Run <code>php artisan storage:link</code> on your server so uploaded logos and course images resolve under <code>/storage/...</code>.
                        </span>
                    </div>
                )}

                {Object.keys(errors).length > 0 && (
                    <div style={{ marginBottom: '1.15rem', padding: '0.9rem 1.05rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', color: '#dc2626', fontSize: '0.82rem' }}>
                        <strong>Unable to save settings — please fix:</strong>
                        <ul style={{ margin: '0.35rem 0 0 1.15rem', padding: 0 }}>
                            {Object.entries(errors).map(([field, msg]) => (
                                <li key={field}><code>{field}</code>: {msg}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="c2w-settings-shell">
                    {/* Vertical Categorized Sidebar Navigation */}
                    <aside className="c2w-settings-sidebar" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '0.55rem', display: 'grid', gap: '0.25rem' }}>
                        {TABS.map(({ key, label, desc, icon: Icon }) => {
                            const active = activeTab === key;
                            const errCount = countTabErrors(key);
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setActiveTab(key)}
                                    style={{
                                        width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem',
                                        padding: '0.68rem 0.8rem', border: 'none', borderRadius: '8px', cursor: 'pointer',
                                        background: active ? 'var(--accent-gold-subtle)' : 'transparent',
                                        color: active ? ACCENT : 'var(--text-primary)',
                                        borderLeft: active ? `3px solid ${ACCENT}` : '3px solid transparent',
                                    }}
                                >
                                    <span style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', minWidth: 0 }}>
                                        <Icon size={16} style={{ marginTop: '2px', flexShrink: 0, color: active ? ACCENT : 'var(--text-secondary)' }} />
                                        <span>
                                            <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, lineHeight: 1.25 }}>{label}</span>
                                            <span style={{ display: 'block', fontSize: '0.69rem', color: 'var(--text-secondary)', marginTop: '0.12rem' }}>{desc}</span>
                                        </span>
                                    </span>
                                    {errCount > 0 && (
                                        <span style={{ padding: '0.1rem 0.45rem', borderRadius: '999px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', fontSize: '0.68rem', fontWeight: 800 }}>
                                            {errCount}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </aside>

                    {/* Main Settings Panel */}
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: 'clamp(1.25rem, 2.5vw, 2rem)', boxShadow: '0 4px 16px rgba(15,23,42,0.03)' }}>

                        {/* ── GENERAL ── */}
                        {activeTab === 'general' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Globe size={17} /> Branding &amp; Contact</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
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
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                                    <FL label="Footer About / Description" hint="Brief introduction shown in footer column 1.">
                                        <textarea className="form-control" style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem', minHeight: '75px', width: '100%' }} value={data.footer_description} onChange={e => setData('footer_description', e.target.value)} placeholder="Hands-on engineering cohorts and career placement..." />
                                    </FL>
                                    <FL label="Footer Copyright Text" hint="Supports {year} and {site_name} dynamic tokens.">
                                        <textarea className="form-control" style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem', minHeight: '75px', width: '100%' }} value={data.footer_text} onChange={e => setData('footer_text', e.target.value)} placeholder="© {year} {site_name}. All rights reserved." />
                                    </FL>
                                </div>
                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '1rem', fontWeight: 800 }}>Logo &amp; Branding Assets</h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.25rem' }}>
                                    {[
                                        ['header_logo', 'Header Navigation Logo', settingsData.header_logo],
                                        ['footer_logo', 'Footer Branding Logo', settingsData.footer_logo],
                                        ['site_favicon', 'Site Favicon (Tab Icon)', settingsData.site_favicon]
                                    ].map(([field, label, current]) => {
                                        const logoUrl = data[field + '_url'] || (typeof data[field] === 'string' ? data[field] : null) || current;
                                        const isFavicon = field === 'site_favicon';
                                        return (
                                            <FL key={field} label={label} error={errors[field]}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                                    {logoUrl && (
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.8rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                                                <img src={logoUrl} alt="Logo preview" style={{ maxHeight: '40px', maxWidth: '130px', objectFit: 'contain', background: 'var(--bg-card)', padding: '4px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
                                                                <span style={{ fontSize: '0.72rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                                                                    {isFavicon ? 'Active Favicon' : 'Active Logo'}
                                                                </span>
                                                            </div>
                                                            <button type="button" onClick={() => setData(prev => ({ ...prev, [field]: '', [field + '_url']: '' }))} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '0.7rem', fontWeight: 700, padding: '0.28rem 0.55rem', borderRadius: '5px', cursor: 'pointer' }}>
                                                                <Trash2 size={12} /> Remove
                                                            </button>
                                                        </div>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setMediaPickerTarget({ open: true, field, currentUrl: logoUrl || '' })}
                                                        className="btn btn-secondary"
                                                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8rem', padding: '0.62rem 1rem', cursor: 'pointer', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px', fontWeight: 700 }}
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
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Sun size={17} /> Site Theme &amp; Global Color Scheme</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.35rem' }}>Configure global color palette, button styling, and heading typography sizes across the entire website.</p>

                                <FL label="Default Public Site Theme" error={errors.site_theme}>
                                    <select {...inp} value={data.site_theme} onChange={e => setData('site_theme', e.target.value)}>
                                        <option value="light">Light Academy Mode (Custom Accent &amp; Surface)</option>
                                        <option value="dark">Dark Academy Mode (Obsidian Slate &amp; Bright Accent)</option>
                                    </select>
                                </FL>

                                <div style={{ marginBottom: '1.25rem' }}>
                                    <div style={{ fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '0.5rem' }}>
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
                                                    padding: '0.45rem 0.85rem', borderRadius: '8px', cursor: 'pointer',
                                                    border: data.primary_color?.toLowerCase() === p.primary ? `2px solid ${p.primary}` : '1px solid var(--border-color)',
                                                    background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.78rem', fontWeight: 700,
                                                }}
                                            >
                                                <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: p.primary, display: 'inline-block' }} />
                                                {p.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: ACCENT, marginBottom: '1rem', fontWeight: 800 }}>Global Color Palette</h4>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '1rem', marginBottom: '0.75rem' }}>
                                    <FL label="Primary Accent Color">
                                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                            <input type="color" value={data.primary_color} onChange={e => setData('primary_color', e.target.value)} style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <input {...inp} type="text" value={data.primary_color} onChange={e => setData('primary_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                        </div>
                                    </FL>
                                    <FL label="Global Text Color">
                                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                            <input type="color" value={data.global_text_color} onChange={e => setData('global_text_color', e.target.value)} style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <input {...inp} type="text" value={data.global_text_color} onChange={e => setData('global_text_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                        </div>
                                    </FL>
                                    <FL label="Global Heading Color">
                                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                            <input type="color" value={data.global_heading_color} onChange={e => setData('global_heading_color', e.target.value)} style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <input {...inp} type="text" value={data.global_heading_color} onChange={e => setData('global_heading_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                        </div>
                                    </FL>
                                    <FL label="Button Background">
                                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                            <input type="color" value={data.global_button_bg} onChange={e => setData('global_button_bg', e.target.value)} style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <input {...inp} type="text" value={data.global_button_bg} onChange={e => setData('global_button_bg', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                        </div>
                                    </FL>
                                    <FL label="Button Text Color">
                                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                            <input type="color" value={data.global_button_text} onChange={e => setData('global_button_text', e.target.value)} style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <input {...inp} type="text" value={data.global_button_text} onChange={e => setData('global_button_text', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                        </div>
                                    </FL>
                                    <FL label="Global Background">
                                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                            <input type="color" value={data.global_bg_color} onChange={e => setData('global_bg_color', e.target.value)} style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                                            <input {...inp} type="text" value={data.global_bg_color} onChange={e => setData('global_bg_color', e.target.value)} style={{ ...inp.style, fontFamily: 'monospace' }} />
                                        </div>
                                    </FL>
                                </div>

                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: ACCENT, marginBottom: '1rem', fontWeight: 800 }}>Heading Typography Sizes (H1 – H6)</h4>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                                    <FL label="H1 Size"><input {...inp} type="text" value={data.h1_size} onChange={e => setData('h1_size', e.target.value)} placeholder="2.5rem" /></FL>
                                    <FL label="H2 Size"><input {...inp} type="text" value={data.h2_size} onChange={e => setData('h2_size', e.target.value)} placeholder="2.0rem" /></FL>
                                    <FL label="H3 Size"><input {...inp} type="text" value={data.h3_size} onChange={e => setData('h3_size', e.target.value)} placeholder="1.5rem" /></FL>
                                    <FL label="H4 Size"><input {...inp} type="text" value={data.h4_size} onChange={e => setData('h4_size', e.target.value)} placeholder="1.25rem" /></FL>
                                    <FL label="H5 Size"><input {...inp} type="text" value={data.h5_size} onChange={e => setData('h5_size', e.target.value)} placeholder="1.1rem" /></FL>
                                    <FL label="H6 Size"><input {...inp} type="text" value={data.h6_size} onChange={e => setData('h6_size', e.target.value)} placeholder="1.0rem" /></FL>
                                </div>
                            </div>
                        )}

                        {/* ── PAYMENT GATEWAYS ── */}
                        {activeTab === 'payments' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <CreditCard size={17} /> Course Payment Gateways (Razorpay Online &amp; Offline Manual)
                                </h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.35rem' }}>
                                    Enable Razorpay instant checkout and/or Offline Bank/UPI verification. Changes apply immediately to public course pages &amp; student checkout.
                                </p>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                    <FL label="Default Checkout Currency" error={errors.payment_currency}>
                                        <select {...inp} value={data.payment_currency} onChange={e => setData('payment_currency', e.target.value)}>
                                            <option value="INR">INR (₹ Indian Rupee)</option>
                                            <option value="LKR">LKR (Sri Lankan Rupee)</option>
                                            <option value="USD">USD ($ US Dollar)</option>
                                            <option value="EUR">EUR (€ Euro)</option>
                                            <option value="GBP">GBP (£ British Pound)</option>
                                            <option value="AUD">AUD (A$ Australian Dollar)</option>
                                            <option value="CAD">CAD (C$ Canadian Dollar)</option>
                                            <option value="SGD">SGD (S$ Singapore Dollar)</option>
                                            <option value="AED">AED (United Arab Emirates Dirham)</option>
                                            <option value="MYR">MYR (Malaysian Ringgit)</option>
                                            <option value="ZAR">ZAR (South African Rand)</option>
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
                                <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.35rem', background: 'var(--bg-secondary)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                            1. Razorpay Online Payment Gateway
                                        </div>
                                        {(() => {
                                            const hasKeys = Boolean((data.razorpay_key_id || '').trim()) && ((Boolean((data.razorpay_key_secret || '').trim()) || settingsData.razorpay_key_secret_configured === '1') && data.clear_razorpay_key_secret !== '1');
                                            const ready = data.razorpay_enabled === '1' && hasKeys;
                                            return (
                                                <span style={{
                                                    fontSize: '0.72rem', fontWeight: 700, padding: '0.22rem 0.65rem', borderRadius: '999px',
                                                    background: ready ? '#ecfdf5' : (data.razorpay_enabled === '1' ? '#fffbeb' : 'rgba(100,116,139,0.14)'),
                                                    color: ready ? '#059669' : (data.razorpay_enabled === '1' ? '#b45309' : 'var(--text-secondary)'),
                                                }}>
                                                    {ready ? 'Ready for Checkout' : (data.razorpay_enabled === '1' ? 'Key ID & Secret Required' : 'Disabled')}
                                                </span>
                                            );
                                        })()}
                                    </div>
                                    <ToggleSwitch
                                        field="razorpay_enabled"
                                        label="Enable Razorpay Online Checkout"
                                        hint="Displays 'Pay Online with Razorpay' on paid Course pages & Student Checkout (requires both Key ID and Key Secret below)."
                                    />
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                                        <FL label="Razorpay Key ID" error={errors.razorpay_key_id} hint="Public API key ID from Razorpay Dashboard -> API Keys.">
                                            <input {...inp} type="text" value={data.razorpay_key_id} onChange={e => setData('razorpay_key_id', e.target.value)} placeholder="rzp_test_XXXXXXXXXXXXXX" />
                                        </FL>
                                        <FL
                                            label="Razorpay Key Secret"
                                            error={errors.razorpay_key_secret}
                                            hint={settingsData.razorpay_key_secret_configured === '1'
                                                ? 'Secret configured on server (masked). Leave blank to preserve existing secret.'
                                                : 'Required for server-side Order creation and HMAC-SHA256 verification.'}
                                        >
                                            <input
                                                {...inp}
                                                type="password"
                                                value={data.razorpay_key_secret}
                                                onChange={e => setData('razorpay_key_secret', e.target.value)}
                                                placeholder={settingsData.razorpay_key_secret_configured === '1' ? '•••••••• (Configured)' : 'Enter Razorpay Key Secret'}
                                            />
                                            <SecretClearControl configured={settingsData.razorpay_key_secret_configured} clearField="clear_razorpay_key_secret" label="Razorpay Key Secret" />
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
                                        <SecretClearControl configured={settingsData.razorpay_webhook_secret_configured} clearField="clear_razorpay_webhook_secret" label="Razorpay Webhook Secret" />
                                    </FL>
                                </div>

                                {/* Offline / Manual Verification Gateway */}
                                <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', background: 'var(--bg-secondary)' }}>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                                        2. Offline Payment Gateway (Manual Verification)
                                    </div>
                                    <ToggleSwitch
                                        field="offline_payment_enabled"
                                        label="Enable Offline / Bank Transfer Verification"
                                        hint="Lets students submit Bank / UPI / Cash transaction reference IDs & receipt proofs."
                                    />
                                    <FL label="Gateway Display Label" error={errors.offline_payment_title}>
                                        <input {...inp} type="text" value={data.offline_payment_title} onChange={e => setData('offline_payment_title', e.target.value)} placeholder="Offline Bank Transfer / UPI Verification" />
                                    </FL>
                                    <FL label="Bank / UPI Instructions Shown on Checkout" error={errors.offline_payment_instructions}>
                                        <textarea
                                            className="form-control"
                                            style={{ fontSize: '0.85rem', padding: '0.55rem 0.75rem', minHeight: '85px', width: '100%' }}
                                            value={data.offline_payment_instructions}
                                            onChange={e => setData('offline_payment_instructions', e.target.value)}
                                            placeholder="Bank Name, Account Number, IFSC / SWIFT, UPI ID..."
                                        />
                                    </FL>
                                    <ToggleSwitch
                                        field="offline_require_proof"
                                        label="Require Receipt / Screenshot Upload"
                                        hint="When ON, students must attach a JPG, PNG, WEBP, or PDF payment proof before submitting."
                                    />
                                </div>

                                {/* Course-Specific Installment Payments Policy */}
                                <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.25rem', background: 'var(--bg-secondary)', marginTop: '1.25rem' }}>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                                        3. Flexible Course Installment Plans Policy
                                    </div>
                                    <ToggleSwitch
                                        field="allow_installment_payments"
                                        label="Allow Installment Payments on Paid Courses"
                                        hint="Master switch enabling installment options at checkout for courses that turn on course-specific installments."
                                    />
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
                                        <FL label="Default Installment Spacing" hint="Used when auto-suggesting schedules from course duration." error={errors.installment_default_interval}>
                                            <select {...inp} value={data.installment_default_interval} onChange={e => setData('installment_default_interval', e.target.value)}>
                                                <option value="auto_duration">Auto-Spaced by Course Duration</option>
                                                <option value="monthly">Monthly (Every 30 Days)</option>
                                                <option value="biweekly">Bi-Weekly (Every 14 Days)</option>
                                                <option value="weekly">Weekly (Every 7 Days)</option>
                                            </select>
                                        </FL>
                                        <FL label="Classroom Access Policy" hint="Decide whether students unlock lessons on Installment #1 or only after 100% paid." error={errors.installment_unlock_policy}>
                                            <select {...inp} value={data.installment_unlock_policy} onChange={e => setData('installment_unlock_policy', e.target.value)}>
                                                <option value="on_first_payment">Unlock Classroom on 1st Installment (Recommended)</option>
                                                <option value="on_full_payment">Unlock Only After Full Payment</option>
                                            </select>
                                        </FL>
                                        <FL label="Due Date Grace Window (Days)" hint="Grace days shown on student installment schedules (0–60)." error={errors.installment_grace_days}>
                                            <input {...inp} type="number" min="0" max="60" value={data.installment_grace_days} onChange={e => setData('installment_grace_days', e.target.value)} />
                                        </FL>
                                        <FL label="Certificate Issuance Policy" hint="Prevent issuing certificates before installment tuition is fully paid." error={errors.installment_certificate_policy}>
                                            <select {...inp} value={data.installment_certificate_policy} onChange={e => setData('installment_certificate_policy', e.target.value)}>
                                                <option value="require_full_payment">Require 100% Paid Tuition (Recommended)</option>
                                                <option value="allow_with_balance">Allow Certificate With Remaining Balance</option>
                                            </select>
                                        </FL>
                                    </div>
                                    <div style={{ marginTop: '0.65rem' }}>
                                        <ToggleSwitch
                                            field="installment_suspend_overdue_access"
                                            label="Pause Course Access When Overdue Past Grace"
                                            hint="When ON, students whose installment is overdue past the grace window are redirected to Checkout until paid."
                                        />
                                    </div>

                                    <div style={{ marginTop: '1.25rem', paddingTop: '1.1rem', borderTop: '1px solid var(--border-subtle)' }}>
                                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.65rem' }}>
                                            Automated Installment Reminders &amp; Invoicing
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.65rem', marginBottom: '0.85rem' }}>
                                            <ToggleSwitch field="auto_reminders_enabled" label="Enable Automated Reminders" hint="Run scheduled due/upcoming/overdue reminder emails." />
                                            <ToggleSwitch field="reminder_send_due_today" label="Notify on Due Date" hint="Send reminder on the exact installment due date." />
                                            <ToggleSwitch field="auto_overdue_reminders_enabled" label="Enable Overdue Follow-ups" hint="Send scheduled follow-ups after missed due dates." />
                                            <ToggleSwitch field="reminder_attach_invoice_link" label="Include Invoice Link in Emails" hint="Show authenticated student invoice button in reminder emails." />
                                            <ToggleSwitch field="admin_notifications_enabled" label="Enable Admin Notification Bell" hint="Alert admins on installment enrollments, offline proofs, and failures." />
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                            <FL label="Days Before Due Date" hint="Comma-separated days (e.g. 7,3,1)." error={errors.reminder_days_before}>
                                                <input {...inp} value={data.reminder_days_before} onChange={e => setData('reminder_days_before', e.target.value)} placeholder="7,3,1" />
                                            </FL>
                                            <FL label="Days After Due Date (Overdue)" hint="Comma-separated days (e.g. 1,3,7)." error={errors.reminder_days_after}>
                                                <input {...inp} value={data.reminder_days_after} onChange={e => setData('reminder_days_after', e.target.value)} placeholder="1,3,7" />
                                            </FL>
                                            <FL label="Max Reminders Per Installment" hint="Cap per tranche (1–20)." error={errors.reminder_max_count}>
                                                <input {...inp} type="number" min="1" max="20" value={data.reminder_max_count} onChange={e => setData('reminder_max_count', e.target.value)} />
                                            </FL>
                                            <FL label="Minimum Reminder Gap (Hours)" hint="Minimum cooldown hours between sends (1–168)." error={errors.reminder_frequency_hours}>
                                                <input {...inp} type="number" min="1" max="168" value={data.reminder_frequency_hours} onChange={e => setData('reminder_frequency_hours', e.target.value)} />
                                            </FL>
                                            <FL label="Reminder Timezone" hint="IANA timezone (e.g. UTC, Asia/Kolkata)." error={errors.reminder_timezone}>
                                                <input {...inp} value={data.reminder_timezone} onChange={e => setData('reminder_timezone', e.target.value)} placeholder="UTC" />
                                            </FL>
                                            <FL label="Invoice Number Prefix" hint="Default: INV (e.g. INV-2026-0001)." error={errors.invoice_number_prefix}>
                                                <input {...inp} value={data.invoice_number_prefix} onChange={e => setData('invoice_number_prefix', e.target.value)} placeholder="INV" />
                                            </FL>
                                            <FL label="Organization Tax / GST ID" hint="Optional tax registration shown on PDF invoices." error={errors.invoice_tax_id}>
                                                <input {...inp} value={data.invoice_tax_id} onChange={e => setData('invoice_tax_id', e.target.value)} placeholder="GSTIN / VAT ID" />
                                            </FL>
                                        </div>
                                        <div style={{ marginTop: '0.85rem' }}>
                                            <FL label="Invoice Footer Note" hint="Optional note rendered at the bottom of generated invoices." error={errors.invoice_footer_note}>
                                                <input {...inp} value={data.invoice_footer_note} onChange={e => setData('invoice_footer_note', e.target.value)} placeholder="Thank you for learning with us." />
                                            </FL>
                                        </div>
                                        {data.admin_notifications_enabled === '1' && (
                                            <div style={{ marginTop: '0.9rem', paddingTop: '0.85rem', borderTop: '1px dashed var(--border-color)' }}>
                                                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                                    Granular Admin Alert Subscriptions
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.45rem' }}>
                                                    <ToggleSwitch field="admin_notify_installment_enrolled" label="New Installment Enrollment" />
                                                    <ToggleSwitch field="admin_notify_payment_paid" label="Payment Received" />
                                                    <ToggleSwitch field="admin_notify_payment_failed" label="Online Payment Failed" />
                                                    <ToggleSwitch field="admin_notify_offline_submitted" label="Offline Proof Submitted" />
                                                    <ToggleSwitch field="admin_notify_installment_overdue" label="Installment Overdue Alert" />
                                                    <ToggleSwitch field="admin_notify_reminder_failed" label="Reminder Email Failed" />
                                                    <ToggleSwitch field="admin_notify_payment_refunded" label="Refund / Credit Note Issued" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── SEO ── */}
                        {activeTab === 'seo' && (
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem', padding: '0.85rem 1.1rem', background: 'var(--accent-soft-bg)', border: '1px solid var(--accent-soft-border)', borderRadius: '10px' }}>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                                        Looking for <strong>Sitemap generation</strong>, <strong>robots.txt editor</strong>, <strong>Open Graph</strong> &amp; <strong>IndexNow</strong>?
                                    </div>
                                    <a href="/admin/seo" className="btn btn-secondary btn-small" style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>
                                        Open SEO &amp; Sitemap Manager &rarr;
                                    </a>
                                </div>

                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Search size={17} /> Default SEO Meta</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.35rem' }}>These values are used as fallbacks when a page does not define custom SEO metadata.</p>
                                <FL label="Default Meta Title" error={errors.default_meta_title}>
                                    <input {...inp} type="text" value={data.default_meta_title} onChange={e => setData('default_meta_title', e.target.value)} required />
                                    <div style={{ fontSize: '0.7rem', color: data.default_meta_title.length > 60 ? '#dc2626' : 'var(--text-secondary)', marginTop: '0.25rem' }}>{data.default_meta_title.length}/60 chars (recommended max)</div>
                                </FL>
                                <FL label="Default Meta Description" error={errors.default_meta_description}>
                                    <textarea className="form-control" style={{ fontSize: '0.85rem', minHeight: '90px', width: '100%' }} value={data.default_meta_description} onChange={e => setData('default_meta_description', e.target.value)} required />
                                    <div style={{ fontSize: '0.7rem', color: data.default_meta_description.length > 160 ? '#dc2626' : 'var(--text-secondary)', marginTop: '0.25rem' }}>{data.default_meta_description.length}/160 chars</div>
                                </FL>
                                <FL label="Default Keywords" hint="Comma-separated keywords, e.g. full stack bootcamp, data science, live courses" error={errors.default_meta_keywords}>
                                    <input {...inp} type="text" value={data.default_meta_keywords} onChange={e => setData('default_meta_keywords', e.target.value)} required />
                                </FL>
                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '1rem', fontWeight: 800 }}>Tracking &amp; Verification</h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                    <FL label="Google Analytics ID" hint="e.g. G-XXXXXXXXXX or UA-XXXXX-Y" error={errors.google_analytics_id}>
                                        <input {...inp} type="text" value={data.google_analytics_id} onChange={e => setData('google_analytics_id', e.target.value)} placeholder="G-XXXXXXXXXX" />
                                    </FL>
                                    <FL label="Google Search Console Verification" hint="Meta tag content token from GSC" error={errors.google_search_console}>
                                        <input {...inp} type="text" value={data.google_search_console} onChange={e => setData('google_search_console', e.target.value)} placeholder="verification_token_here" />
                                    </FL>
                                </div>
                            </div>
                        )}

                        {/* ── SOCIAL ── */}
                        {activeTab === 'social' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Share2 size={17} /> Social Network Links</h3>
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
                                        <div key={field} style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                                            <FL label={label} error={errors[field]}>
                                                <input {...inp} type="url" value={data[field]} onChange={e => setData(field, e.target.value)} placeholder={placeholder} />
                                            </FL>
                                            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', paddingLeft: '0.2rem' }}>
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600 }}>
                                                    <input type="checkbox" checked={data[footerField] === '1'} onChange={e => setData(footerField, e.target.checked ? '1' : '0')} />
                                                    Show in Footer
                                                </label>
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600 }}>
                                                    <input type="checkbox" checked={data[contactField] === '1'} onChange={e => setData(contactField, e.target.checked ? '1' : '0')} />
                                                    Show on Contact Page
                                                </label>
                                            </div>
                                        </div>
                                    );
                                })}

                                <h3 style={{ fontSize: '0.88rem', fontWeight: 800, color: ACCENT, marginTop: '1.25rem', marginBottom: '0.9rem' }}>Global Visibility Controls</h3>
                                <ToggleSwitch field="show_footer_social" label="Show Social Links in Footer" hint="Display configured social media links in the website global footer." />
                                <ToggleSwitch field="show_contact_social" label="Show Social Links in Contact Page" hint="Display social media links in the contact info card on the Contact page." />
                            </div>
                        )}

                        {/* ── EMAIL / SMTP ── */}
                        {activeTab === 'email' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Mail size={17} /> SMTP Email Configuration</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.35rem' }}>Configure outgoing email delivery for student verification links, OTPs, payment invoices, certificates, and inquiries.</p>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '1rem' }}>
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

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                    <FL label="SMTP Username / Email" error={errors.smtp_username}>
                                        <input {...inp} type="text" value={data.smtp_username} onChange={e => setData('smtp_username', e.target.value)} placeholder="you@gmail.com" />
                                    </FL>
                                    <FL label="SMTP Password" hint={settingsData.smtp_password_configured === '1' ? 'Password stored securely on server. Leave blank to keep existing.' : 'Enter App Password or SMTP API key.'} error={errors.smtp_password}>
                                        <div style={{ position: 'relative' }}>
                                            <input {...inp} type={showSmtpPass ? 'text' : 'password'} value={data.smtp_password} onChange={e => setData('smtp_password', e.target.value)} placeholder={settingsData.smtp_password_configured === '1' ? '•••••••• (Configured)' : 'App password or SMTP key'} style={{ ...inp.style, paddingRight: '2.5rem' }} />
                                            <button type="button" onClick={() => setShowSmtpPass(!showSmtpPass)}
                                                style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}>
                                                {showSmtpPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                            </button>
                                        </div>
                                        <SecretClearControl configured={settingsData.smtp_password_configured} clearField="clear_smtp_password" label="SMTP Password" />
                                    </FL>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                    <FL label="From Name" error={errors.smtp_from_name}>
                                        <input {...inp} type="text" value={data.smtp_from_name} onChange={e => setData('smtp_from_name', e.target.value)} placeholder={data.site_name || 'Your Brand Name'} />
                                    </FL>
                                    <FL label="From Email Address" error={errors.smtp_from_email}>
                                        <input {...inp} type="email" value={data.smtp_from_email} onChange={e => setData('smtp_from_email', e.target.value)} placeholder="noreply@yourdomain.com" />
                                    </FL>
                                </div>

                                {/* SMTP Test */}
                                <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.15rem', marginTop: '0.5rem' }}>
                                    <h4 style={{ fontSize: '0.84rem', color: 'var(--text-primary)', fontWeight: 800, marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <Send size={13} color={ACCENT} /> Test SMTP Connection
                                    </h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
                                        Save settings first, then send a test email to verify outgoing mail delivery.
                                    </p>
                                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <div style={{ flex: 1, minWidth: '210px' }}>
                                            <input {...inp} type="email" value={testEmail} onChange={e => setTestEmail(e.target.value)} placeholder="recipient@example.com" />
                                        </div>
                                        <button type="button" onClick={handleSmtpTest} disabled={smtpTesting || !testEmail}
                                            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 1.05rem', background: smtpTesting ? '#94a3b8' : ACCENT, color: ACCENT_TEXT, border: 'none', borderRadius: '7px', cursor: smtpTesting ? 'wait' : 'pointer', fontWeight: 700, fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                                            {smtpTesting ? <><Loader size={13} /> Sending…</> : <><Send size={13} /> Send Test</>}
                                        </button>
                                    </div>
                                    {errors.smtp_test && (
                                        <div style={{ marginTop: '0.75rem', padding: '0.6rem 0.85rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626', fontSize: '0.78rem' }}>
                                            <AlertTriangle size={12} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                                            {errors.smtp_test}
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginTop: '1.15rem', padding: '1rem', background: 'var(--accent-soft-bg)', border: '1px solid var(--accent-soft-border)', borderRadius: '8px' }}>
                                    <h5 style={{ fontSize: '0.75rem', color: ACCENT, fontWeight: 800, marginBottom: '0.45rem' }}>Common Provider Presets</h5>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.65rem', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                        <div><strong style={{ color: 'var(--text-primary)' }}>Gmail</strong><br />smtp.gmail.com • Port 587 TLS</div>
                                        <div><strong style={{ color: 'var(--text-primary)' }}>Microsoft 365</strong><br />smtp.office365.com • Port 587 TLS</div>
                                        <div><strong style={{ color: 'var(--text-primary)' }}>Mailgun / SES</strong><br />API SMTP • Port 587 TLS</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── READING ── */}
                        {activeTab === 'reading' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BookOpen size={17} /> LMS &amp; Public Reading Controls</h3>
                                <FL label="Items Per Page" hint="Number of events and blog posts shown per page on public listings (3–50 recommended)." error={errors.items_per_page}>
                                    <input {...inp} type="number" min="1" max="100" value={data.items_per_page} onChange={e => setData('items_per_page', e.target.value)} style={{ ...inp.style, maxWidth: '140px' }} />
                                </FL>
                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '0.9rem', fontWeight: 800 }}>Site Access &amp; Enrollment Policy</h4>
                                <ToggleSwitch field="maintenance_mode" label="Maintenance Mode"
                                    hint="When enabled, public visitors see a maintenance screen. Administrator portal stays accessible." />
                                <ToggleSwitch field="registration_open" label="Open Student Self-Registration"
                                    hint="Allow new students to self-register at /register (otherwise Admins create student accounts)." />
                                <ToggleSwitch field="allow_student_self_enroll" label="Allow Student Self-Enrollment in Free Courses"
                                    hint="When OFF, students only access courses assigned by an Admin or unlocked via checkout." />
                            </div>
                        )}

                        {/* ── DASHBOARD LAYOUT & LIVE TRACKERS ── */}
                        {activeTab === 'dashboard' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <LayoutDashboard size={17} /> Admin Dashboard Visibility &amp; Live Tracker Settings
                                </h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.35rem', lineHeight: 1.55 }}>
                                    Choose which executive KPIs, security monitors, all-module live trackers, charts, and activity feeds appear on <strong>/admin</strong>. You can also toggle these live from the Dashboard&rsquo;s <em>Customize</em> drawer.
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                    <FL label="Default Date Range" hint="Time window loaded when opening /admin without query filters." error={errors.dashboard_default_range}>
                                        <select {...inp} value={data.dashboard_default_range} onChange={e => setData('dashboard_default_range', e.target.value)}>
                                            <option value="today">Today</option>
                                            <option value="7d">Last 7 Days</option>
                                            <option value="30d">Last 30 Days</option>
                                            <option value="90d">Last 90 Days</option>
                                            <option value="year">This Year</option>
                                        </select>
                                    </FL>
                                    <FL label="Live Auto-Refresh Interval" hint="Automatically polls dashboard live telemetry in the background." error={errors.dashboard_auto_refresh_seconds}>
                                        <select {...inp} value={data.dashboard_auto_refresh_seconds} onChange={e => setData('dashboard_auto_refresh_seconds', e.target.value)}>
                                            <option value="0">Manual Refresh Only</option>
                                            <option value="15">Every 15 Seconds</option>
                                            <option value="30">Every 30 Seconds</option>
                                            <option value="60">Every 60 Seconds</option>
                                        </select>
                                    </FL>
                                </div>
                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '0.9rem', fontWeight: 800 }}>Visible Dashboard Modules &amp; Widgets</h4>
                                <ToggleSwitch field="dashboard_show_kpis" label="Executive KPI Cards"
                                    hint="Students, Courses, Revenue, Enrollments, Certificates, Events, Inquiries, and Pending Queue counters." />
                                <ToggleSwitch field="dashboard_show_action_queue" label="Live Pending Action Queue Strip"
                                    hint="Real-time alerts for offline payment approvals, pending inquiries, certificate releases, abandoned carts, and storage link checks." />
                                <ToggleSwitch field="dashboard_show_charts" label="Growth, Revenue & Threat Analytics Charts"
                                    hint="Time-series trends (Registrations, Enrollments, Revenue, Inquiries, Failed Logins) and Payment Status breakdown." />
                                <ToggleSwitch field="dashboard_show_security_tracker" label="Live Security, OTP & Threat Tracker"
                                    hint="Failed/locked login attempts, honeypot traps, blocked IPs, active OTP counters, recent threat attempts, and live security posture badges." />
                                <ToggleSwitch field="dashboard_show_live_trackers" label="All-Modules Live Pulse (LMS, Cart Funnel, CMS, Events)"
                                    hint="Tracks published/free/draft courses, lessons, materials, certificates, live cart funnel recovery, CMS pages, blog posts, and media." />
                                <ToggleSwitch field="dashboard_show_courses_events" label="Course Popularity & Upcoming Workshops"
                                    hint="Top enrolled courses progress bars and upcoming scheduled workshops/events." />
                                <ToggleSwitch field="dashboard_show_activity_feeds" label="Recent Platform Activity & Audit Stream"
                                    hint="Tabbed activity stream for recent Enrollments, Payments, Inquiries, Students, Admin Audit Logs, and Security Threats." />
                            </div>
                        )}

                        {/* ── LEGAL & COMPLIANCE PAGES ── */}
                        {activeTab === 'legal' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Scale size={17} /> Legal &amp; Compliance Pages Visibility
                                </h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.35rem', lineHeight: 1.55 }}>
                                    Enable or disable policy pages across the site. Disabling a page returns <strong>404</strong> publicly and hides links from the Sub-Footer, Navigation Menus, and Student Registration form.
                                </p>

                                <div style={{ display: 'grid', gap: '0.9rem' }}>
                                    {(legalPagesSummary.length > 0 ? legalPagesSummary : [
                                        { key: 'terms', slug: 'terms-and-conditions', url: '/terms-and-conditions', setting_key: 'enable_terms_page', title: 'Terms & Conditions', required_on_register: true },
                                        { key: 'privacy', slug: 'privacy-policy', url: '/privacy-policy', setting_key: 'enable_privacy_page', title: 'Privacy Policy', required_on_register: true },
                                        { key: 'refund', slug: 'refund-policy', url: '/refund-policy', setting_key: 'enable_refund_page', title: 'Refund & Return Policy', required_on_register: true },
                                        { key: 'cookie', slug: 'cookie-policy', url: '/cookie-policy', setting_key: 'enable_cookie_page', title: 'Cookie Policy', required_on_register: false },
                                    ]).map((item) => {
                                        const isEnabled = data[item.setting_key] !== '0';
                                        const isPublished = item.page_status !== 'draft' && item.page_status !== 'missing';
                                        return (
                                            <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', padding: '0.9rem 1.05rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '10px' }}>
                                                <div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                        <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{item.title}</strong>
                                                        <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.14rem 0.48rem', borderRadius: '999px', background: isEnabled ? '#ecfdf5' : '#fef2f2', color: isEnabled ? '#059669' : '#dc2626' }}>
                                                            {isEnabled ? 'Enabled' : 'Disabled (Hidden)'}
                                                        </span>
                                                        {item.required_on_register && isEnabled && (
                                                            <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '0.14rem 0.48rem', borderRadius: '999px', background: '#eff6ff', color: '#2563eb' }}>
                                                                Required on Register
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                                        Route: <code>{item.url}</code> • {item.blocks_count ?? 5} builder sections
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                                                    {item.route_key && (
                                                        <a href={`/admin/pages/${item.route_key}/edit`} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}>
                                                            <Edit3 size={12} /> Edit Content
                                                        </a>
                                                    )}
                                                    {isEnabled && isPublished && (
                                                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}>
                                                            <ExternalLink size={12} /> View
                                                        </a>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setData(item.setting_key, isEnabled ? '0' : '1')}
                                                        title={isEnabled ? 'Disable Page' : 'Enable Page'}
                                                        style={{ width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer', position: 'relative', background: isEnabled ? ACCENT : '#94a3b8', transition: 'background 0.2s', flexShrink: 0 }}
                                                    >
                                                        <span style={{ position: 'absolute', top: '3px', left: isEnabled ? '22px' : '3px', width: '18px', height: '18px', background: '#fff', borderRadius: '50%', transition: 'left 0.2s', display: 'block' }} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* ── SECURITY ── */}
                        {activeTab === 'security' && (
                            <div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: ACCENT, marginBottom: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Shield size={17} /> Security, Authentication &amp; Admin Protection</h3>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '1.35rem' }}>
                                    {[
                                        { label: 'Separated Admin & Student Auth', ok: true, note: 'Admins sign in via /admin/login or custom portal slug; Students sign in via /login.' },
                                        { label: 'Strict LMS Course Isolation', ok: data.allow_student_self_enroll !== '1', note: 'Students only access materials for assigned/purchased courses when self-enroll is disabled.' },
                                        { label: 'HTTPS Transport Recommended', ok: typeof window !== 'undefined' && window.location?.protocol === 'https:', note: 'Serve production over TLS/HTTPS to protect sessions & credentials in transit.' },
                                        { label: 'Immutable Admin Audit Trail', ok: true, note: 'Sensitive admin actions and settings changes are recorded in Security Monitor.' },
                                    ].map((item, i) => (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.65rem 0.9rem', background: item.ok ? '#ecfdf5' : '#fffbeb', border: `1px solid ${item.ok ? '#a7f3d0' : '#fde68a'}`, borderRadius: '8px' }}>
                                            {item.ok ? <CheckCircle2 size={15} color="#059669" /> : <AlertTriangle size={15} color="#d97706" />}
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 700 }}>{item.label}</div>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{item.note}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: ACCENT, marginBottom: '0.9rem', fontWeight: 800 }}>Brute-Force &amp; Bot Defense Policy</h4>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '0.5rem' }}>
                                    <FL label="Max Failed Login Attempts" hint="Number of failed attempts before locking the IP/account." error={errors.max_login_attempts}>
                                        <input {...inp} type="number" min="1" max="20" value={data.max_login_attempts} onChange={e => setData('max_login_attempts', e.target.value)} />
                                    </FL>
                                    <FL label="Lockout Duration (Minutes)" hint="How long an account/IP stays locked after max failed attempts." error={errors.lockout_duration_minutes}>
                                        <input {...inp} type="number" min="1" max="1440" value={data.lockout_duration_minutes} onChange={e => setData('lockout_duration_minutes', e.target.value)} />
                                    </FL>
                                </div>

                                <ToggleSwitch field="enable_honeypot_bot_trap" label="Enable Honeypot Bot Trap"
                                    hint="Injects an invisible form field on login to trap automated brute-force bots." />

                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: ACCENT, marginBottom: '0.75rem', fontWeight: 800 }}>Registration Verification &amp; Passwordless OTP Login</h4>
                                <ToggleSwitch
                                    field="require_email_verification"
                                    label="Require Email Verification Link on Student Registration"
                                    hint="When enabled, new students automatically receive a verification link email upon registering."
                                />
                                <ToggleSwitch
                                    field="enable_email_otp_login"
                                    label="Enable Login with Email & 6-Digit OTP"
                                    hint="Students can sign in at /login using a single-use 6-digit OTP sent to their verified email."
                                />
                                <ToggleSwitch
                                    field="enable_mobile_otp_login"
                                    label="Enable Login with Mobile Number & OTP"
                                    hint="Students can sign in at /login using their registered mobile number + OTP."
                                />

                                {(data.enable_mobile_otp_login === '1' || data.enable_email_otp_login === '1') && (
                                    <div style={{ padding: '1rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                            {data.enable_mobile_otp_login === '1' && (
                                                <FL label="Mobile OTP Delivery Channel" hint="Use Email (built-in SMTP) or HTTPS SMS/WhatsApp webhook." error={errors.otp_delivery_channel}>
                                                    <select {...inp} value={data.otp_delivery_channel} onChange={e => setData('otp_delivery_channel', e.target.value)}>
                                                        <option value="email">Registered Student Email (Built-In SMTP)</option>
                                                        <option value="sms_webhook">SMS / WhatsApp HTTPS Webhook</option>
                                                        <option value="email_and_webhook">Both Email &amp; SMS/WhatsApp Webhook</option>
                                                    </select>
                                                </FL>
                                            )}
                                            <FL label="OTP Validity (Minutes)" hint="Single-use code expiration window (3–30 minutes)." error={errors.otp_expiry_minutes}>
                                                <input {...inp} type="number" min="3" max="30" value={data.otp_expiry_minutes} onChange={e => setData('otp_expiry_minutes', e.target.value)} />
                                            </FL>
                                        </div>

                                        {data.enable_mobile_otp_login === '1' && data.otp_delivery_channel !== 'email' && (
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                                <FL label="HTTPS SMS / WhatsApp Webhook URL" hint="Must use https:// on a public endpoint." error={errors.otp_webhook_url}>
                                                    <input {...inp} type="url" value={data.otp_webhook_url} onChange={e => setData('otp_webhook_url', e.target.value)} placeholder="https://sms-gateway.example.com/send-otp" />
                                                </FL>
                                                <FL label="Webhook Bearer Secret (Optional)" hint={settingsData.otp_webhook_secret_configured === '1' ? 'Configured on server (leave blank to keep existing secret).' : 'Sent in Authorization: Bearer header.'} error={errors.otp_webhook_secret}>
                                                    <input {...inp} type="password" value={data.otp_webhook_secret} onChange={e => setData('otp_webhook_secret', e.target.value)} placeholder={settingsData.otp_webhook_secret_configured === '1' ? '•••••••• (Configured)' : 'Leave blank to keep existing'} />
                                                    <SecretClearControl configured={settingsData.otp_webhook_secret_configured} clearField="clear_otp_webhook_secret" label="OTP Webhook Secret" />
                                                </FL>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <hr style={dividerStyle} />
                                <h4 style={{ fontSize: '0.88rem', color: ACCENT, marginBottom: '0.9rem', fontWeight: 800 }}>Custom Admin URL Path &amp; Secret Key Protection</h4>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '0.75rem' }}>
                                    <FL label="Custom Admin Path Slug" hint="Obscures default /admin route (e.g. portal_admin or academy_ops)." error={errors.custom_admin_slug}>
                                        <input {...inp} type="text" value={data.custom_admin_slug} onChange={e => setData('custom_admin_slug', e.target.value)} placeholder="admin" />
                                    </FL>
                                    <FL
                                        label="Secret URL Access Key"
                                        hint={settingsData.admin_login_key_configured === '1'
                                            ? 'Access key is configured on server (masked). Leave blank to keep existing key.'
                                            : 'If set, requires ?secret=KEY URL parameter on login.'}
                                        error={errors.admin_login_key}
                                    >
                                        <div style={{ position: 'relative' }}>
                                            <input
                                                {...inp}
                                                type={showAdminKey ? 'text' : 'password'}
                                                value={data.admin_login_key}
                                                onChange={e => setData('admin_login_key', e.target.value)}
                                                placeholder={settingsData.admin_login_key_configured === '1' ? '•••••••• (Configured)' : 'Leave blank for no key'}
                                                style={{ ...inp.style, paddingRight: '2.5rem' }}
                                            />
                                            <button type="button" onClick={() => setShowAdminKey(!showAdminKey)}
                                                style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}>
                                                {showAdminKey ? <EyeOff size={15} /> : <Eye size={15} />}
                                            </button>
                                        </div>
                                        <SecretClearControl configured={settingsData.admin_login_key_configured} clearField="clear_admin_login_key" label="Secret Access Key" />
                                    </FL>
                                </div>

                                <div style={{ marginTop: '1rem', padding: '0.95rem 1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                                    <div>
                                        <h5 style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 700, margin: '0 0 0.2rem' }}>Administrator Password &amp; Activity Logs</h5>
                                        <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', margin: 0 }}>
                                            Update your personal password in Profile or inspect immutable security events.
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <a href="/admin/profile" className="btn btn-secondary btn-small" style={{ textDecoration: 'none' }}>Admin Profile</a>
                                        <a href="/admin/security?tab=activity" className="btn btn-secondary btn-small" style={{ textDecoration: 'none' }}>Audit Trail</a>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Sticky Save Footer */}
                        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
                                <button type="submit" disabled={processing} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.68rem 1.5rem', background: processing ? '#94a3b8' : 'var(--btn-primary-bg, #ff0000)', color: 'var(--btn-primary-text, #ffffff)', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.86rem', cursor: processing ? 'wait' : 'pointer' }}>
                                    {processing ? <><RefreshCw size={14} /> Saving…</> : 'Save Settings'}
                                </button>
                                <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', margin: 0 }}>
                                    {isDirty ? 'You have unsaved changes across settings tabs.' : 'All changes apply immediately upon save.'}
                                </p>
                            </div>
                            <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                                Tab {TABS.findIndex(t => t.key === activeTab) + 1} of {TABS.length}
                            </span>
                        </div>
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
