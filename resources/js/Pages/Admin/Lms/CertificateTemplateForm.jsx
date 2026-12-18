import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import CertificateRenderer from '@/Components/CertificateRenderer';
import { getSiteName, pageTitle } from '@/lib/branding';
import { ArrowLeft, Award, Palette, Save, Sparkles } from 'lucide-react';

const QUICK_PALETTES = [
    { name: 'Obsidian Gold',    bg_color: '#0b1120', surface_color: '#111827', primary_color: '#d4af37', accent_color: '#f59e0b', text_color: '#f8fafc', muted_color: '#94a3b8' },
    { name: 'Ivory Parchment',  bg_color: '#fdf8ed', surface_color: '#f7eedc', primary_color: '#926c15', accent_color: '#b45309', text_color: '#1c1917', muted_color: '#57534e' },
    { name: 'Cyber Cyan',       bg_color: '#06131f', surface_color: '#0b1e2e', primary_color: '#06b6d4', accent_color: '#38bdf8', text_color: '#f0f9ff', muted_color: '#94a3b8' },
    { name: 'Emerald Neural',   bg_color: '#041f1e', surface_color: '#082f2d', primary_color: '#10b981', accent_color: '#34d399', text_color: '#ecfdf5', muted_color: '#a7f3d0' },
    { name: 'Swiss Crisp',      bg_color: '#f8fafc', surface_color: '#ffffff', primary_color: '#be123c', accent_color: '#e11d48', text_color: '#0f172a', muted_color: '#475569' },
    { name: 'Royal Indigo',     bg_color: '#13112b', surface_color: '#1d1942', primary_color: '#c4b5fd', accent_color: '#fbbf24', text_color: '#f8fafc', muted_color: '#cbd5e1' },
];

