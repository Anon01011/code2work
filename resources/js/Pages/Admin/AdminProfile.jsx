import React, { useEffect, useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import {
    User, Lock, ShieldCheck, KeyRound, Eye, EyeOff,
    UserPlus, Trash2, CheckCircle2, ShieldAlert, AlertTriangle,
    Mail, Shield, Bot, Key, Check
} from 'lucide-react';

const ACCENT = 'var(--accent-gold, #ff0000)';

// ── Tab 1: Profile Info Form ───────────────────────────────────────────────────
function ProfileInfoForm({ user, onDirtyChange }) {
    const { data, setData, patch, processing, errors, isDirty } = useForm({
        name:  user.name  ?? '',
        email: user.email ?? '',
    });

    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty]);

    const handleSubmit = (e) => {
        e.preventDefault();
        patch('/admin/profile');
    };

    return (
        <form onSubmit={handleSubmit} className="card" style={{ maxWidth: '640px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: ACCENT, marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={18} /> Admin Account Details
            </h3>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Full Name</label>
                <input
                    type="text"
                    className="form-control"
                    value={data.name}
                    onChange={e => setData('name', e.target.value)}
                    required
                />
                {errors.name && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.name}</div>}
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Email Address</label>
                <input
                    type="email"
                    className="form-control"
                    value={data.email}
                    onChange={e => setData('email', e.target.value)}
                    required
                />
                {errors.email && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.email}</div>}
            </div>

            <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={processing}
                    style={{ cursor: processing ? 'not-allowed' : 'pointer' }}
                >
                    {processing ? 'Saving Profile…' : 'Save Profile Changes'}
                </button>
            </div>
        </form>
    );
}

