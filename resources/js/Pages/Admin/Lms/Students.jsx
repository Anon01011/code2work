import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { pageTitle } from '@/lib/branding';
import {
    ArrowRight, BookOpen, Edit3, Eye, Inbox, Mail, Phone,
    Search, Trash2, UserCheck, UserPlus, Users
} from 'lucide-react';

export default function Students({
    students = [],
    courses = [],
    pendingInquiries = [],
    existingStudentsByEmail = {},
    stats = {},
    filters = {},
}) {
    const { settings } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'all');
    const { askConfirm, confirmModal } = useConfirmDialog();

    const applyFilter = (nextStatus = statusFilter) => {
        router.get('/admin/lms/students', {
            search: search.trim(),
            status: nextStatus,
        }, { preserveState: true, replace: true });
    };

    const handleDeleteStudent = (student) => {
        askConfirm({
            title: 'Delete Student Account',
            message: `Delete student account "${student.name}" (${student.email})? This will remove their enrollments, submissions, and certificates.`,
            confirmLabel: 'Delete Student',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/students/${student.route_key}`, { preserveScroll: true }),
        });
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Students & Enrollments — Admin', settings)} />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0 }}>Students &amp; Enrollments</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                        Manage student accounts, convert admissions inquiries into enrollments, and inspect course progress.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                    <Link href="/admin/inquiries" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Inbox size={15} /> Inquiries Inbox ({stats.pendingInquiries ?? pendingInquiries.length})
                    </Link>
                    <Link href="/admin/lms/students/create" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <UserPlus size={15} /> New Student / Enroll
                    </Link>
                </div>
            </div>

            {/* Summary KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Total Students</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{stats.totalStudents ?? students.length}</div>
                </div>
                <div className="card" style={{ padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Enrolled Active</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981', marginTop: '0.25rem' }}>{stats.enrolledStudents ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Awaiting Course Assignment</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.25rem' }}>{stats.unassignedStudents ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Open Inquiries to Enroll</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#3b82f6', marginTop: '0.25rem' }}>{stats.pendingInquiries ?? pendingInquiries.length}</div>
                </div>
            </div>

            {/* Pending Admissions Inquiries Queue */}
            {pendingInquiries.length > 0 && (
                <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid rgba(184,134,11,0.35)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.02rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                <UserCheck size={17} style={{ color: 'var(--accent-gold)' }} /> Pending Student Inquiries Ready to Enroll ({pendingInquiries.length})
                            </h2>
                            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                Proceed from any inquiry below to create a student account (or select their existing account) and assign their requested course enrollment.
                            </p>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '0.75rem' }}>
                        {pendingInquiries.slice(0, 6).map(inq => {
                            const existing = existingStudentsByEmail[(inq.email || '').toLowerCase()];
                            const targetHref = existing
                                ? `/admin/lms/students/${existing.route_key}?inquiry_id=${inq.route_key}`
                                : `/admin/lms/students/create?inquiry_id=${inq.route_key}`;

                            return (
                                <div key={inq.id} style={{
                                    padding: '0.85rem 1rem',
                                    borderRadius: '10px',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    gap: '0.55rem',
                                }}>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{inq.name}</strong>
                                            <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '99px', background: 'rgba(184,134,11,0.14)', color: 'var(--accent-gold)' }}>
                                                {inq.course?.title || 'General Inquiry'}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.2rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={11} /> {inq.email}</span>
                                            {inq.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><Phone size={11} /> {inq.phone}</span>}
                                        </div>
                                        <div style={{ fontSize: '0.77rem', color: 'var(--text-secondary)', marginTop: '0.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {inq.subject}
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ fontSize: '0.7rem', color: existing ? '#10b981' : 'var(--text-secondary)', fontWeight: 600 }}>
                                            {existing ? 'Existing student account found' : 'New student'}
                                        </span>
                                        <Link href={targetHref} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem' }}>
                                            {existing ? 'Assign Course' : 'Create & Enroll'} <ArrowRight size={13} />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Search & Status Filters */}
            <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
                <form
                    onSubmit={e => { e.preventDefault(); applyFilter(statusFilter); }}
                    style={{ display: 'flex', gap: '0.5rem', flex: 1, minWidth: '260px', maxWidth: '480px' }}
                >
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            className="form-control"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search name, email, phone, cohort, target role..."
                            style={{ paddingLeft: '2.2rem', width: '100%' }}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-small">Search</button>
                </form>

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {[
                        { value: 'all', label: 'All Students' },
                        { value: 'enrolled', label: 'Enrolled' },
                        { value: 'unassigned', label: 'Unassigned' },
                    ].map(tab => (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => { setStatusFilter(tab.value); applyFilter(tab.value); }}
                            className={`btn btn-small ${statusFilter === tab.value ? 'btn-primary' : 'btn-secondary'}`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Students Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {students.length === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <Users size={36} style={{ opacity: 0.4, marginBottom: '0.6rem' }} />
                        <p style={{ margin: '0 0 1rem' }}>No students match your current search or filter.</p>
                        <Link href="/admin/lms/students/create" className="btn btn-primary btn-small">
                            + Create First Student
                        </Link>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Cohort &amp; Track</th>
                                    <th>Enrolled Courses</th>
                                    <th>Avg Progress</th>
                                    <th>Activity</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map(student => {
                                    const enrollments = student.enrollments || [];
                                    const avgProgress = student.avg_progress ?? 0;

                                    return (
                                        <tr key={student.id}>
                                            <td>
                                                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                                                    <Link href={`/admin/lms/students/${student.route_key}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                                        {student.name}
                                                    </Link>
                                                </div>
                                                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{student.email}</div>
                                                {student.phone && (
                                                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{student.phone}</div>
                                                )}
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{student.cohort || 'Unassigned Cohort'}</div>
                                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{student.target_role || 'Student'}</div>
                                            </td>
                                            <td>
                                                {enrollments.length === 0 ? (
                                                    <span className="badge badge-warning">No Courses Assigned</span>
                                                ) : (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                                        {enrollments.map(en => (
                                                            <div key={en.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', fontWeight: 600 }}>
                                                                <BookOpen size={12} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                                                                <span>{en.course?.title}</span>
                                                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>({en.progress_percent}%)</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ minWidth: '130px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                                                    <span>{avgProgress}%</span>
                                                    <span style={{ color: 'var(--text-secondary)' }}>{enrollments.length} course{enrollments.length === 1 ? '' : 's'}</span>
                                                </div>
                                                <div style={{ height: '7px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
                                                    <div style={{
                                                        width: `${avgProgress}%`,
                                                        height: '100%',
                                                        background: avgProgress >= 100 ? '#10b981' : 'var(--brand-gradient, var(--accent-gold))',
                                                    }} />
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                                                    <div>Submissions: <strong>{student.assignment_submissions_count ?? 0}</strong></div>
                                                    <div>Projects: <strong>{student.student_projects_count ?? 0}</strong> • Certs: <strong>{student.certificates_count ?? 0}</strong></div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="table-actions">
                                                    <Link href={`/admin/lms/students/${student.route_key}`} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Eye size={13} /> View
                                                    </Link>
                                                    <Link href={`/admin/lms/students/${student.route_key}/edit`} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Edit3 size={13} /> Edit
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteStudent(student)}
                                                        className="btn btn-danger btn-small"
                                                        title="Delete Student"
                                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {confirmModal}
        </AdminLayout>
    );
}
