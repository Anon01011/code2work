import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import CertificateRenderer from '@/Components/CertificateRenderer';
import { getSiteName, pageTitle } from '@/lib/branding';
import { Award, Calendar, Eye, ShieldCheck } from 'lucide-react';

export default function Certificates({ certificates = [] }) {
    const { auth, settings } = usePage().props;
    const siteName = getSiteName(settings);

    return (
        <StudentLayout title="Certificates">
            <Head title={pageTitle('Certificates — Student Portal', settings)} />

            {certificates.length === 0 ? (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <Award size={40} style={{ color: 'var(--accent-gold)', marginBottom: '0.75rem' }} />
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.4rem' }}>No Certificates Earned Yet</h3>
                    <p style={{ margin: 0 }}>Complete 100% of an assigned course track in My Courses (or request verification from your mentor) to unlock your verified {siteName} certificate.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
                    {certificates.map(cert => (
                        <div key={cert.id} style={{
                            background: 'var(--bg-card)',
                            borderRadius: '16px',
                            padding: '1.15rem',
                            border: '1px solid var(--border-color)',
                            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                        }}>
                            <CertificateRenderer
                                template={cert.resolved_template || cert.template}
                                certificate={cert}
                                studentName={auth?.user?.name || 'Student'}
                                cohort={auth?.user?.cohort || ''}
                                courseTitle={cert.course?.title || cert.title}
                                courseCategory={cert.course?.category || ''}
                                courseDuration={cert.course?.duration || ''}
                                compact={true}
                            />

                            <div>
                                <div style={{ fontWeight: 800, fontSize: '1.02rem', color: 'var(--text-primary)' }}>
                                    {cert.title}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem', display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <ShieldCheck size={13} color="#10b981" /> ID: <code>{cert.certificate_code}</code>
                                    </span>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <Calendar size={13} /> {new Date(cert.issued_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                    Style: <strong>{cert.resolved_template?.name || 'Verified Template'}</strong>
                                </span>
                                <Link
                                    href={`/student/certificates/${cert.route_key}`}
                                    style={{
                                        padding: '0.5rem 0.95rem',
                                        borderRadius: '8px',
                                        background: 'var(--btn-primary-bg, var(--accent-gold))',
                                        color: 'var(--btn-primary-text, #fff)',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        textDecoration: 'none',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.35rem',
                                    }}
                                >
                                    <Eye size={14} /> View &amp; Print Certificate
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </StudentLayout>
    );
}
