import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { pageTitle, resolveBrandTokens } from '@/lib/branding';

export default function Contact({ page, courses = [] }) {
    const { settings } = usePage().props;
    const initialCourseId = (() => {
        if (typeof window === 'undefined') return '';
        const param = new URLSearchParams(window.location.search).get('course') || '';
        const matched = courses.find(c => String(c.id) === String(param) || c.slug === param);
        return matched ? String(matched.id) : '';
    })();

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        course_id: initialCourseId,
        subject: initialCourseId ? 'Program Enrollment Inquiry' : '',
        message: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/contact/submit', {
            onSuccess: () => reset(),
        });
    };

    const contactBlock = (page?.blocks || []).find(b => b.type === 'contact_info');
    const formTitle    = contactBlock?.data?.form_title    || 'Send Us A Message';
    const formSubtitle = contactBlock?.data?.form_subtitle || '';
    const rawMapUrl    = contactBlock?.data?.map_embed_url || '';

    // Validate map URL — only Google Maps domains are allowed in the iframe
    const isSafeMapUrl = (url) => {
        if (!url) return false;
        try {
            const u = new URL(url);
            const safeDomains = ['maps.google.com', 'www.google.com', 'maps.googleapis.com', 'google.com'];
            return safeDomains.some(d => u.hostname === d || u.hostname.endsWith('.' + d));
        } catch {
            return false;
        }
    };
    const mapEmbedUrl = isSafeMapUrl(rawMapUrl) ? rawMapUrl : '';


    const inputStyle = {
        width: '100%',
        padding: '0.75rem 1rem',
        borderRadius: '10px',
        border: '1px solid var(--border-color)',
        background: 'var(--bg-secondary)',
        color: 'var(--text-primary)',
        fontSize: '0.95rem',
        outline: 'none',
        transition: 'border-color 0.2s',
        boxSizing: 'border-box',
    };

    const contactForm = (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '2.2rem', boxShadow: '0 12px 35px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.4rem', fontFamily: 'var(--font-title)', color: 'var(--accent-gold)' }}>{formTitle}</h3>
            {formSubtitle && <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{formSubtitle}</p>}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Full Name</label>
                    <input
                        type="text"
                        style={inputStyle}
                        value={data.name}
                        onChange={e => setData('name', e.target.value)}
                        required
                        placeholder="Your full name"
                    />
                    {errors.name && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.name}</div>}
                </div>

                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Email Address</label>
                    <input
                        type="email"
                        style={inputStyle}
                        value={data.email}
                        onChange={e => setData('email', e.target.value)}
                        required
                        placeholder="your@email.com"
                    />
                    {errors.email && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.email}</div>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.9rem', marginBottom: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Phone (Optional)</label>
                        <input
                            type="text"
                            style={inputStyle}
                            value={data.phone}
                            onChange={e => setData('phone', e.target.value)}
                            placeholder="+1 (555) 012-3456"
                        />
                        {errors.phone && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.phone}</div>}
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Program of Interest</label>
                        <select
                            style={inputStyle}
                            value={data.course_id}
                            onChange={e => setData('course_id', e.target.value)}
                        >
                            <option value="">General Admissions Inquiry</option>
                            {courses.map(c => (
                                <option key={c.id} value={c.id}>{c.title}</option>
                            ))}
                        </select>
                        {errors.course_id && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.course_id}</div>}
                    </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Subject</label>
                    <input
                        type="text"
                        style={inputStyle}
                        value={data.subject}
                        onChange={e => setData('subject', e.target.value)}
                        required
                        placeholder="How can we help?"
                    />
                    {errors.subject && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.subject}</div>}
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Message</label>
                    <textarea
                        style={{ ...inputStyle, minHeight: '130px', resize: 'vertical' }}
                        value={data.message}
                        onChange={e => setData('message', e.target.value)}
                        required
                        placeholder="Tell us about your project..."
                    />
                    {errors.message && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.message}</div>}
                </div>

                <button
                    type="submit"
                    className="btn btn-primary btn-shimmer"
                    style={{ width: '100%', cursor: 'pointer', padding: '0.85rem', fontSize: '1rem' }}
                    disabled={processing}
                >
                    {processing ? 'Sending...' : 'Send Inquiry →'}
                </button>
            </form>

            {mapEmbedUrl && (
                <div style={{ marginTop: '1.75rem', borderRadius: '14px', overflow: 'hidden', height: '220px', border: '1px solid var(--border-color)' }}>
                    <iframe
                        src={mapEmbedUrl}
                        title="Office Location"
                        style={{ width: '100%', height: '100%', border: 'none' }}
                        loading="lazy"
                        sandbox="allow-scripts allow-same-origin"
                        referrerPolicy="no-referrer"
                    />
                </div>
            )}
        </div>
    );

    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page.meta_title ? resolveBrandTokens(page.meta_title, settings) : pageTitle('Contact Us', settings)}</title>
                <meta name="description" content={page.meta_description || ''} />
                <meta name="keywords" content={page.meta_keywords || ''} />
            </Head>

            <BlockRenderer
                blocks={page.blocks}
                courses={courses}
                contactForm={contactForm}
            />
        </PublicLayout>
    );
}
