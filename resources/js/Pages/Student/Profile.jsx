import React, { useMemo } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import InputError from '@/Components/InputError';
import PasswordField from '@/Components/PasswordField';
import { evaluatePasswordStrength } from '@/utils/passwordStrength';
import { pageTitle } from '@/lib/branding';
import { Check, Circle } from 'lucide-react';

export default function Profile({ student }) {
    const { settings } = usePage().props;
    const profileForm = useForm({
        name: student?.name || '',
        email: student?.email || '',
        phone: student?.phone || '',
        cohort: student?.cohort || '',
        target_role: student?.target_role || '',
        bio: student?.bio || '',
        github_url: student?.github_url || '',
        linkedin_url: student?.linkedin_url || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const strength = useMemo(
        () => evaluatePasswordStrength(passwordForm.data.password, profileForm.data.email || student?.email || ''),
        [passwordForm.data.password, profileForm.data.email, student?.email]
    );
    const hasConfirm = passwordForm.data.password_confirmation.length > 0;
    const passwordsMatch = hasConfirm && passwordForm.data.password === passwordForm.data.password_confirmation;
    const passwordsMismatch = hasConfirm && passwordForm.data.password !== passwordForm.data.password_confirmation;

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        profileForm.patch('/student/profile', { preserveScroll: true });
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        if (passwordsMismatch) return;
        passwordForm.put('/student/profile/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <StudentLayout title="Student Profile">
            <Head title={pageTitle('Profile — Student Portal', settings)} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
                <form onSubmit={handleProfileSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.75rem' }}>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1.25rem' }}>Personal &amp; Career Details</h2>

                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input type="text" required className="form-control" value={profileForm.data.name} onChange={e => profileForm.setData('name', e.target.value)} />
                        {profileForm.errors.name && <div style={{ color: '#ef4444', fontSize: '0.78rem' }}>{profileForm.errors.name}</div>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" required className="form-control" value={profileForm.data.email} onChange={e => profileForm.setData('email', e.target.value)} />
                        {profileForm.errors.email && <div style={{ color: '#ef4444', fontSize: '0.78rem' }}>{profileForm.errors.email}</div>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">Phone</label>
                            <input type="text" className="form-control" value={profileForm.data.phone} onChange={e => profileForm.setData('phone', e.target.value)} />
                            <InputError message={profileForm.errors.phone} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Target Role</label>
                            <input type="text" className="form-control" value={profileForm.data.target_role} onChange={e => profileForm.setData('target_role', e.target.value)} />
                            <InputError message={profileForm.errors.target_role} />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Cohort</label>
                        <input type="text" className="form-control" value={profileForm.data.cohort} onChange={e => profileForm.setData('cohort', e.target.value)} />
                        <InputError message={profileForm.errors.cohort} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Bio</label>
                        <textarea className="form-control" rows={3} value={profileForm.data.bio} onChange={e => profileForm.setData('bio', e.target.value)} />
                        <InputError message={profileForm.errors.bio} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">GitHub URL</label>
                            <input type="url" className="form-control" value={profileForm.data.github_url} onChange={e => profileForm.setData('github_url', e.target.value)} />
                            <InputError message={profileForm.errors.github_url} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">LinkedIn URL</label>
                            <input type="url" className="form-control" value={profileForm.data.linkedin_url} onChange={e => profileForm.setData('linkedin_url', e.target.value)} />
                            <InputError message={profileForm.errors.linkedin_url} />
                        </div>
                    </div>

                    <button type="submit" disabled={profileForm.processing} className="btn btn-primary btn-small">
                        {profileForm.processing ? 'Saving...' : 'Save Profile'}
                    </button>
                </form>

                <form onSubmit={handlePasswordSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.75rem' }}>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1.25rem' }}>Security &amp; Password</h2>

                    <PasswordField
                        id="student-current-password"
                        name="current_password"
                        label="Current Password"
                        value={passwordForm.data.current_password}
                        autoComplete="current-password"
                        onChange={e => passwordForm.setData('current_password', e.target.value)}
                        error={passwordForm.errors.current_password}
                        required
                    />

                    <PasswordField
                        id="student-new-password"
                        name="password"
                        label="New Password"
                        value={passwordForm.data.password}
                        autoComplete="new-password"
                        onChange={e => passwordForm.setData('password', e.target.value)}
                        error={passwordForm.errors.password}
                        required
                    >
                        {passwordForm.data.password.length > 0 && (
                            <div style={{ marginTop: '0.6rem', padding: '0.7rem 0.85rem', borderRadius: '9px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.75rem', fontWeight: 700 }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Password Strength</span>
                                    <span style={{ color: strength.level.color }}>{strength.level.label}</span>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.28rem', marginBottom: '0.55rem' }}>
                                    {[1, 2, 3, 4].map(step => (
                                        <span key={step} style={{ height: '4px', borderRadius: '999px', background: strength.level.segments >= step ? strength.level.color : 'var(--border-color)' }} />
                                    ))}
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem 0.75rem' }}>
                                    {strength.requirementList.map(req => (
                                        <span key={req.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.71rem', color: req.met ? '#059669' : 'var(--text-secondary)', fontWeight: req.met ? 700 : 500 }}>
                                            {req.met ? <Check size={12} /> : <Circle size={11} />} {req.label}
                                        </span>
                                    ))}
                                </div>
                                {strength.warning && <div style={{ marginTop: '0.4rem', fontSize: '0.72rem', color: '#dc2626', fontWeight: 600 }}>{strength.warning}</div>}
                            </div>
                        )}
                    </PasswordField>

                    <PasswordField
                        id="student-confirm-password"
                        name="password_confirmation"
                        label="Confirm New Password"
                        value={passwordForm.data.password_confirmation}
                        autoComplete="new-password"
                        onChange={e => passwordForm.setData('password_confirmation', e.target.value)}
                        error={passwordsMismatch ? 'Passwords do not match.' : passwordForm.errors.password_confirmation}
                        required
                    >
                        {passwordsMatch && (
                            <div style={{ marginTop: '0.35rem', fontSize: '0.74rem', color: '#059669', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Check size={13} /> Passwords match
                            </div>
                        )}
                    </PasswordField>

                    <button type="submit" disabled={passwordForm.processing || passwordsMismatch} className="btn btn-primary btn-small">
                        {passwordForm.processing ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </StudentLayout>
    );
}
