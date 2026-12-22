import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import CertificateRenderer from '@/Components/CertificateRenderer';
import { pageTitle } from '@/lib/branding';
import { Award, CheckCircle2, Copy, Edit3, Eye, Plus, Search, Star, Trash2 } from 'lucide-react';

export default function Certificates({
    templates = { data: [], links: [] },
    issuedCertificates = [],
    courseTypes = [],
    layoutStyles = [],
    filters = {},
    stats = {},
}) {
    const { settings } = usePage().props;
    const [activeTab, setActiveTab] = useState('templates');
    const [search, setSearch] = useState(filters?.search || '');
    const [courseType, setCourseType] = useState(filters?.course_type || '');
    const [layoutStyle, setLayoutStyle] = useState(filters?.layout_style || '');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const applyFilter = (overrides = {}) => {
        router.get('/admin/lms/certificates', {
            search: overrides.search ?? search,
            course_type: overrides.course_type ?? courseType,
            layout_style: overrides.layout_style ?? layoutStyle,
        }, { preserveState: true, replace: true });
    };

    const handleSetDefault = (id) => {
        router.patch(`/admin/lms/certificates/templates/${id}/default`, {}, { preserveScroll: true });
    };

    const handleDeleteTemplate = (tpl) => {
        askConfirm({
            title: 'Delete Certificate Template',
            message: `Delete certificate template "${tpl.name}"? Courses or certificates using it will fall back to the default template.`,
            confirmLabel: 'Delete Template',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/certificates/templates/${tpl.route_key}`, { preserveScroll: true }),
        });
    };

    const templateList = templates?.data || [];
    const paginationLinks = templates?.links || [];

    return (
        <AdminLayout>
            <Head title={pageTitle('Certificate Templates & Issued Credentials — Admin', settings)} />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Award size={24} style={{ color: 'var(--accent-gold)' }} /> Certificates &amp; 100+ Template Studio
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                        Browse, edit, and customize certificate templates mapped by course type, and view or print issued student credentials.
                    </p>
                </div>

                <Link href="/admin/lms/certificates/create" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Plus size={15} /> Create Custom Template
                </Link>
            </div>

            {/* KPI Summary Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Templates</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, marginTop: '0.2rem' }}>{stats.totalTemplates ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Active Templates</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>{stats.activeTemplates ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Issued Student Certificates</div>
                    <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.2rem' }}>{stats.totalIssued ?? issuedCertificates.length}</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                <button
                    type="button"
                    onClick={() => setActiveTab('templates')}
                    className={`btn ${activeTab === 'templates' ? 'btn-primary' : 'btn-secondary'}`}
                >
                    Certificate Templates ({stats.totalTemplates ?? templateList.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('issued')}
                    className={`btn ${activeTab === 'issued' ? 'btn-primary' : 'btn-secondary'}`}
                >
                    Issued Certificates ({issuedCertificates.length})
                </button>
            </div>

            {activeTab === 'templates' ? (
                <>
                    {/* Filter Bar */}
                    <form
                        onSubmit={e => { e.preventDefault(); applyFilter(); }}
                        className="card"
                        style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.75rem', alignItems: 'center' }}
                    >
                        <div style={{ position: 'relative' }}>
                            <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                            <input
                                type="text"
                                className="form-control"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search template name..."
                                style={{ paddingLeft: '2.2rem', width: '100%' }}
                            />
                        </div>

                        <select
                            className="form-control"
                            value={courseType}
                            onChange={e => {
                                setCourseType(e.target.value);
                                applyFilter({ course_type: e.target.value });
                            }}
                        >
                            <option value="">All Course Types</option>
                            {courseTypes.map(ct => (
                                <option key={ct} value={ct}>{ct}</option>
                            ))}
                        </select>

                        <select
                            className="form-control"
                            value={layoutStyle}
                            onChange={e => {
                                setLayoutStyle(e.target.value);
                                applyFilter({ layout_style: e.target.value });
                            }}
                        >
                            <option value="">All Layout Presets</option>
                            {layoutStyles.map(ls => (
                                <option key={ls} value={ls}>{ls.replace(/_/g, ' ')}</option>
                            ))}
                        </select>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button type="submit" className="btn btn-primary btn-small" style={{ flex: 1 }}>Filter</button>
                            <button
                                type="button"
                                className="btn btn-secondary btn-small"
                                onClick={() => {
                                    setSearch('');
                                    setCourseType('');
                                    setLayoutStyle('');
                                    applyFilter({ search: '', course_type: '', layout_style: '' });
                                }}
                            >
                                Reset
                            </button>
                        </div>
                    </form>

                    {/* Templates Gallery Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1.25rem' }}>
                        {templateList.map(tpl => (
                            <div key={tpl.id} className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', border: tpl.is_default ? '1.5px solid var(--accent-gold)' : '1px solid var(--border-color)' }}>
                                <CertificateRenderer
                                    template={tpl}
                                    compact={true}
                                    studentName="Alex Rivera"
                                    courseTitle={tpl.course_type === 'All' ? 'Full Stack Software Development' : tpl.course_type}
                                    courseCategory={tpl.course_type}
                                />

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                                            {tpl.name}
                                            {tpl.is_default && (
                                                <span className="badge badge-success" style={{ fontSize: '0.68rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                                                    <Star size={10} /> Default
                                                </span>
                                            )}
                                            {!tpl.is_active && (
                                                <span className="badge badge-warning" style={{ fontSize: '0.68rem' }}>Inactive</span>
                                            )}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                            Course Type: <strong>{tpl.course_type}</strong> • Preset: {tpl.layout_style?.replace(/_/g, ' ')}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                                    <Link href={`/admin/lms/certificates/templates/${tpl.route_key}/edit`} className="btn btn-primary btn-small" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
                                        <Edit3 size={13} /> Customize
                                    </Link>
                                    <Link href={`/admin/lms/certificates/create?clone_id=${tpl.route_key}`} className="btn btn-secondary btn-small" title="Duplicate Template" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <Copy size={13} /> Clone
                                    </Link>
                                    {!tpl.is_default && (
                                        <button type="button" onClick={() => handleSetDefault(tpl.route_key)} className="btn btn-secondary btn-small" title="Set as Default" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <CheckCircle2 size={13} /> Default
                                        </button>
                                    )}
                                    <button type="button" onClick={() => handleDeleteTemplate(tpl)} className="btn btn-danger btn-small" title="Delete Template">
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    {paginationLinks.length > 3 && (
                        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.4rem', marginTop: '1.75rem' }}>
                            {paginationLinks.map((link, idx) => {
                                const label = String(link.label || '')
                                    .replace(/&laquo;/g, '«')
                                    .replace(/&raquo;/g, '»');
                                if (!link.url) {
                                    return (
                                        <span key={idx} className="btn btn-secondary btn-small" style={{ opacity: 0.45, cursor: 'default' }}>
                                            {label}
                                        </span>
                                    );
                                }
                                return (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveScroll
                                        className={`btn btn-small ${link.active ? 'btn-primary' : 'btn-secondary'}`}
                                    >
                                        {label}
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    {issuedCertificates.length === 0 ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            No student certificates generated yet. Issue certificates from any student&apos;s profile page.
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Certificate &amp; Course</th>
                                        <th>Applied Template</th>
                                        <th>Credential ID</th>
                                        <th>Issued</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {issuedCertificates.map(cert => (
                                        <tr key={cert.id}>
                                            <td>
                                                <Link href={`/admin/lms/students/${cert.user_route_key || cert.user?.route_key}`} style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}>
                                                    {cert.user?.name || 'Student'}
                                                </Link>
                                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{cert.user?.email}</div>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 600 }}>{cert.title}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                    {cert.course?.title} ({cert.course?.category || 'General'})
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge badge-info">
                                                    {cert.resolved_template?.name || 'Default Heritage'}
                                                </span>
                                            </td>
                                            <td>
                                                <code style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>{cert.certificate_code}</code>
                                            </td>
                                            <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                                {cert.issued_at ? new Date(cert.issued_at).toLocaleDateString() : '—'}
                                            </td>
                                            <td>
                                                <div className="table-actions">
                                                    <Link href={`/admin/lms/certificates/${cert.route_key}/view`} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Eye size={13} /> View / Print
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => askConfirm({
                                                            title: 'Revoke Certificate',
                                                            message: `Revoke certificate ${cert.certificate_code}? The student will no longer be able to verify or download it.`,
                                                            confirmLabel: 'Revoke Certificate',
                                                            tone: 'danger',
                                                            onConfirm: () => router.delete(`/admin/lms/certificates/${cert.route_key}`, { preserveScroll: true }),
                                                        })}
                                                        className="btn btn-danger btn-small"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
