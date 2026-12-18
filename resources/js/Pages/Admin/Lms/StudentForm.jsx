import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { pageTitle } from '@/lib/branding';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Mail, RefreshCw, ShieldCheck, UserCheck, UserPlus } from 'lucide-react';

function generateStrongPassword() {
    if (typeof window === 'undefined' || !window.crypto?.getRandomValues) {
        return '';
    }
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnopqrstuvwxyz';
    const digits = '23456789';
    const symbols = '!@#$%^&*';
    const all = upper + lower + digits + symbols;
    const rand = (len) => {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return arr[0] % len;
    };
    const required = [
        upper[rand(upper.length)],
        lower[rand(lower.length)],
        digits[rand(digits.length)],
        symbols[rand(symbols.length)],
    ];
    while (required.length < 14) {
        required.push(all[rand(all.length)]);
    }
    for (let i = required.length - 1; i > 0; i--) {
        const j = rand(i + 1);
        [required[i], required[j]] = [required[j], required[i]];
    }
    return required.join('');
}

function getPasswordChecks(password = '', email = '') {
    const pwd = String(password || '');
    const lowerPwd = pwd.toLowerCase();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const localPart = cleanEmail.includes('@') ? cleanEmail.split('@')[0] : cleanEmail;
    const matchesEmail = cleanEmail !== '' && (
        lowerPwd === cleanEmail ||
        lowerPwd.includes(cleanEmail) ||
        (localPart.length >= 4 && lowerPwd.includes(localPart))
    );
    return {
        length: pwd.length >= 8,
        mixedCase: /[A-Z]/.test(pwd) && /[a-z]/.test(pwd),
        number: /\d/.test(pwd),
        symbol: /[^A-Za-z0-9\s]/.test(pwd),
        notEmail: pwd.length > 0 && !matchesEmail,
    };
}