export default function CertificateTemplateForm({
    template = {},
    isEdit = false,
    courseTypes = [],
    layoutStyles = [],
    coursesUsingCount = 0,
}) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const [previewStudent, setPreviewStudent] = useState('Alex Rivera');
    const [previewCourse, setPreviewCourse] = useState(
        template?.course_type && template.course_type !== 'All'
            ? template.course_type
            : 'Full Stack Software Development'
    );

    const { data, setData, post, put, processing, errors } = useForm({
        name: template?.name || '',
        slug: template?.slug || '',
        course_type: template?.course_type || 'All',
        layout_style: template?.layout_style || 'classic_gold',
        description: template?.description || '',
        is_default: Boolean(template?.is_default),
        is_active: template?.is_active !== undefined ? Boolean(template.is_active) : true,
        settings: {
            bg_color: template?.settings?.bg_color || '#0b1120',
            surface_color: template?.settings?.surface_color || '#111827',
            primary_color: template?.settings?.primary_color || '#d4af37',
            accent_color: template?.settings?.accent_color || '#f59e0b',
            text_color: template?.settings?.text_color || '#f8fafc',
            muted_color: template?.settings?.muted_color || '#94a3b8',
            font_family: template?.settings?.font_family || 'serif',
            border_style: template?.settings?.border_style || 'double',
            issuer_name: template?.settings?.issuer_name || `${siteName.toUpperCase()} ACADEMY`,
            badge_label: template?.settings?.badge_label || 'VERIFIED CREDENTIAL',
            heading_text: template?.settings?.heading_text || 'Certificate of Completion',
            subheading_text: template?.settings?.subheading_text || 'This credential is proudly presented to',
            completion_prefix: template?.settings?.completion_prefix || 'for successfully completing all coursework, live engineering sprints, and graded capstone evaluations in',
            footer_note: template?.settings?.footer_note || 'Verified Academic Completion Record',
            seal_text: template?.settings?.seal_text || `${siteName.toUpperCase()} VERIFIED`,
            signatory_1_name: template?.settings?.signatory_1_name || 'Rohan Kulkarni',
            signatory_1_title: template?.settings?.signatory_1_title || 'Dean of Engineering',
            signatory_2_name: template?.settings?.signatory_2_name || 'Dr. Maya Lin',
            signatory_2_title: template?.settings?.signatory_2_title || 'Director of Curriculum',
            show_code: template?.settings?.show_code ?? true,
            show_date: template?.settings?.show_date ?? true,
            show_duration: template?.settings?.show_duration ?? true,
            show_cohort: template?.settings?.show_cohort ?? true,
            show_seal: template?.settings?.show_seal ?? true,
        },
    });

    const updateSetting = (key, value) => {
        setData('settings', { ...data.settings, [key]: value });
    };

    const applyPalette = (pal) => {
        setData('settings', {
            ...data.settings,
            bg_color: pal.bg_color,
            surface_color: pal.surface_color,
            primary_color: pal.primary_color,
            accent_color: pal.accent_color,
            text_color: pal.text_color,
            muted_color: pal.muted_color,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(`/admin/lms/certificates/templates/${template.id}`);
        } else {
            post('/admin/lms/certificates/templates');
        }
    };

    return (
        <AdminLayout>
            <Head title={pageTitle(isEdit ? `Customize: ${template?.name}` : 'Create Certificate Template', settings)} />

            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Palette size={22} style={{ color: 'var(--accent-gold)' }} />
                        {isEdit ? `Customize Template: ${template?.name}` : 'Create Custom Certificate Template'}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '0.25rem 0 0' }}>
                        Customize layout, typography, course type mapping, signatories, and color themes with real-time live preview.
                        {isEdit && coursesUsingCount > 0 ? ` Linked directly to ${coursesUsingCount} course(s).` : ''}
                    </p>
                </div>

                <Link href="/admin/lms/certificates" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ArrowLeft size={14} /> Back to Certificates Studio
                </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(340px, 460px) 1fr', gap: '1.35rem', alignItems: 'start' }} className="c2w-template-customizer-grid">
                {/* Left Column: Customization Settings Form */}
                <form onSubmit={handleSubmit} className="card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Sparkles size={16} style={{ color: 'var(--accent-gold)' }} /> Template Settings
                    </h2>

                    <div>
                        <label className="form-label">Template Name *</label>
                        <input type="text" required className="form-control" value={data.name} onChange={e => setData('name', e.target.value)} placeholder="e.g. Data Science Neural Gold" />
                        {errors.name && <div style={{ color: 'var(--error)', fontSize: '0.76rem' }}>{errors.name}</div>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        <div>
                            <label className="form-label">Course Type / Category *</label>
                            <input
                                type="text"
                                list="c2w-course-types"
                                required
                                className="form-control"
                                value={data.course_type}
                                onChange={e => setData('course_type', e.target.value)}
                                placeholder="All or Category Name"
                            />
                            <datalist id="c2w-course-types">
                                {courseTypes.map(ct => <option key={ct} value={ct} />)}
                            </datalist>
                        </div>

                        <div>
                            <label className="form-label">Layout Preset *</label>
                            <select className="form-control" value={data.layout_style} onChange={e => setData('layout_style', e.target.value)}>
                                {layoutStyles.map(ls => (
                                    <option key={ls} value={ls}>{ls.replace(/_/g, ' ')}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="form-label">Description</label>
                        <input type="text" className="form-control" value={data.description} onChange={e => setData('description', e.target.value)} placeholder="Short note about this certificate design" />
                    </div>

                    {/* Quick Color Palettes */}
                    <div>
                        <label className="form-label">Quick Color Themes</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {QUICK_PALETTES.map(pal => (
                                <button
                                    key={pal.name}
                                    type="button"
                                    onClick={() => applyPalette(pal)}
                                    className="btn btn-secondary btn-small"
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.73rem', padding: '0.28rem 0.55rem' }}
                                >
                                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: pal.primary_color, border: `1px solid ${pal.bg_color}` }} />
                                    {pal.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Custom Color Pickers */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
                        {[
                            { key: 'bg_color', label: 'Background' },
                            { key: 'surface_color', label: 'Surface' },
                            { key: 'primary_color', label: 'Primary' },
                            { key: 'accent_color', label: 'Accent' },
                            { key: 'text_color', label: 'Text' },
                            { key: 'muted_color', label: 'Muted Text' },
                        ].map(c => (
                            <div key={c.key}>
                                <label style={{ fontSize: '0.72rem', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>{c.label}</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <input
                                        type="color"
                                        value={data.settings[c.key]}
                                        onChange={e => updateSetting(c.key, e.target.value)}
                                        style={{ width: '32px', height: '30px', border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
                                    />
                                    <input
                                        type="text"
                                        className="form-control"
                                        style={{ fontSize: '0.74rem', padding: '0.3rem 0.45rem' }}
                                        value={data.settings[c.key]}
                                        onChange={e => updateSetting(c.key, e.target.value)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        <div>
                            <label className="form-label">Typography</label>
                            <select className="form-control" value={data.settings.font_family} onChange={e => updateSetting('font_family', e.target.value)}>
                                <option value="serif">Classic Serif</option>
                                <option value="editorial">Editorial Palatino</option>
                                <option value="sans">Modern Sans</option>
                                <option value="mono">Technical Mono</option>
                            </select>
                        </div>
                        <div>
                            <label className="form-label">Border Frame</label>
                            <select className="form-control" value={data.settings.border_style} onChange={e => updateSetting('border_style', e.target.value)}>
                                <option value="double">Double Gold</option>
                                <option value="solid">Solid Frame</option>
                                <option value="ornate">Ornate Frame</option>
                                <option value="blueprint">Blueprint Grid</option>
                                <option value="gradient">Gradient Ribbon</option>
                                <option value="minimal">Minimal Thin</option>
                                <option value="dashed">Dashed Border</option>
                            </select>
                        </div>
                    </div>

                    {/* Copy & Signatories */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        <div>
                            <label className="form-label">Issuer Label</label>
                            <input type="text" className="form-control" value={data.settings.issuer_name} onChange={e => updateSetting('issuer_name', e.target.value)} required />
                        </div>
                        <div>
                            <label className="form-label">Badge Label</label>
                            <input type="text" className="form-control" value={data.settings.badge_label} onChange={e => updateSetting('badge_label', e.target.value)} required />
                        </div>
                    </div>

                    <div>
                        <label className="form-label">Main Certificate Heading</label>
                        <input type="text" className="form-control" value={data.settings.heading_text} onChange={e => updateSetting('heading_text', e.target.value)} required />
                    </div>

                    <div>
                        <label className="form-label">Presented-To Subheading</label>
                        <input type="text" className="form-control" value={data.settings.subheading_text} onChange={e => updateSetting('subheading_text', e.target.value)} required />
                    </div>

                    <div>
                        <label className="form-label">Completion Citation Text</label>
                        <textarea rows={2} className="form-control" value={data.settings.completion_prefix} onChange={e => updateSetting('completion_prefix', e.target.value)} required />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        <div>
                            <label className="form-label">Signatory 1 Name</label>
                            <input type="text" className="form-control" value={data.settings.signatory_1_name} onChange={e => updateSetting('signatory_1_name', e.target.value)} required />
                        </div>
                        <div>
                            <label className="form-label">Signatory 1 Title</label>
                            <input type="text" className="form-control" value={data.settings.signatory_1_title} onChange={e => updateSetting('signatory_1_title', e.target.value)} required />
                        </div>
                        <div>
                            <label className="form-label">Signatory 2 Name</label>
                            <input type="text" className="form-control" value={data.settings.signatory_2_name} onChange={e => updateSetting('signatory_2_name', e.target.value)} />
                        </div>
                        <div>
                            <label className="form-label">Signatory 2 Title</label>
                            <input type="text" className="form-control" value={data.settings.signatory_2_title} onChange={e => updateSetting('signatory_2_title', e.target.value)} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        <div>
                            <label className="form-label">Seal Text</label>
                            <input type="text" className="form-control" value={data.settings.seal_text} onChange={e => updateSetting('seal_text', e.target.value)} required />
                        </div>
                        <div>
                            <label className="form-label">Footer Note</label>
                            <input type="text" className="form-control" value={data.settings.footer_note} onChange={e => updateSetting('footer_note', e.target.value)} />
                        </div>
                    </div>

                    {/* Display Toggles */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', padding: '0.65rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                        {[
                            { key: 'show_code', label: 'Credential ID' },
                            { key: 'show_date', label: 'Issue Date' },
                            { key: 'show_duration', label: 'Duration' },
                            { key: 'show_cohort', label: 'Cohort' },
                            { key: 'show_seal', label: 'Official Seal' },
                        ].map(tog => (
                            <label key={tog.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                                <input type="checkbox" checked={Boolean(data.settings[tog.key])} onChange={e => updateSetting(tog.key, e.target.checked)} />
                                <span>{tog.label}</span>
                            </label>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', fontSize: '0.84rem' }}>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                            <input type="checkbox" checked={data.is_active} onChange={e => setData('is_active', e.target.checked)} />
                            <span>Active Template</span>
                        </label>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                            <input type="checkbox" checked={data.is_default} onChange={e => setData('is_default', e.target.checked)} />
                            <span>Set as Fallback Default</span>
                        </label>
                    </div>

                    {Object.keys(errors).length > 0 && (
                        <div style={{ color: 'var(--error)', fontSize: '0.78rem' }}>
                            Please check highlighted template fields for valid values (colors must be 6-digit hex codes like #d4af37).
                        </div>
                    )}

                    <button type="submit" disabled={processing} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                        <Save size={15} /> {processing ? 'Saving...' : (isEdit ? 'Save Template Customization' : 'Create Certificate Template')}
                    </button>
                </form>

                {/* Right Column: Live Certificate Preview */}
                <div style={{ position: 'sticky', top: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="card" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div style={{ fontWeight: 800, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Award size={16} style={{ color: 'var(--accent-gold)' }} /> Live Interactive Preview
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <input
                                type="text"
                                className="form-control"
                                style={{ width: '160px', fontSize: '0.8rem', padding: '0.35rem 0.6rem' }}
                                value={previewStudent}
                                onChange={e => setPreviewStudent(e.target.value)}
                                placeholder="Sample Student Name"
                            />
                            <input
                                type="text"
                                className="form-control"
                                style={{ width: '200px', fontSize: '0.8rem', padding: '0.35rem 0.6rem' }}
                                value={previewCourse}
                                onChange={e => setPreviewCourse(e.target.value)}
                                placeholder="Sample Course Name"
                            />
                        </div>
                    </div>

                    <CertificateRenderer
                        template={{
                            name: data.name,
                            layout_style: data.layout_style,
                            course_type: data.course_type,
                            settings: data.settings,
                        }}
                        studentName={previewStudent || 'Alex Rivera'}
                        courseTitle={previewCourse || 'Full Stack Software Development'}
                        courseCategory={data.course_type}
                        courseDuration="24 Weeks"
                        cohort="Cohort Spring 2026"
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
