import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import CertificateRenderer from '@/Components/CertificateRenderer';
import { pageTitle } from '@/lib/branding';
import {
    ArrowLeft, Award, BookOpen, CheckCircle2, Clock, CreditCard, Download, Edit3,
    ExternalLink, Eye, FileText, FolderGit2, Mail, Phone, Plus, Save,
    Trash2, UserCheck, X
} from 'lucide-react';

function safeExternalUrl(url) {
    if (!url || typeof url !== 'string') return null;
    const trimmed = url.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}

export default function StudentShow({
    student,
    materials = [],
    courses = [],
    certificateTemplates = [],
    payments = [],
    stats = {},
    linkedInquiries = [],
    pendingInquiry = null,
}) {
    const enrollments = student?.enrollments || [];
    const submissions = student?.assignment_submissions || [];
    const projects = student?.student_projects || [];
    const certificates = student?.certificates || [];

    const enrolledCourseIds = enrollments.map(e => e.course_id);
    const unassignedCourses = courses.filter(c => !enrolledCourseIds.includes(c.id));
    const { askConfirm, confirmModal } = useConfirmDialog();

    const [assignCourseId, setAssignCourseId] = useState(
        pendingInquiry?.course_id && !enrolledCourseIds.includes(pendingInquiry.course_id)
            ? String(pendingInquiry.course_id)
            : (unassignedCourses[0]?.id ? String(unassignedCourses[0].id) : '')
    );

    const [progressEdits, setProgressEdits] = useState(() => {
        const map = {};
        enrollments.forEach(e => {
            map[e.id] = {
                completed_lessons: e.completed_lessons ?? 0,
                status: e.status || 'active',
            };
        });
        return map;
    });

    const resolveDefaultTemplateId = (courseId) => {
        const course = courses.find(c => String(c.id) === String(courseId));
        if (course?.certificate_template_id) return String(course.certificate_template_id);
        if (course?.category) {
            const catMatch = certificateTemplates.find(
                t => String(t.course_type || '').toLowerCase() === String(course.category).toLowerCase()
            );
            if (catMatch) return String(catMatch.id);
        }
        const def = certificateTemplates.find(t => t.is_default) || certificateTemplates[0];
        return def ? String(def.id) : '';
    };

    const initialCourseId = enrolledCourseIds[0] || courses[0]?.id || '';
    const [certModalOpen, setCertModalOpen] = useState(false);
    const [certCourseId, setCertCourseId] = useState(initialCourseId);
    const [certTemplateId, setCertTemplateId] = useState(() => resolveDefaultTemplateId(initialCourseId));
    const [certTitle, setCertTitle] = useState('');
    const [certCustomData, setCertCustomData] = useState({
        badge_label: '',
        heading_text: '',
        signatory_1_name: '',
        signatory_2_name: '',
        footer_note: '',
    });

    const handleCertCourseChange = (newCourseId) => {
        setCertCourseId(newCourseId);
        setCertTemplateId(resolveDefaultTemplateId(newCourseId));
    };

    const handleAssignCourse = (e) => {
        e.preventDefault();
        if (!assignCourseId) return;
        router.post(`/admin/lms/students/${student.route_key}/enroll`, {
            course_id: assignCourseId,
            inquiry_id: pendingInquiry?.id || undefined,
        }, { preserveScroll: true });
    };

    const handleQuickApproveInquiry = () => {
        if (!pendingInquiry?.course_id) return;
        router.post(`/admin/lms/students/${student.route_key}/enroll`, {
            course_id: pendingInquiry.course_id,
            inquiry_id: pendingInquiry.id,
        }, { preserveScroll: true });
    };

    const handleSaveEnrollmentProgress = (enrollmentId, enrollmentKey) => {
        const edit = progressEdits[enrollmentId];
        if (!edit) return;
        router.patch(`/admin/lms/enrollments/${enrollmentKey}`, edit, { preserveScroll: true });
    };

    const handleUnenroll = (enrollmentKey, title) => {
        askConfirm({
            title: 'Unenroll Student',
            message: `Unenroll ${student.name} from "${title}"? Their access to materials and assignments in that course will stop immediately.`,
            confirmLabel: 'Unenroll Student',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/enrollments/${enrollmentKey}`, { preserveScroll: true }),
        });
    };

    const handleIssueCertificate = (e) => {
        e.preventDefault();
        if (!certCourseId) return;
        router.post(`/admin/lms/students/${student.route_key}/certificate`, {
            course_id: certCourseId,
            certificate_template_id: certTemplateId || undefined,
            title: certTitle,
            custom_data: certCustomData,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setCertModalOpen(false);
                setCertTitle('');
                setCertCustomData({ badge_label: '', heading_text: '', signatory_1_name: '', signatory_2_name: '', footer_note: '' });
            },
        });
    };

    const handleDeleteStudent = () => {
        askConfirm({
            title: 'Delete Student Account',
            message: `Delete student account "${student.name}"? This action cannot be undone.`,
            confirmLabel: 'Delete Account',
            tone: 'danger',
            onConfirm: () => router.delete(`/admin/lms/students/${student.route_key}`),
        });
    };

    const { settings } = usePage().props;
    const safeGithub = safeExternalUrl(student?.github_url);
    const safeLinkedin = safeExternalUrl(student?.linkedin_url);

    return (
        <AdminLayout>
            <Head title={pageTitle(`${student?.name} — Student Progress — Admin`, settings)} />

            {/* Top Header */}
            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-gold)', marginBottom: '0.2rem' }}>
                        Student Profile &amp; Progress Report
                    </div>
                    <h1 style={{ fontSize: '1.7rem', fontWeight: 800, margin: 0 }}>{student.name}</h1>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Mail size={13} /> {student.email}</span>
                        {student.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Phone size={13} /> {student.phone}</span>}
                        <span>• {student.cohort || 'No Cohort'}</span>
                        <span>• {student.target_role || 'Student'}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <AdminBackButton
                        href="/admin/lms/students"
                        label="All Students"
                        isDirty={Boolean(certModalOpen && (certTitle.trim() !== '' || Object.values(certCustomData).some(Boolean)))}
                        style={{ marginBottom: 0 }}
                    />
                    <Link href={`/admin/lms/students/${student.route_key}/edit`} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Edit3 size={14} /> Edit Student
                    </Link>
                    <button type="button" onClick={() => setCertModalOpen(true)} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Award size={14} /> Issue Certificate
                    </button>
                    <button type="button" onClick={handleDeleteStudent} className="btn btn-danger btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Trash2 size={14} /> Delete
                    </button>
                </div>
            </div>

            {/* Pending Admissions Inquiry Action Banner */}
            {pendingInquiry && (
                <div className="card" style={{ padding: '1.15rem 1.35rem', marginBottom: '1.5rem', border: '1px solid rgba(184,134,11,0.45)', background: 'rgba(184,134,11,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <UserCheck size={14} /> Open Admissions Inquiry #{pendingInquiry.id} Matches This Student
                        </div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                            {pendingInquiry.subject} {pendingInquiry.course?.title ? `— Requested: ${pendingInquiry.course.title}` : ''}
                        </div>
                    </div>
                    {pendingInquiry.course_id && (
                        <button type="button" onClick={handleQuickApproveInquiry} className="btn btn-primary btn-small">
                            Assign &quot;{pendingInquiry.course?.title}&quot; &amp; Mark Enrolled
                        </button>
                    )}
                </div>
            )}

            {/* Progress Summary KPI Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Enrolled Courses</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>{stats.enrolledCourses ?? enrollments.length}</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Avg Course Progress</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.2rem' }}>{stats.avgProgress ?? 0}%</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Materials Completed</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981', marginTop: '0.2rem' }}>{stats.completedMaterials ?? 0} / {stats.totalMaterials ?? 0}</div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Submissions &amp; Avg</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
                        {stats.submittedAssignments ?? 0}
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                            {stats.avgScore !== null && stats.avgScore !== undefined ? ` (${stats.avgScore}%)` : ''}
                        </span>
                    </div>
                </div>
                <div className="card" style={{ padding: '1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Projects &amp; Certs</div>
                    <div style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
                        {stats.projectsCount ?? 0} <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>/ {stats.certificatesCount ?? 0} certs</span>
                    </div>
                </div>
            </div>

            {/* Profile Info & Enrollment Assignment Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ padding: '1.35rem' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.85rem' }}>Profile &amp; Admissions History</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.86rem' }}>
                        <div><strong>Joined:</strong> {student.created_at ? new Date(student.created_at).toLocaleDateString() : '—'}</div>
                        <div><strong>Bio / Advisor Notes:</strong> {student.bio || <span style={{ color: 'var(--text-secondary)' }}>None recorded</span>}</div>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                            {safeGithub && (
                                <a href={safeGithub} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <ExternalLink size={13} /> GitHub
                                </a>
                            )}
                            {safeLinkedin && (
                                <a href={safeLinkedin} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <ExternalLink size={13} /> LinkedIn
                                </a>
                            )}
                        </div>
                        {linkedInquiries.length > 0 && (
                            <div style={{ marginTop: '0.65rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-color)' }}>
                                <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                                    Converted From Inquiries
                                </div>
                                {linkedInquiries.map(inq => (
                                    <div key={inq.id} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        • #{inq.id}: {inq.subject} {inq.course?.title ? `(${inq.course.title})` : ''}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Assign New Course Box */}
                <div className="card" style={{ padding: '1.35rem' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.65rem' }}>Assign Course Enrollment</h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 1rem' }}>
                        Grant access to an additional program. Enrolled students immediately see that course&apos;s materials and assignments in their portal.
                    </p>
                    {unassignedCourses.length === 0 ? (
                        <div style={{ fontSize: '0.84rem', color: '#10b981', fontWeight: 600 }}>
                            This student is already enrolled in all available courses.
                        </div>
                    ) : (
                        <form onSubmit={handleAssignCourse} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                            <select
                                className="form-control"
                                style={{ flex: 1, minWidth: '210px' }}
                                value={assignCourseId}
                                onChange={e => setAssignCourseId(e.target.value)}
                                required
                            >
                                <option value="">Select course...</option>
                                {unassignedCourses.map(c => (
                                    <option key={c.id} value={c.id}>{c.title}</option>
                                ))}
                            </select>
                            <button type="submit" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                <Plus size={15} /> Assign Course
                            </button>
                        </form>
                    )}

                    {/* Issued Certificates Summary */}
                    {certificates.length > 0 && (
                        <div style={{ marginTop: '1.15rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-color)' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
                                Issued Certificates ({certificates.length})
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                                {certificates.map(cert => (
                                    <span key={cert.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.76rem', padding: '0.32rem 0.7rem', borderRadius: '99px', background: 'rgba(16,185,129,0.12)', color: '#10b981', fontWeight: 700 }}>
                                        <Award size={12} /> {cert.course?.title}: {cert.certificate_code}
                                        <Link
                                            href={`/admin/lms/certificates/${cert.route_key}/view`}
                                            title="View & Print Certificate"
                                            style={{ color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', textDecoration: 'none', marginLeft: '0.25rem' }}
                                        >
                                            <Eye size={13} /> View
                                        </Link>
                                        <button
                                            type="button"
                                            title="Revoke Certificate"
                                            onClick={() => router.delete(`/admin/lms/certificates/${cert.route_key}`, { preserveScroll: true })}
                                            style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', display: 'flex', padding: 0 }}
                                        >
                                            <X size={13} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Course Enrollments & Lesson Progress Manager */}
            <div className="card" style={{ padding: '1.35rem', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <BookOpen size={18} style={{ color: 'var(--accent-gold)' }} /> Course Progress &amp; Lesson Tracking ({enrollments.length})
                </h2>

                {enrollments.length === 0 ? (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                        No courses assigned yet. Use &quot;Assign Course Enrollment&quot; above to enroll this student.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1rem' }}>
                        {enrollments.map(en => {
                            const totalLessons = en.course?.total_lessons || 24;
                            const edit = progressEdits[en.id] || { completed_lessons: en.completed_lessons, status: en.status };
                            return (
                                <div key={en.id} style={{ padding: '1rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <div>
                                            <strong style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>{en.course?.title}</strong>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                {en.course?.category} • Enrolled {en.enrolled_at ? new Date(en.enrolled_at).toLocaleDateString() : ''}
                                            </div>
                                        </div>
                                        <span className={`badge ${en.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                                            {en.status}
                                        </span>
                                    </div>

                                    <div style={{ margin: '0.65rem 0' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                                            <span>{en.completed_lessons} / {totalLessons} Lessons • Materials: {en.completed_materials ?? 0}/{en.total_materials ?? 0}</span>
                                            <span style={{ color: 'var(--accent-gold)' }}>{en.progress_percent}%</span>
                                        </div>
                                        <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
                                            <div style={{ width: `${en.progress_percent}%`, height: '100%', background: 'var(--brand-gradient, var(--accent-gold))' }} />
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                                        <input
                                            type="number"
                                            min="0"
                                            max={totalLessons}
                                            className="form-control"
                                            style={{ width: '88px' }}
                                            value={edit.completed_lessons}
                                            onChange={e => setProgressEdits({
                                                ...progressEdits,
                                                [en.id]: { ...edit, completed_lessons: e.target.value },
                                            })}
                                        />
                                        <select
                                            className="form-control"
                                            style={{ width: '125px' }}
                                            value={edit.status}
                                            onChange={e => setProgressEdits({
                                                ...progressEdits,
                                                [en.id]: { ...edit, status: e.target.value },
                                            })}
                                        >
                                            <option value="active">Active</option>
                                            <option value="completed">Completed</option>
                                            <option value="paused">Paused</option>
                                        </select>
                                        <button type="button" onClick={() => handleSaveEnrollmentProgress(en.id, en.route_key)} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                            <Save size={13} /> Save
                                        </button>
                                        <button type="button" onClick={() => handleUnenroll(en.route_key, en.course?.title)} className="btn btn-danger btn-small" title="Unenroll">
                                            Unenroll
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Materials Progress & Assignment Submissions Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
                {/* Course Materials Progress */}
                <div className="card" style={{ padding: '1.35rem' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <FileText size={17} style={{ color: 'var(--accent-gold)' }} /> Assigned Materials Progress ({stats.completedMaterials ?? 0}/{materials.length})
                    </h2>
                    {materials.length === 0 ? (
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>No study materials for currently enrolled courses.</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxHeight: '340px', overflowY: 'auto' }}>
                            {materials.map(m => (
                                <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', padding: '0.65rem 0.85rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-primary)' }}>{m.title}</div>
                                        <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                                            {m.course?.title} • {m.topic} • {m.delivery_mode || 'url'}
                                        </div>
                                    </div>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.74rem', fontWeight: 700, color: m.is_completed ? '#10b981' : 'var(--text-secondary)', flexShrink: 0 }}>
                                        {m.is_completed ? <><CheckCircle2 size={14} /> Completed</> : <><Clock size={14} /> Pending</>}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Assignment Submissions */}
                <div className="card" style={{ padding: '1.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>Assignment Submissions ({submissions.length})</h2>
                        <Link href="/admin/lms/assignments" className="btn btn-secondary btn-small">Open Grading Queue</Link>
                    </div>
                    {submissions.length === 0 ? (
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>No assignment solutions submitted yet.</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '340px', overflowY: 'auto' }}>
                            {submissions.map(sub => {
                                const safeSubUrl = safeExternalUrl(sub.submission_url);
                                return (
                                    <div key={sub.id} style={{ padding: '0.75rem 0.9rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                            <strong style={{ fontSize: '0.86rem' }}>{sub.assignment?.title || 'Assignment'}</strong>
                                            <span className={`badge ${sub.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>
                                                {sub.status === 'graded'
                                                    ? `Score: ${sub.score}/${sub.assignment?.max_score ?? 100}`
                                                    : 'Submitted'}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                            {sub.assignment?.course?.title} • {sub.submitted_at ? new Date(sub.submitted_at).toLocaleDateString() : ''}
                                        </div>
                                        {sub.feedback && (
                                            <div style={{ fontSize: '0.78rem', color: 'var(--text-primary)', marginTop: '0.35rem' }}>
                                                <strong>Feedback:</strong> {sub.feedback}
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                                            {safeSubUrl && (
                                                <a href={safeSubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.73rem' }}>
                                                    <ExternalLink size={12} /> Open URL
                                                </a>
                                            )}
                                            {sub.has_file && (
                                                <a href={`/admin/lms/submissions/${sub.route_key}/download`} className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.73rem' }}>
                                                    <Download size={12} /> {sub.submission_file_name || 'Download File'}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Student Projects */}
            <div className="card" style={{ padding: '1.35rem' }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.85rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <FolderGit2 size={17} style={{ color: 'var(--accent-gold)' }} /> Student Portfolio Projects ({projects.length})
                </h2>
                {projects.length === 0 ? (
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>No portfolio projects created by this student yet.</div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.9rem' }}>
                        {projects.map(p => {
                            const repo = safeExternalUrl(p.repo_url);
                            const live = safeExternalUrl(p.live_url);
                            return (
                                <div key={p.id} style={{ padding: '0.9rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                        <strong style={{ fontSize: '0.9rem' }}>{p.title}</strong>
                                        <span className={`badge ${p.status === 'approved' ? 'badge-success' : 'badge-warning'}`}>
                                            {p.status} ({p.progress_percent}%)
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.35rem 0 0.55rem' }}>{p.summary}</p>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {repo && <a href={repo} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small">Repo</a>}
                                        {live && <a href={live} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-small">Live Demo</a>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Student Payment History */}
            <div className="card" style={{ padding: '1.35rem', marginTop: '1.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '0.85rem' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <CreditCard size={17} style={{ color: 'var(--accent-gold)' }} /> Student Payment History ({payments.length})
                    </h2>
                    <Link href="/admin/lms/payments" className="btn btn-secondary btn-small">Open Full Payments Ledger</Link>
                </div>
                {payments.length === 0 ? (
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>No payment records for this student yet.</div>
                ) : (
                    <div style={{ overflowX: 'auto', width: '100%' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Receipt</th>
                                    <th>Course</th>
                                    <th>Gateway / Ref</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map(pay => (
                                    <tr key={pay.id}>
                                        <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', fontWeight: 700 }}>{pay.receipt_number}</td>
                                        <td style={{ fontWeight: 600 }}>{pay.course?.title}</td>
                                        <td style={{ fontSize: '0.8rem' }}>{pay.payment_method_label || pay.gateway} ({pay.gateway_payment_id || pay.offline_reference || '—'})</td>
                                        <td style={{ fontWeight: 700 }}>{pay.currency} {Number(pay.amount).toLocaleString()}</td>
                                        <td>
                                            <span className={`badge ${pay.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                                                {pay.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Issue / Generate Certificate Studio Modal */}
            {certModalOpen && (() => {
                const selectedCourseObj = courses.find(c => String(c.id) === String(certCourseId));
                const selectedTemplateObj = certificateTemplates.find(t => String(t.id) === String(certTemplateId)) || certificateTemplates[0] || null;

                return (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', overflowY: 'auto' }}>
                        <form onSubmit={handleIssueCertificate} className="card" style={{ maxWidth: '1040px', width: '100%', padding: '1.5rem', maxHeight: '92vh', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <div>
                                    <h3 style={{ margin: 0, fontWeight: 800 }}>Generate &amp; Customize Certificate for {student.name}</h3>
                                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        Templates auto-select by course type. Adjust template selection or override fields below before issuing.
                                    </p>
                                </div>
                                <button type="button" onClick={() => setCertModalOpen(false)} className="btn btn-secondary btn-small">
                                    <X size={15} />
                                </button>
                            </div>

                            <div className="c2w-template-customizer-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 370px) 1fr', gap: '1.25rem', alignItems: 'start' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    <div>
                                        <label className="form-label">Course *</label>
                                        <select className="form-control" value={certCourseId} onChange={e => handleCertCourseChange(e.target.value)} required>
                                            {courses.map(c => <option key={c.id} value={c.id}>{c.title} ({c.category})</option>)}
                                        </select>
                                    </div>

                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                            <label className="form-label" style={{ margin: 0 }}>Certificate Template</label>
                                            {selectedTemplateObj?.route_key && (
                                                <Link href={`/admin/lms/certificates/templates/${selectedTemplateObj.route_key}/edit`} style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
                                                    Edit Template Settings &rarr;
                                                </Link>
                                            )}
                                        </div>
                                        <select className="form-control" value={certTemplateId} onChange={e => setCertTemplateId(e.target.value)}>
                                            {certificateTemplates.map(tpl => (
                                                <option key={tpl.id} value={tpl.id}>
                                                    {tpl.name} [{tpl.course_type}]
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="form-label">Certificate Title (Optional)</label>
                                        <input type="text" className="form-control" value={certTitle} onChange={e => setCertTitle(e.target.value)} placeholder="Defaults to Course — Verified Completion" />
                                    </div>

                                    <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                                        <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
                                            Per-Certificate Overrides (Optional)
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                                            <input type="text" className="form-control" placeholder="Override Heading (e.g. Honors Certificate)" value={certCustomData.heading_text} onChange={e => setCertCustomData({ ...certCustomData, heading_text: e.target.value })} />
                                            <input type="text" className="form-control" placeholder="Override Badge Label" value={certCustomData.badge_label} onChange={e => setCertCustomData({ ...certCustomData, badge_label: e.target.value })} />
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                                                <input type="text" className="form-control" placeholder="Signatory 1" value={certCustomData.signatory_1_name} onChange={e => setCertCustomData({ ...certCustomData, signatory_1_name: e.target.value })} />
                                                <input type="text" className="form-control" placeholder="Signatory 2" value={certCustomData.signatory_2_name} onChange={e => setCertCustomData({ ...certCustomData, signatory_2_name: e.target.value })} />
                                            </div>
                                            <input type="text" className="form-control" placeholder="Override Footer Note" value={certCustomData.footer_note} onChange={e => setCertCustomData({ ...certCustomData, footer_note: e.target.value })} />
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.4rem' }}>
                                        <button type="button" onClick={() => setCertModalOpen(false)} className="btn btn-secondary btn-small">Cancel</button>
                                        <button type="submit" className="btn btn-primary btn-small">Generate &amp; Issue Certificate</button>
                                    </div>
                                </div>

                                {/* Live Preview of Certificate While Generating */}
                                <div>
                                    <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
                                        Live Certificate Preview
                                    </div>
                                    <CertificateRenderer
                                        template={selectedTemplateObj}
                                        certificate={{
                                            title: certTitle || (selectedCourseObj?.title ? `${selectedCourseObj.title} — Verified Completion` : 'Verified Completion'),
                                            certificate_code: 'C2W-PREVIEW-ID',
                                            custom_data: certCustomData,
                                        }}
                                        studentName={student.name}
                                        cohort={student.cohort}
                                        courseTitle={selectedCourseObj?.title}
                                        courseCategory={selectedCourseObj?.category}
                                        courseDuration={selectedCourseObj?.duration || '24 Weeks'}
                                    />
                                </div>
                            </div>
                        </form>
                    </div>
                );
            })()}
            {confirmModal}
        </AdminLayout>
    );
}
