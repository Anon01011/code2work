import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import CertificateRenderer from '@/Components/CertificateRenderer';
import { pageTitle } from '@/lib/branding';
import { ArrowLeft, Edit3, Mail, Printer, User } from 'lucide-react';

export default function CertificateShow({ certificate, resolvedTemplate }) {
    const { settings } = usePage().props;

    return (
        <AdminLayout>
            <Head title={pageTitle(`Certificate ${certificate?.certificate_code} — Admin`, settings)} />

            <style>{`
                @media print {
                    .admin-sidebar, .c2w-no-print { display: none !important; }
                    .admin-main { margin-left: 0 !important; padding: 0 !important; }
                    .c2w-certificate-canvas { box-shadow: none !important; page-break-inside: avoid; }
                }
            `}</style>

            <div className="admin-page-header c2w-no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.55rem', fontWeight: 800, margin: 0 }}>Issued Certificate Viewer</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '0.2rem 0 0' }}>
                        Credential <strong>{certificate?.certificate_code}</strong> • Template: <strong>{resolvedTemplate?.name || 'Default'}</strong>
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <AdminBackButton href="/admin/lms/certificates" label="Certificates Studio" style={{ marginBottom: 0 }} />
                    {certificate?.user_id && (
                        <Link href={`/admin/lms/students/${certificate.user_route_key || certificate.user?.route_key}`} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <User size={14} /> Student Profile
                        </Link>
                    )}
                    {resolvedTemplate?.route_key && (
                        <Link href={`/admin/lms/certificates/templates/${resolvedTemplate.route_key}/edit`} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Edit3 size={14} /> Customize Template
                        </Link>
                    )}
                    {certificate?.route_key && (
                        <button
                            type="button"
                            onClick={() => router.post(`/admin/lms/certificates/${certificate.route_key}/send-email`, {}, { preserveScroll: true })}
                            className="btn btn-secondary btn-small"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                        >
                            <Mail size={14} /> Email Student
                        </button>
                    )}
                    <button type="button" onClick={() => window.print()} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Printer size={14} /> Print / Save PDF
                    </button>
                </div>
            </div>

            <div className="c2w-certificate-print-wrap" style={{ maxWidth: '1020px', margin: '0 auto' }}>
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
        </AdminLayout>
    );
}
