import React, { useEffect, useMemo, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import PasswordField from '@/Components/PasswordField';
import { getSiteName, pageTitle } from '@/lib/branding';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, GraduationCap, KeyRound, Lock, Mail, Smartphone } from 'lucide-react';

export default function Login({ status, canResetPassword, canRegister = true }) {
    const { settings, authThemes } = usePage().props;
    const siteName = getSiteName(settings);
    const customContent = authThemes?.login?.content || {};

    const mobileOtpEnabled = settings?.enable_mobile_otp_login === '1';
    const emailOtpEnabled = settings?.enable_email_otp_login === '1';

    const availableModes = useMemo(() => {
        const list = [{ id: 'password', label: 'Password', icon: Lock }];
        if (emailOtpEnabled) {
            list.push({ id: 'email_otp', label: 'Email OTP', icon: Mail });
        }
        if (mobileOtpEnabled) {
            list.push({ id: 'mobile_otp', label: 'Mobile OTP', icon: Smartphone });
        }
        return list;
    }, [emailOtpEnabled, mobileOtpEnabled]);

    const [loginMode, setLoginMode] = useState('password');
    const [otpSent, setOtpSent] = useState(false);

    useEffect(() => {
        if (!availableModes.some(m => m.id === loginMode)) {
            setLoginMode('password');
            setOtpSent(false);
        }
    }, [availableModes, loginMode]);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
        website: '',
    });

    const otpForm = useForm({
        phone: '',
        email: '',
        otp: '',
        remember: false,
        website: '',
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const switchMode = (nextMode) => {
        setLoginMode(nextMode);
        setOtpSent(false);
        otpForm.clearErrors();
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    const handleRequestOtp = (e) => {
        e.preventDefault();
        const targetRoute = loginMode === 'email_otp' ? route('login.email_otp.request') : route('login.otp.request');
        otpForm.post(targetRoute, {
            preserveScroll: true,
            onSuccess: () => setOtpSent(true),
        });
    };

    const handleVerifyOtp = (e) => {
        e.preventDefault();
        const targetRoute = loginMode === 'email_otp' ? route('login.email_otp.verify') : route('login.otp.verify');
        otpForm.post(targetRoute, {
            preserveScroll: true,
        });
    };

    const activeErrors = loginMode === 'password' ? errors : otpForm.errors;
    const activeErrorList = Object.values(activeErrors || {}).filter(Boolean);

    const badgeText = customContent.badge || 'Student Portal';
    const headline = customContent.headline || 'Student Portal Login';
    const subtitle = customContent.subtitle || 'Access your courses, assignments, live projects, and certificates.';

    return (
        <GuestLayout
            authKey="login"
            showShowcase={true}
            showcaseMode="login"
            portalLabel="Student Learning Portal"
        >
            <Head title={pageTitle('Student Login', settings)} />

            <div style={{ marginBottom: '1.15rem' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.26rem 0.74rem', borderRadius: '20px',
                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                    fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.55rem',
                }}>
                    <GraduationCap size={14} /> {badgeText}
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.48rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.25rem' }}>
                    {headline}
                </h2>
                <p style={{ color: 'var(--text-secondary, #475569)', fontSize: '0.82rem', margin: 0 }}>
                    {subtitle}
                </p>
            </div>

            {availableModes.length > 1 && (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${availableModes.length}, 1fr)`,
                    gap: '0.35rem',
                    padding: '0.28rem',
                    borderRadius: '10px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    marginBottom: '1.05rem',
                }}>
                    {availableModes.map((mode) => {
                        const Icon = mode.icon;
                        const active = loginMode === mode.id;
                        return (
                            <button
                                key={mode.id}
                                type="button"
                                onClick={() => switchMode(mode.id)}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.32rem',
                                    padding: '0.48rem 0.45rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
                                    fontSize: '0.76rem', fontWeight: 700,
                                    transition: 'all 0.16s ease',
                                    background: active ? 'var(--btn-primary-bg, var(--accent-gold))' : 'transparent',
                                    color: active ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-secondary)',
                                }}
                            >
                                <Icon size={13} /> <span>{mode.label}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {status && (
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem',
                    padding: '0.68rem 0.85rem', backgroundColor: '#ecfdf5', border: '1px solid #10b981',
                    color: '#065f46', borderRadius: '10px', marginBottom: '0.95rem', fontSize: '0.8rem', fontWeight: 600,
                }}>
                    <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                    <span>{status}</span>
                </div>
            )}

            {activeErrorList.length > 0 && (
                <div
                    role="alert"
                    style={{
                        display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                        padding: '0.68rem 0.85rem', borderRadius: '10px',
                        background: 'rgba(220, 38, 38, 0.08)', border: '1px solid rgba(220, 38, 38, 0.35)',
                        color: '#b91c1c', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.95rem',
                    }}
                >
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '0.08rem', color: '#dc2626' }} />
                    <div>{activeErrorList[0]}</div>
                </div>
            )}

            {loginMode === 'password' ? (
                <form onSubmit={submit} method="post" action={route('login')} autoComplete="on">
                    <div className="form-group">
                        <InputLabel htmlFor="email" value="Email Address" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            hasError={Boolean(errors.email)}
                            className="mt-1 block w-full"
                            autoComplete="username"
                            isFocused={true}
                            placeholder="you@example.com"
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                        <InputError message={errors.email} />
                    </div>

                    <PasswordField
                        id="password"
                        name="password"
                        label="Password"
                        value={data.password}
                        autoComplete="current-password"
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                        required
                        style={{ marginTop: '0.95rem' }}
                    />

                    <input
                        type="text"
                        name="website"
                        value={data.website}
                        onChange={(e) => setData('website', e.target.value)}
                        style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
                        tabIndex="-1"
                        aria-hidden="true"
                        autoComplete="off"
                    />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.95rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                            />
                            <span style={{ marginLeft: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                Remember me
                            </span>
                        </label>

                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                style={{ color: 'var(--accent-gold)', fontSize: '0.8rem', fontWeight: 600 }}
                            >
                                Forgot password?
                            </Link>
                        )}
                    </div>

                    <div style={{ marginTop: '1.35rem' }}>
                        <PrimaryButton style={{ width: '100%', cursor: 'pointer', display: 'flex', justifyContent: 'center' }} disabled={processing}>
                            {processing ? 'Signing In...' : 'Sign In to Portal'}
                        </PrimaryButton>
                    </div>
                </form>
            ) : (
                <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} method="post">
                    {loginMode === 'email_otp' ? (
                        <div className="form-group">
                            <InputLabel htmlFor="otp-email" value="Registered Email Address" />
                            <TextInput
                                id="otp-email"
                                type="email"
                                name="email"
                                value={otpForm.data.email}
                                hasError={Boolean(otpForm.errors.email)}
                                className="mt-1 block w-full"
                                autoComplete="username"
                                placeholder="student@example.com"
                                onChange={(e) => otpForm.setData('email', e.target.value)}
                                required
                            />
                            <InputError message={otpForm.errors.email} />
                        </div>
                    ) : (
                        <div className="form-group">
                            <InputLabel htmlFor="mobile-phone" value="Registered Mobile Number" />
                            <TextInput
                                id="mobile-phone"
                                type="tel"
                                name="phone"
                                value={otpForm.data.phone}
                                hasError={Boolean(otpForm.errors.phone)}
                                className="mt-1 block w-full"
                                autoComplete="tel"
                                placeholder="+91 98765 43210"
                                onChange={(e) => otpForm.setData('phone', e.target.value)}
                                required
                            />
                            <InputError message={otpForm.errors.phone} />
                        </div>
                    )}

                    {otpSent && (
                        <>
                            <div className="form-group" style={{ marginTop: '0.95rem' }}>
                                <InputLabel htmlFor="otp-code" value="6-Digit Verification OTP" />
                                <TextInput
                                    id="otp-code"
                                    type="text"
                                    inputMode="numeric"
                                    pattern="\d{6}"
                                    maxLength={6}
                                    name="otp"
                                    value={otpForm.data.otp}
                                    hasError={Boolean(otpForm.errors.otp)}
                                    className="mt-1 block w-full"
                                    placeholder="000000"
                                    style={{ letterSpacing: '0.28em', fontFamily: 'monospace', fontWeight: 800, fontSize: '1.05rem', textAlign: 'center' }}
                                    onChange={(e) => otpForm.setData('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    required
                                />
                                <InputError message={otpForm.errors.otp} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.95rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                    <Checkbox
                                        name="remember"
                                        checked={otpForm.data.remember}
                                        onChange={(e) => otpForm.setData('remember', e.target.checked)}
                                    />
                                    <span style={{ marginLeft: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                        Remember me
                                    </span>
                                </label>
                                <button
                                    type="button"
                                    disabled={otpForm.processing}
                                    onClick={handleRequestOtp}
                                    style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                                >
                                    Resend OTP
                                </button>
                            </div>
                        </>
                    )}

                    <input
                        type="text"
                        name="website"
                        value={otpForm.data.website}
                        onChange={(e) => otpForm.setData('website', e.target.value)}
                        style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
                        tabIndex="-1"
                        aria-hidden="true"
                        autoComplete="off"
                    />

                    <div style={{ marginTop: '1.3rem' }}>
                        <PrimaryButton style={{ width: '100%', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem' }} disabled={otpForm.processing}>
                            <KeyRound size={15} />
                            {otpForm.processing
                                ? (otpSent ? 'Verifying OTP...' : 'Sending OTP...')
                                : (otpSent ? 'Verify OTP & Sign In' : (loginMode === 'email_otp' ? 'Email 6-Digit Login OTP' : 'Send 6-Digit Login OTP'))}
                        </PrimaryButton>
                    </div>

                    {!otpSent && (
                        <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-secondary)', textAlign: 'center', lineHeight: 1.5 }}>
                            Already received a code?{' '}
                            <button type="button" onClick={() => setOtpSent(true)} style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontWeight: 700, cursor: 'pointer' }}>
                                Enter OTP code
                            </button>
                        </div>
                    )}
                </form>
            )}

            {canRegister && (
                <div style={{ marginTop: '1.05rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    New to {siteName}?{' '}
                    <Link href={route('register')} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                        Create Student Account
                    </Link>
                </div>
            )}
        </GuestLayout>
    );
}
