import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { pageTitle } from '@/lib/branding';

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

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        profileForm.patch('/student/profile', { preserveScroll: true });
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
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
                        </div>
                        <div className="form-group">
                            <label className="form-label">Target Role</label>
                            <input type="text" className="form-control" value={profileForm.data.target_role} onChange={e => profileForm.setData('target_role', e.target.value)} />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Cohort</label>
                        <input type="text" className="form-control" value={profileForm.data.cohort} onChange={e => profileForm.setData('cohort', e.target.value)} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Bio</label>
                        <textarea className="form-control" rows={3} value={profileForm.data.bio} onChange={e => profileForm.setData('bio', e.target.value)} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">GitHub URL</label>
                            <input type="url" className="form-control" value={profileForm.data.github_url} onChange={e => profileForm.setData('github_url', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">LinkedIn URL</label>
                            <input type="url" className="form-control" value={profileForm.data.linkedin_url} onChange={e => profileForm.setData('linkedin_url', e.target.value)} />
                        </div>
                    </div>

                    <button type="submit" disabled={profileForm.processing} className="btn btn-primary btn-small">
                        {profileForm.processing ? 'Saving...' : 'Save Profile'}
                    </button>
                </form>

                <form onSubmit={handlePasswordSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.75rem' }}>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1.25rem' }}>Security &amp; Password</h2>

                    <div className="form-group">
                        <label className="form-label">Current Password</label>
                        <input type="password" required className="form-control" value={passwordForm.data.current_password} onChange={e => passwordForm.setData('current_password', e.target.value)} />
                        {passwordForm.errors.current_password && <div style={{ color: '#ef4444', fontSize: '0.78rem' }}>{passwordForm.errors.current_password}</div>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">New Password</label>
                        <input type="password" required minLength={8} className="form-control" value={passwordForm.data.password} onChange={e => passwordForm.setData('password', e.target.value)} />
                        {passwordForm.errors.password && <div style={{ color: '#ef4444', fontSize: '0.78rem' }}>{passwordForm.errors.password}</div>}
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                            8+ characters with uppercase, lowercase, number, symbol, and cannot match your email.
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm New Password</label>
                        <input type="password" required className="form-control" value={passwordForm.data.password_confirmation} onChange={e => passwordForm.setData('password_confirmation', e.target.value)} />
                    </div>

                    <button type="submit" disabled={passwordForm.processing} className="btn btn-primary btn-small">
                        {passwordForm.processing ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </StudentLayout>
    );
}
