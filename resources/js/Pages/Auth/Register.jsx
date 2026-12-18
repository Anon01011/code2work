import React, { useMemo, useState } from 'react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordField from '@/Components/PasswordField';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import { evaluatePasswordStrength } from '@/utils/passwordStrength';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, Check, Circle } from 'lucide-react';

export default function Register() {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        target_role: 'Full Stack Developer',
        password: '',
        password_confirmation: '',
    });

    const [clientConfirmError, setClientConfirmError] = useState('');

    const strength = useMemo(
        () => evaluatePasswordStrength(data.password, data.email),
        [data.password, data.email]
    );

    const hasConfirmationInput = data.password_confirmation.length > 0;
    const passwordsMatch = hasConfirmationInput && data.password === data.password_confirmation;
    const passwordsMismatch = hasConfirmationInput && data.password !== data.password_confirmation;

    const submit = (e) => {
        e.preventDefault();

        if (!hasConfirmationInput || passwordsMismatch) {
            setClientConfirmError('Passwords do not match.');
            return;
        }

        setClientConfirmError('');

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title={pageTitle('Student Registration', settings)} />

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary, #0f172a)', marginBottom: '0.3rem' }}>
                    Join {siteName}
                </h2>
                <p style={{ color: 'var(--text-secondary, #475569)', fontSize: '0.84rem' }}>
                    Create your student account to access courses, labs, and career prep.
                </p>
            </div>

            <form onSubmit={submit}>
                <div className="form-group">
                    <InputLabel htmlFor="name" value="Full Name" />
                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />
                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <InputLabel htmlFor="email" value="Email Address" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        placeholder="you@example.com"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <InputLabel htmlFor="phone" value="Mobile Number (Optional — for OTP Login)" />
                    <TextInput
                        id="phone"
                        type="tel"
                        name="phone"
                        value={data.phone}
                        className="mt-1 block w-full"
                        autoComplete="tel"
                        placeholder="+91 98765 43210"
                        onChange={(e) => setData('phone', e.target.value)}
                    />
                    <InputError message={errors.phone} className="mt-2" />
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <InputLabel htmlFor="target_role" value="Target Career Track" />
                    <select
                        id="target_role"
                        className="form-control mt-1 block w-full"
                        value={data.target_role}
                        onChange={(e) => setData('target_role', e.target.value)}
                    >
                        <option value="Full Stack Developer">Full Stack Development</option>
                        <option value="Data Scientist">Data Science &amp; AI</option>
                        <option value="Backend Engineer">Backend &amp; SQL Engineering</option>
                    </select>
                </div>

                <PasswordField
                    id="password"
                    name="password"
                    label="Password"
                    value={data.password}
                    autoComplete="new-password"
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                    required
                    style={{ marginTop: '1rem' }}
                >
                    {/* Live Password Strength Meter & Checklist */}
                    <div
                        aria-live="polite"
                        style={{
                            marginTop: '0.6rem',
                            padding: '0.75rem 0.85rem',
                            borderRadius: '10px',
                            background: 'var(--bg-secondary, rgba(148, 163, 184, 0.08))',
                            border: '1px solid var(--border-color, #e2e8f0)',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                                Password Strength
                            </span>
                            {data.password.length > 0 && (
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: strength.level.color }}>
                                    {strength.level.label}
                                </span>
                            )}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem', marginBottom: '0.6rem' }}>
                            {[1, 2, 3, 4].map((seg) => {
                                const active = strength.level.segments >= seg;
                                return (
                                    <div
                                        key={seg}
                                        style={{
                                            height: '5px',
                                            borderRadius: '999px',
                                            background: active ? strength.level.color : 'var(--border-color, rgba(148,163,184,0.28))',
                                            transition: 'background-color 0.2s ease',
                                        }}
                                    />
                                );
                            })}
                        </div>

                        {strength.warning && (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '0.35rem',
                                fontSize: '0.74rem', fontWeight: 600, color: '#ef4444', marginBottom: '0.5rem',
                            }}>
                                <AlertCircle size={13} style={{ flexShrink: 0 }} />
                                <span>{strength.warning}</span>
                            </div>
                        )}

                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: '1fr', gap: '0.28rem' }}>
                            {strength.requirementList.map((req) => {
                                const iconColor = req.met
                                    ? '#10b981'
                                    : (data.password.length > 0 ? '#ef4444' : 'var(--text-secondary, #94a3b8)');
                                return (
                                    <li
                                        key={req.key}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.4rem',
                                            fontSize: '0.74rem',
                                            color: req.met ? '#10b981' : 'var(--text-secondary, #64748b)',
                                            fontWeight: req.met ? 600 : 500,
                                        }}
                                    >
                                        {req.met
                                            ? <Check size={13} color={iconColor} strokeWidth={2.7} aria-hidden="true" />
                                            : <Circle size={11} color={iconColor} aria-hidden="true" />}
                                        <span>{req.label}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </PasswordField>

                <PasswordField
                    id="password_confirmation"
                    name="password_confirmation"
                    label="Confirm Password"
                    value={data.password_confirmation}
                    autoComplete="new-password"
                    onChange={(e) => {
                        setData('password_confirmation', e.target.value);
                        if (clientConfirmError) setClientConfirmError('');
                    }}
                    error={errors.password_confirmation}
                    required
                    style={{ marginTop: '1rem' }}
                >
                    {hasConfirmationInput && (
                        <div
                            aria-live="polite"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                marginTop: '0.4rem',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                color: passwordsMatch ? '#10b981' : '#ef4444',
                            }}
                        >
                            {passwordsMatch ? (
                                <>
                                    <Check size={14} strokeWidth={2.7} aria-hidden="true" />
                                    <span>Passwords match</span>
                                </>
                            ) : (
                                <>
                                    <AlertCircle size={14} aria-hidden="true" />
                                    <span>Passwords do not match</span>
                                </>
                            )}
                        </div>
                    )}
                    {!hasConfirmationInput && clientConfirmError && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.4rem', fontSize: '0.78rem', fontWeight: 700, color: '#ef4444' }}>
                            <AlertCircle size={14} aria-hidden="true" />
                            <span>{clientConfirmError}</span>
                        </div>
                    )}
                </PasswordField>

                <div style={{ marginTop: '1.5rem' }}>
                    <PrimaryButton
                        style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
                        disabled={processing || passwordsMismatch}
                    >
                        {processing ? 'Creating Account...' : 'Create Student Account'}
                    </PrimaryButton>
                </div>

                <div style={{ marginTop: '1.15rem', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Already enrolled?{' '}
                    <Link href={route('login')} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                        Sign In
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