export default function StudentForm({
    student = null,
    isEdit = false,
    courses = [],
    inquiry = null,
    existingStudent = null,
    pendingInquiries = [],
}) {
    const initialCourseIds = isEdit
        ? (student?.enrollments || []).map(e => e.course_id)
        : (inquiry?.course_id ? [inquiry.course_id] : []);

    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, put, processing, errors } = useForm({
        name: isEdit ? (student?.name || '') : (inquiry?.name || ''),
        email: isEdit ? (student?.email || '') : (inquiry?.email || ''),
        phone: isEdit ? (student?.phone || '') : (inquiry?.phone || ''),
        password: '',
        cohort: isEdit ? (student?.cohort || '') : `Cohort ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`,
        target_role: isEdit ? (student?.target_role || 'Full Stack Developer') : 'Full Stack Developer',
        bio: isEdit ? (student?.bio || '') : '',
        github_url: isEdit ? (student?.github_url || '') : '',
        linkedin_url: isEdit ? (student?.linkedin_url || '') : '',
        course_ids: initialCourseIds,
        sync_enrollments: isEdit ? true : undefined,
        inquiry_id: isEdit ? '' : (inquiry?.id ? String(inquiry.id) : ''),
    });

    const toggleCourse = (courseId) => {
        const exists = data.course_ids.includes(courseId);
        setData(
            'course_ids',
            exists ? data.course_ids.filter(id => id !== courseId) : [...data.course_ids, courseId]
        );
    };

    const handleSelectInquiry = (selectedId) => {
        const chosen = pendingInquiries.find(i => String(i.id) === String(selectedId));
        if (!chosen) {
            setData('inquiry_id', '');
            return;
        }
        setData(prev => ({
            ...prev,
            inquiry_id: String(chosen.id),
            name: chosen.name || prev.name,
            email: chosen.email || prev.email,
            phone: chosen.phone || prev.phone,
            course_ids: chosen.course_id
                ? Array.from(new Set([...(prev.course_ids || []), chosen.course_id]))
                : prev.course_ids,
        }));
    };

    const handleGeneratePassword = () => {
        const pwd = generateStrongPassword();
        if (!pwd) return;
        setShowPassword(true);
        setData('password', pwd);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(`/admin/lms/students/${student.id}`);
        } else {
            post('/admin/lms/students');
        }
    };

    const { settings } = usePage().props;
    const selectedInquiry = inquiry || pendingInquiries.find(i => String(i.id) === String(data.inquiry_id));

    return (
        <AdminLayout>
            <Head title={pageTitle(isEdit ? `Edit Student: ${student?.name}` : 'Create & Enroll Student', settings)} />

            <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <UserPlus size={22} style={{ color: 'var(--accent-gold)' }} />
                        {isEdit ? `Edit Student: ${student?.name}` : 'Create Student & Assign Enrollment'}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                        {isEdit
                            ? 'Update student profile details, reset credentials if needed, and manage assigned course enrollments.'
                            : 'Onboard a new student directly or convert a prospective student admissions inquiry into active course enrollments.'}
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {isEdit && (
                        <Link href={`/admin/lms/students/${student.id}`} className="btn btn-secondary btn-small">
                            View Progress
                        </Link>
                    )}
                    <Link href="/admin/lms/students" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <ArrowLeft size={14} /> Back to Students
                    </Link>
                </div>
            </div>

            {/* Existing Student Alert when converting an inquiry whose email is already registered */}
            {!isEdit && existingStudent && (
                <div className="card" style={{ padding: '1.15rem 1.35rem', marginBottom: '1.25rem', border: '1px solid rgba(16,185,129,0.45)', background: 'rgba(16,185,129,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <AlertCircle size={20} color="#10b981" />
                        <div>
                            <strong style={{ color: 'var(--text-primary)' }}>Existing Student Found for {existingStudent.email}</strong>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                {existingStudent.name} already has a Student Portal login. Proceed to their profile to assign the requested course and close this inquiry.
                            </div>
                        </div>
                    </div>
                    <Link href={`/admin/lms/students/${existingStudent.id}?inquiry_id=${inquiry.id}`} className="btn btn-primary btn-small">
                        Open {existingStudent.name} &amp; Assign Course &rarr;
                    </Link>
                </div>
            )}

            {/* Inquiry Context Banner */}
            {!isEdit && selectedInquiry && (
                <div className="card" style={{ padding: '1.15rem 1.35rem', marginBottom: '1.25rem', border: '1px solid rgba(184,134,11,0.35)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                        <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <UserCheck size={14} /> Converting Inquiry #{selectedInquiry.id}
                        </span>
                        {selectedInquiry.course?.title && (
                            <span className="badge badge-info">Requested Program: {selectedInquiry.course.title}</span>
                        )}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {selectedInquiry.subject}
                    </div>
                    {selectedInquiry.message && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem', whiteSpace: 'pre-line' }}>
                            {selectedInquiry.message}
                        </div>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
                {/* Left Column: Account & Profile Fields */}
                <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h2 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0 }}>Student Identity &amp; Credentials</h2>

                    {!isEdit && pendingInquiries.length > 0 && (
                        <div>
                            <label className="form-label">Link Admissions Inquiry (Optional)</label>
                            <select
                                className="form-control"
                                value={data.inquiry_id}
                                onChange={e => handleSelectInquiry(e.target.value)}
                            >
                                <option value="">— Create standalone student (no inquiry link) —</option>
                                {pendingInquiries.map(inq => (
                                    <option key={inq.id} value={inq.id}>
                                        #{inq.id} • {inq.name} ({inq.email}){inq.course?.title ? ` — ${inq.course.title}` : ''}
                                    </option>
                                ))}
                            </select>
                            {errors.inquiry_id && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.inquiry_id}</div>}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
                        <div>
                            <label className="form-label">Full Name *</label>
                            <input
                                type="text"
                                required
                                className="form-control"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                                placeholder="Alex Rivera"
                            />
                            {errors.name && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.name}</div>}
                        </div>

                        <div>
                            <label className="form-label">Email Address *</label>
                            <input
                                type="email"
                                required
                                className="form-control"
                                value={data.email}
                                onChange={e => setData('email', e.target.value)}
                                placeholder="student@example.com"
                            />
                            {errors.email && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.email}</div>}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
                        <div>
                            <label className="form-label">Phone</label>
                            <input
                                type="text"
                                className="form-control"
                                value={data.phone}
                                onChange={e => setData('phone', e.target.value)}
                                placeholder="+1 (555) 012-3456"
                            />
                            {errors.phone && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.phone}</div>}
                        </div>

                        <div>
                            <label className="form-label">Cohort</label>
                            <input
                                type="text"
                                className="form-control"
                                value={data.cohort}
                                onChange={e => setData('cohort', e.target.value)}
                                placeholder="Cohort Dec 2026"
                            />
                            {errors.cohort && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.cohort}</div>}
                        </div>
                    </div>

                    <div>
                        <label className="form-label">Target Role / Career Track</label>
                        <input
                            type="text"
                            className="form-control"
                            value={data.target_role}
                            onChange={e => setData('target_role', e.target.value)}
                            placeholder="Full Stack Developer"
                        />
                        {errors.target_role && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.target_role}</div>}
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label className="form-label" style={{ margin: 0 }}>
                                {isEdit ? 'New Password (Leave blank to keep existing)' : 'Portal Password *'}
                            </label>
                            <button
                                type="button"
                                onClick={handleGeneratePassword}
                                className="btn btn-secondary btn-small"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.73rem', padding: '0.25rem 0.55rem' }}
                            >
                                <RefreshCw size={12} /> Generate Strong Password
                            </button>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required={!isEdit}
                                minLength={8}
                                autoComplete="new-password"
                                className="form-control"
                                value={data.password}
                                onChange={e => setData('password', e.target.value)}
                                placeholder={isEdit ? 'Enter only if resetting password' : '8+ chars (Upper, lower, number & symbol)'}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(v => !v)}
                                className="btn btn-secondary btn-small"
                                style={{ whiteSpace: 'nowrap' }}
                            >
                                <KeyRound size={14} /> {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        {errors.password && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.password}</div>}
                        {(data.password.length > 0 || !isEdit) && (() => {
                            const chk = getPasswordChecks(data.password, data.email);
                            return (
                                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '0.45rem', fontSize: '0.72rem' }}>
                                    <span style={{ color: chk.length ? '#10b981' : 'var(--text-secondary)' }}>✓ 8+ chars</span>
                                    <span style={{ color: chk.mixedCase ? '#10b981' : 'var(--text-secondary)' }}>✓ Upper &amp; Lower</span>
                                    <span style={{ color: chk.number ? '#10b981' : 'var(--text-secondary)' }}>✓ Number</span>
                                    <span style={{ color: chk.symbol ? '#10b981' : 'var(--text-secondary)' }}>✓ Symbol</span>
                                    <span style={{ color: chk.notEmail ? '#10b981' : (data.password.length > 0 ? '#ef4444' : 'var(--text-secondary)') }}>✓ Not same as Email</span>
                                </div>
                            );
                        })()}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
                        <div>
                            <label className="form-label">GitHub URL</label>
                            <input
                                type="url"
                                className="form-control"
                                value={data.github_url}
                                onChange={e => setData('github_url', e.target.value)}
                                placeholder="https://github.com/username"
                            />
                            {errors.github_url && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.github_url}</div>}
                        </div>
                        <div>
                            <label className="form-label">LinkedIn URL</label>
                            <input
                                type="url"
                                className="form-control"
                                value={data.linkedin_url}
                                onChange={e => setData('linkedin_url', e.target.value)}
                                placeholder="https://linkedin.com/in/username"
                            />
                            {errors.linkedin_url && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.linkedin_url}</div>}
                        </div>
                    </div>

                    <div>
                        <label className="form-label">Advisor Notes / Bio</label>
                        <textarea
                            className="form-control"
                            rows={3}
                            value={data.bio}
                            onChange={e => setData('bio', e.target.value)}
                            placeholder="Background, prior coding experience, or cohort onboarding notes..."
                        />
                        {errors.bio && <div style={{ color: 'var(--error)', fontSize: '0.78rem', marginTop: '0.25rem' }}>{errors.bio}</div>}
                    </div>
                </div>

                {/* Right Column: Course Enrollment Assignment */}
                <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <ShieldCheck size={18} style={{ color: 'var(--accent-gold)' }} /> Course Enrollment Assignment
                        </h2>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.3rem 0 0' }}>
                            Students only gain access to courses, private materials, and assignments checked below.
                            {isEdit && ' Unchecking an existing course removes access to that course.'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '380px', overflowY: 'auto' }}>
                        {courses.map(course => {
                            const checked = data.course_ids.includes(course.id);
                            return (
                                <label
                                    key={course.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '0.65rem',
                                        padding: '0.85rem',
                                        borderRadius: '10px',
                                        border: checked ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                        background: checked ? 'rgba(184,134,11,0.08)' : 'var(--bg-secondary)',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleCourse(course.id)}
                                        style={{ marginTop: '0.2rem' }}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                                            {course.title}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                            {course.level} • {course.duration} • Status: {course.status}
                                        </div>
                                    </div>
                                    {checked && <CheckCircle2 size={16} color="#10b981" />}
                                </label>
                            );
                        })}
                    </div>
                    {errors.course_ids && <div style={{ color: 'var(--error)', fontSize: '0.78rem' }}>{errors.course_ids}</div>}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {data.course_ids.length} course{data.course_ids.length === 1 ? '' : 's'} selected
                        </span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link href={isEdit ? `/admin/lms/students/${student.id}` : '/admin/lms/students'} className="btn btn-secondary">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="btn btn-primary">
                                {processing
                                    ? 'Saving...'
                                    : (isEdit ? 'Save Student Changes' : (data.inquiry_id ? 'Create Student & Mark Inquiry Enrolled' : 'Create Student Account'))}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
