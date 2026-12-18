import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import CertificateRenderer from '@/Components/CertificateRenderer';
import { getSiteName, pageTitle } from '@/lib/branding';
import { ArrowLeft, Printer, ShieldCheck } from 'lucide-react';

export default function CertificateView({ certificate, resolvedTemplate }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);

    return (
        <StudentLayout title="Certificate Credential">
            <Head title={pageTitle(certificate?.title || 'Certificate', settings)} />

            <style>{`
                @media print {
                    .student-sidebar-desktop, .student-mobile-topbar, .student-portal-main > div:first-child, .c2w-no-print { display: none !important; }
                    .student-portal-main { padding: 0 !important; margin: 0 !important; max-width: none !important; }
                    .c2w-certificate-canvas { box-shadow: none !important; page-break-inside: avoid; }
                }
            `}</style>

            <div className="c2w-no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', fontWeight: 700, color: '#10b981' }}>
                        <ShieldCheck size={14} /> Verified {siteName} Credential • ID: {certificate?.certificate_code}
                    </div>
                    <h2 style={{ margin: '0.2rem 0 0', fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {certificate?.title}
                    </h2>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <Link
                        href="/student/certificates"
                        style={{
                            padding: '0.55rem 0.95rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            background: 'var(--bg-card)',
                            color: 'var(--text-primary)',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                        }}
                    >
                        <ArrowLeft size={14} /> Back to Certificates
                    </Link>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        style={{
                            padding: '0.55rem 1.05rem',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'var(--btn-primary-bg, var(--accent-gold))',
                            color: 'var(--btn-primary-text, #fff)',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                        }}
                    >
                        <Printer size={14} /> Print / Save PDF
                    </button>
                </div>
            </div>

            <div className="c2w-certificate-print-wrap" style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <CertificateRenderer
                    template={resolvedTemplate}
                    certificate={certificate}
                    studentName={certificate?.user?.name || 'Student'}
                    cohort={certificate?.user?.cohort || ''}
                    courseTitle={certificate?.course?.title || certificate?.title}
                    courseCategory={certificate?.course?.category || resolvedTemplate?.course_type}
                    courseDuration={certificate?.course?.duration || '24 Weeks'}
                />
            </div>
        </StudentLayout>
    );
}
