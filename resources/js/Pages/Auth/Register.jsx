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
import { AlertCircle, Check, Circle, ShieldCheck } from 'lucide-react';

const SHORT_REQ_LABELS = {
    minLength: '8+ chars',
    hasUpper: 'A-Z Upper',
    hasLower: 'a-z Lower',
    hasNumber: '0-9 Digit',
    hasSpecial: '!@# Symbol',
};

export default function Register() {
    const { settings, authThemes, legalPages = [] } = usePage().props;
    const siteName = getSiteName(settings);
    const customContent = authThemes?.register?.content || {};

    const requiredPolicies = useMemo(
        () => (Array.isArray(legalPages) ? legalPages.filter((p) => p?.required_on_register) : []),
        [legalPages]
    );

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        target_role: 'Full Stack Developer',
        password: '',
        password_confirmation: '',
        accept_legal: false,
    });

    const [clientConfirmError, setClientConfirmError] = useState('');
    const [clientLegalError, setClientLegalError] = useState('');

    const strength = useMemo(
        () => evaluatePasswordStrength(data.password, data.email),
        [data.password, data.email]
    );

    const hasConfirmationInput = data.password_confirmation.length > 0;
    const passwordsMatch = hasConfirmationInput && data.password === data.password_confirmation;
    const passwordsMismatch = hasConfirmationInput && data.password !== data.password_confirmation;

    const errorMessages = Object.values(errors || {}).filter(Boolean);

    const submit = (e) => {
        e.preventDefault();

        if (!hasConfirmationInput || passwordsMismatch) {
            setClientConfirmError('Passwords do not match.');
            return;
        }

        if (requiredPolicies.length > 0 && !data.accept_legal) {
            setClientLegalError('Please review and accept our active policies to register.');
            return;
        }

        setClientConfirmError('');
        setClientLegalError('');

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const headline = customContent.headline || `Join ${siteName}`;
    const subtitle = customContent.subtitle || 'Create your student account to access courses, labs, and career prep.';
    const badgeText = customContent.badge || 'New Student Enrollment';

    return (
        <GuestLayout
            authKey="register"
            showShowcase={true}
            showcaseMode="register"
            portalLabel="Student & Academy Portal"
        >
            <Head title={pageTitle('Student Registration', settings)} />

            <style>{`
                .register-grid-2 {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 0.78rem;
                }
                @media (max-width: 600px) {
                    .register-grid-2 {
                        grid-template-columns: 1fr;
                        gap: 0.7rem;
                    }
                }
            `}</style>

            <div style={{ marginBottom: '1rem' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                    padding: '0.24rem 0.7rem', borderRadius: '20px',
                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                    fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.45rem',
                }}>
                    <ShieldCheck size={13} /> {badgeText}
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.42rem', fontWeight: 800, color: 'var(--text-primary, #0f172a)', margin: '0 0 0.2rem' }}>
                    {headline}
                </h2>
                <p style={{ color: 'var(--text-secondary, #475569)', fontSize: '0.8rem', margin: 0 }}>
                    {subtitle}
                </p>
            </div>

            {errorMessages.length > 0 && (
                <div
                    role="alert"
                    style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.55rem',
                        padding: '0.68rem 0.85rem',
                        borderRadius: '10px',
                        background: 'rgba(220, 38, 38, 0.08)',
                        border: '1px solid rgba(220, 38, 38, 0.35)',
                        color: '#b91c1c',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        marginBottom: '0.9rem',
                    }}
                >
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '0.08rem', color: '#dc2626' }} />
                    <div>Please review the highlighted fields below and fix the validation errors.</div>
                </div>
            )}

            <form onSubmit={submit}>
                <div className="register-grid-2">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <InputLabel htmlFor="name" value="Full Name" />
                        <TextInput
                            id="name"
                            name="name"
                            value={data.name}
                            hasError={Boolean(errors.name)}
                            className="mt-1 block w-full"
                            autoComplete="name"
                            isFocused={true}
                            placeholder="Alex Rivera"
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <InputLabel htmlFor="email" value="Email Address" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            hasError={Boolean(errors.email)}
                            className="mt-1 block w-full"
                            autoComplete="username"
                            placeholder="you@example.com"
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <InputLabel htmlFor="phone" value="Mobile Number (Optional)" />
                        <TextInput
                            id="phone"
                            type="tel"
                            name="phone"
                            value={data.phone}
                            hasError={Boolean(errors.phone)}
                            className="mt-1 block w-full"
                            autoComplete="tel"
                            placeholder="+91 98765 43210"
                            onChange={(e) => setData('phone', e.target.value)}
                        />
                        <InputError message={errors.phone} />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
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
                </div>

                <div className="register-grid-2" style={{ marginTop: '0.78rem', alignItems: 'start' }}>
                    <PasswordField
                        id="password"
                        name="password"
                        label="Password"
                        value={data.password}
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                        style={{ marginBottom: 0 }}
                        required
                    />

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
                        error={errors.password_confirmation || (!hasConfirmationInput ? clientConfirmError : '')}
                        style={{ marginBottom: 0 }}
                        required
                    >
                        {hasConfirmationInput && (
                            <div
                                aria-live="polite"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    marginTop: '0.32rem',
                                    fontSize: '0.73rem',
                                    fontWeight: 700,
                                    color: passwordsMatch ? '#10b981' : '#dc2626',
                                }}
                            >
                                {passwordsMatch ? (
                                    <>
                                        <Check size={13} strokeWidth={2.7} aria-hidden="true" />
                                        <span>Passwords match</span>
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle size={13} aria-hidden="true" />
                                        <span>Passwords do not match</span>
                                    </>
                                )}
                            </div>
                        )}
                    </PasswordField>
                </div>

                {/* Ultra-Compact Single-Bar Password Strength & Short Requirement Pills */}
                <div
                    aria-live="polite"
                    style={{
                        marginTop: '0.7rem',
                        padding: '0.52rem 0.72rem',
                        borderRadius: '10px',
                        background: 'var(--bg-secondary, rgba(148, 163, 184, 0.08))',
                        border: '1px solid var(--border-color, #e2e8f0)',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.42rem' }}>
                        <span style={{ fontSize: '0.69rem', fontWeight: 700, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                            Strength
                        </span>
                        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.26rem' }}>
                            {[1, 2, 3, 4].map((seg) => {
                                const active = strength.level.segments >= seg;
                                return (
                                    <div
                                        key={seg}
                                        style={{
                                            height: '4px',
                                            borderRadius: '999px',
                                            background: active ? strength.level.color : 'var(--border-color, rgba(148,163,184,0.28))',
                                            transition: 'background-color 0.2s ease',
                                        }}
                                    />
                                );
                            })}
                        </div>
                        <span style={{ fontSize: '0.69rem', fontWeight: 800, color: data.password.length > 0 ? strength.level.color : 'var(--text-secondary)', minWidth: '46px', textAlign: 'right' }}>
                            {data.password.length > 0 ? strength.level.label : 'Required'}
                        </span>
                    </div>

                    {strength.warning && (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '0.3rem',
                            fontSize: '0.71rem', fontWeight: 600, color: '#dc2626', marginBottom: '0.35rem',
                        }}>
                            <AlertCircle size={12} style={{ flexShrink: 0 }} />
                            <span>{strength.warning}</span>
                        </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                        {strength.requirementList.map((req) => {
                            const metColor = req.met
                                ? '#059669'
                                : (data.password.length > 0 ? '#dc2626' : 'var(--text-secondary, #64748b)');
                            return (
                                <span
                                    key={req.key}
                                    title={req.label}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.22rem',
                                        padding: '0.14rem 0.46rem',
                                        borderRadius: '999px',
                                        fontSize: '0.66rem',
                                        fontWeight: req.met ? 700 : 500,
                                        background: req.met ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-card, #ffffff)',
                                        border: `1px solid ${req.met ? 'rgba(16, 185, 129, 0.35)' : (data.password.length > 0 ? 'rgba(220, 38, 38, 0.25)' : 'var(--border-color, #e2e8f0)')}`,
                                        color: metColor,
                                        transition: 'all 0.15s ease',
                                    }}
                                >
                                    {req.met
                                        ? <Check size={10} strokeWidth={3} aria-hidden="true" />
                                        : <Circle size={8} aria-hidden="true" />}
                                    <span>{SHORT_REQ_LABELS[req.key] || req.label}</span>
                                </span>
                            );
                        })}
                    </div>
                </div>

                {requiredPolicies.length > 0 && (
                    <div
                        style={{
                            marginTop: '0.7rem',
                            padding: '0.62rem 0.78rem',
                            borderRadius: '10px',
                            background: 'var(--bg-secondary, rgba(148, 163, 184, 0.08))',
                            border: `1px solid ${(errors.accept_legal || clientLegalError) ? '#dc2626' : 'var(--border-color, #e2e8f0)'}`,
                        }}
                    >
                        <label
                            htmlFor="accept_legal"
                            style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '0.55rem',
                                cursor: 'pointer',
                                fontSize: '0.77rem',
                                lineHeight: 1.5,
                                color: 'var(--text-primary, #1e293b)',
                            }}
                        >
                            <input
                                id="accept_legal"
                                name="accept_legal"
                                type="checkbox"
                                checked={Boolean(data.accept_legal)}
                                onChange={(e) => {
                                    setData('accept_legal', e.target.checked);
                                    if (clientLegalError) setClientLegalError('');
                                }}
                                style={{
                                    marginTop: '0.18rem',
                                    width: '15px',
                                    height: '15px',
                                    accentColor: 'var(--accent-gold, #ff0000)',
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                }}
                            />
                            <span>
                                I agree to the{' '}
                                {requiredPolicies.map((policy, idx) => (
                                    <React.Fragment key={policy.slug}>
                                        {idx > 0 && (idx === requiredPolicies.length - 1 ? ' and ' : ', ')}
                                        <a
                                            href={policy.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                color: 'var(--accent-gold, #ff0000)',
                                                fontWeight: 700,
                                                textDecoration: 'underline',
                                            }}
                                        >
                                            {policy.title}
                                        </a>
                                    </React.Fragment>
                                ))}
                                .
                            </span>
                        </label>
                        <InputError message={errors.accept_legal || clientLegalError} className="mt-1" />
                    </div>
                )}

                {settings?.require_email_verification === '1' && (
                    <div style={{ marginTop: '0.55rem', fontSize: '0.72rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                        A verification link will be sent to your email upon registration to activate access.
                    </div>
                )}

                <div style={{ marginTop: '0.95rem' }}>
                    <PrimaryButton
                        style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
                        disabled={processing || passwordsMismatch || (requiredPolicies.length > 0 && !data.accept_legal)}
                    >
                        {processing ? 'Creating Account...' : 'Create Student Account'}
                    </PrimaryButton>
                </div>

                <div style={{ marginTop: '0.85rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Already enrolled?{' '}
                    <Link href={route('login')} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                        Sign In
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