// ── Tab 2: Password & Security Form ────────────────────────────────────────────
function PasswordSecurityForm({ securitySettings, onDirtyChange }) {
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew]         = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { data, setData, put, processing, errors, reset, isDirty } = useForm({
        current_password:      '',
        password:              '',
        password_confirmation: '',
    });

    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty]);

    const handleSubmit = (e) => {
        e.preventDefault();
        put('/admin/profile/password', {
            onSuccess: () => reset(),
        });
    };

    // Password strength check
    const pwd = data.password ?? '';
    const hasMinLen = pwd.length >= 8;
    const hasNum    = /\d/.test(pwd);
    const hasSpec   = /[^A-Za-z0-9]/.test(pwd);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '720px' }}>
            {/* Password Change Form */}
            <form onSubmit={handleSubmit} className="card">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: ACCENT, marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <KeyRound size={18} /> Update Password
                </h3>

                {/* Current Password */}
                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <label className="form-label">Current Password</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showCurrent ? 'text' : 'password'}
                            className="form-control"
                            value={data.current_password}
                            onChange={e => setData('current_password', e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrent(!showCurrent)}
                            style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                        >
                            {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.current_password && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.current_password}</div>}
                </div>

                {/* New Password */}
                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <label className="form-label">New Password</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showNew ? 'text' : 'password'}
                            className="form-control"
                            value={data.password}
                            onChange={e => setData('password', e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowNew(!showNew)}
                            style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                        >
                            {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.password && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.password}</div>}

                    {/* Password Strength Requirements */}
                    {pwd.length > 0 && (
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                            <span style={{ color: hasMinLen ? '#4caf7d' : 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Check size={12} /> 8+ chars
                            </span>
                            <span style={{ color: hasNum ? '#4caf7d' : 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Check size={12} /> Number
                            </span>
                            <span style={{ color: hasSpec ? '#4caf7d' : 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Check size={12} /> Special char
                            </span>
                        </div>
                    )}
                </div>

                {/* Confirm New Password */}
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label">Confirm New Password</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showConfirm ? 'text' : 'password'}
                            className="form-control"
                            value={data.password_confirmation}
                            onChange={e => setData('password_confirmation', e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                        >
                            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.password_confirmation && <div style={{ color: 'var(--error)', fontSize: '0.82rem', marginTop: '0.25rem' }}>{errors.password_confirmation}</div>}
                </div>

                <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={processing}
                        style={{ cursor: processing ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <Lock size={15} />
                        {processing ? 'Updating Password…' : 'Update Password'}
                    </button>
                </div>
            </form>

            {/* Active Protections Status */}
            <div className="card">
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: ACCENT, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ShieldCheck size={16} /> Active System Protections
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Max Failed Attempts</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                            {securitySettings.max_login_attempts} attempts
                        </div>
                    </div>
                    <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Lockout Duration</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                            {securitySettings.lockout_duration_minutes} mins
                        </div>
                    </div>
                    <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Honeypot Bot Trap</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: securitySettings.enable_honeypot_bot_trap === '1' ? '#4caf7d' : '#e57373', marginTop: '0.25rem' }}>
                            {securitySettings.enable_honeypot_bot_trap === '1' ? 'Enabled' : 'Disabled'}
                        </div>
                    </div>
                    <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Blocked IPs</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '0.25rem' }}>
                            {securitySettings.blocked_ips_count} active
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ── Tab 3: Admin Accounts Management ─────────────────────────────────────────
function AdminAccountsTab({ adminUsers, currentUser, onDirtyChange }) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [resetUser, setResetUser]             = useState(null);
    const [deleteUserTarget, setDeleteUserTarget] = useState(null);

    // Form: Create Admin
    const createForm = useForm({
        name:                  '',
        email:                 '',
        password:              '',
        password_confirmation: '',
    });

    // Form: Reset Password for another admin
    const resetForm = useForm({
        current_password:      '',
        password:              '',
        password_confirmation: '',
    });

    // Form: Delete Admin (requires actor current password confirmation)
    const deleteForm = useForm({
        current_password: '',
    });

    useEffect(() => {
        onDirtyChange?.(Boolean(createForm.isDirty || resetForm.isDirty || deleteForm.isDirty));
    }, [createForm.isDirty, resetForm.isDirty, deleteForm.isDirty]);

    const handleCreateAdmin = (e) => {
        e.preventDefault();
        createForm.post('/admin/profile/users', {
            onSuccess: () => {
                createForm.reset();
                setShowCreateModal(false);
            },
        });
    };

    const handleResetPassword = (e) => {
        e.preventDefault();
        if (!resetUser) return;
        resetForm.put(`/admin/profile/users/${resetUser.route_key}/password`, {
            onSuccess: () => {
                resetForm.reset();
                setResetUser(null);
            },
        });
    };

    const handleDeleteUser = (user) => {
        deleteForm.reset();
        deleteForm.clearErrors();
        setDeleteUserTarget(user);
    };

    const confirmDeleteUser = (e) => {
        e.preventDefault();
        if (!deleteUserTarget) return;
        deleteForm.delete(`/admin/profile/users/${deleteUserTarget.route_key}`, {
            onSuccess: () => {
                deleteForm.reset();
                setDeleteUserTarget(null);
            },
        });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Header + Add Admin Button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Total Admin Accounts: <strong style={{ color: 'var(--text-primary)' }}>{adminUsers.length}</strong>
                </div>
                <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="btn btn-primary"
                    style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <UserPlus size={15} /> Add New Admin Account
                </button>
            </div>

            {/* Users Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto', width: '100%' }}>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Admin Name</th>
                            <th>Email Address</th>
                            <th>Role</th>
                            <th>Created Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {adminUsers.map(u => {
                            const isSelf = u.id === currentUser.id;
                            return (
                                <tr key={u.id}>
                                    <td style={{ fontWeight: 600, color: 'var(--accent-gold-light)', fontSize: '0.95rem' }}>
                                        {u.name}
                                        {isSelf && (
                                            <span className="badge badge-success" style={{ marginLeft: '0.5rem', fontSize: '0.68rem' }}>You</span>
                                        )}
                                    </td>
                                    <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{u.email}</td>
                                    <td>
                                        <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>Super Admin</span>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                        {new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                onClick={() => setResetUser(u)}
                                                className="btn btn-secondary btn-small"
                                                style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                                title="Reset Password"
                                            >
                                                <Key size={13} /> Password
                                            </button>

                                            {!isSelf && adminUsers.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteUser(u)}
                                                    className="btn btn-danger btn-small"
                                                    style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                                    title="Remove Admin"
                                                >
                                                    <Trash2 size={13} /> Remove
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                </div>
            </div>

            {/* Modal: Create Admin Account */}
            {showCreateModal && (
                <>
                    <div onClick={() => setShowCreateModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', zIndex: 1000 }} />
                    <div style={{
                        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                        width: 'min(96vw, 520px)', background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                        borderRadius: '12px', padding: '2rem', zIndex: 1001, boxShadow: '0 24px 60px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                            <h3 style={{ fontSize: '1.1rem', color: ACCENT, fontFamily: 'var(--font-title)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <UserPlus size={18} /> Create New Admin Account
                            </h3>
                            <button type="button" onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.4rem' }}>×</button>
                        </div>

                        <form onSubmit={handleCreateAdmin}>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="form-label">Full Name</label>
                                <input type="text" className="form-control" value={createForm.data.name} onChange={e => createForm.setData('name', e.target.value)} required />
                                {createForm.errors.name && <div style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{createForm.errors.name}</div>}
                            </div>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="form-label">Email Address</label>
                                <input type="email" className="form-control" value={createForm.data.email} onChange={e => createForm.setData('email', e.target.value)} required />
                                {createForm.errors.email && <div style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{createForm.errors.email}</div>}
                            </div>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="form-label">Password</label>
                                <input type="password" className="form-control" value={createForm.data.password} onChange={e => createForm.setData('password', e.target.value)} required />
                                {createForm.errors.password && <div style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{createForm.errors.password}</div>}
                            </div>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Confirm Password</label>
                                <input type="password" className="form-control" value={createForm.data.password_confirmation} onChange={e => createForm.setData('password_confirmation', e.target.value)} required />
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                <button type="submit" className="btn btn-primary" disabled={createForm.processing} style={{ flex: 1, cursor: 'pointer' }}>
                                    {createForm.processing ? 'Creating…' : 'Create Admin User'}
                                </button>
                                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary" style={{ cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </>
            )}

            {/* Modal: Reset Admin Password */}
            {resetUser && (
                <>
                    <div onClick={() => setResetUser(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', zIndex: 1000 }} />
                    <div style={{
                        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                        width: 'min(96vw, 480px)', background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                        borderRadius: '12px', padding: '2rem', zIndex: 1001, boxShadow: '0 24px 60px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', color: ACCENT, fontFamily: 'var(--font-title)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Key size={18} /> Reset Password
                                </h3>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                    Target Admin: <strong style={{ color: 'var(--text-primary)' }}>{resetUser.name}</strong> ({resetUser.email})
                                </div>
                            </div>
                            <button type="button" onClick={() => setResetUser(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.4rem' }}>×</button>
                        </div>

                        <form onSubmit={handleResetPassword}>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="form-label">Your Current Admin Password</label>
                                <input type="password" className="form-control" value={resetForm.data.current_password} onChange={e => resetForm.setData('current_password', e.target.value)} required autoComplete="current-password" />
                                {resetForm.errors.current_password && <div style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{resetForm.errors.current_password}</div>}
                            </div>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="form-label">New Password</label>
                                <input type="password" className="form-control" value={resetForm.data.password} onChange={e => resetForm.setData('password', e.target.value)} required autoComplete="new-password" />
                                {resetForm.errors.password && <div style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{resetForm.errors.password}</div>}
                            </div>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Confirm New Password</label>
                                <input type="password" className="form-control" value={resetForm.data.password_confirmation} onChange={e => resetForm.setData('password_confirmation', e.target.value)} required autoComplete="new-password" />
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                <button type="submit" className="btn btn-primary" disabled={resetForm.processing} style={{ flex: 1, cursor: 'pointer' }}>
                                    {resetForm.processing ? 'Saving…' : 'Update Admin Password'}
                                </button>
                                <button type="button" onClick={() => setResetUser(null)} className="btn btn-secondary" style={{ cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </>
            )}

            {/* Modal: Confirm Delete Admin Account */}
            {deleteUserTarget && (
                <>
                    <div onClick={() => setDeleteUserTarget(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', zIndex: 1000 }} />
                    <div style={{
                        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                        width: 'min(96vw, 460px)', background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                        borderRadius: '12px', padding: '2rem', zIndex: 1001, boxShadow: '0 24px 60px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.1rem', color: '#dc2626', fontFamily: 'var(--font-title)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Trash2 size={18} /> Remove Admin Account
                            </h3>
                            <button type="button" onClick={() => setDeleteUserTarget(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.4rem' }}>×</button>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1.15rem' }}>
                            Confirm removal of administrator <strong style={{ color: 'var(--text-primary)' }}>{deleteUserTarget.name}</strong> ({deleteUserTarget.email}). Enter your current password to authorize this action.
                        </p>
                        <form onSubmit={confirmDeleteUser}>
                            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                                <label className="form-label">Your Current Admin Password</label>
                                <input type="password" className="form-control" value={deleteForm.data.current_password} onChange={e => deleteForm.setData('current_password', e.target.value)} required autoComplete="current-password" />
                                {deleteForm.errors.current_password && <div style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{deleteForm.errors.current_password}</div>}
                                {deleteForm.errors.user && <div style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{deleteForm.errors.user}</div>}
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button type="submit" className="btn btn-danger" disabled={deleteForm.processing} style={{ flex: 1, cursor: 'pointer' }}>
                                    {deleteForm.processing ? 'Removing…' : 'Confirm Removal'}
                                </button>
                                <button type="button" onClick={() => setDeleteUserTarget(null)} className="btn btn-secondary" style={{ cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </>
            )}
        </div>
    );
}

// ── Main Component ─────────────────────────────────────────────────────────────
const TABS = [
    { id: 'profile',  label: 'My Profile',      icon: User },
    { id: 'security', label: 'Password & Auth',  icon: Lock },
    { id: 'accounts', label: 'Admin Accounts',  icon: ShieldCheck },
];

export default function AdminProfile({ user, adminUsers, securitySettings }) {
    const [activeTab, setActiveTab] = useState('profile');
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    return (
        <AdminLayout>
            <Head title="Admin Profile & Security Settings" />

            <AdminBackButton href="/admin" label="Back to Dashboard" isDirty={hasUnsavedChanges} />

            <div className="admin-title-row">
                <div>
                    <h2>Admin Profile &amp; Account Security</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Manage admin credentials, update passwords, and control team account privileges.
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs-container" style={{ marginBottom: '1.75rem' }}>
                {TABS.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                        >
                            <Icon size={14} /> {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            {activeTab === 'profile' && (
                <ProfileInfoForm user={user} onDirtyChange={setHasUnsavedChanges} />
            )}
            {activeTab === 'security' && (
                <PasswordSecurityForm securitySettings={securitySettings} onDirtyChange={setHasUnsavedChanges} />
            )}
            {activeTab === 'accounts' && (
                <AdminAccountsTab adminUsers={adminUsers} currentUser={user} onDirtyChange={setHasUnsavedChanges} />
            )}
        </AdminLayout>
    );
}
