import React, { useEffect, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import PasswordField from '@/Components/PasswordField';
import { getSiteName, pageTitle } from '@/lib/branding';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { GraduationCap, KeyRound, Mail, Smartphone } from 'lucide-react';

export default function Login({ status, canResetPassword, canRegister = true }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const otpEnabled = settings?.enable_mobile_otp_login === '1';
    const [loginMode, setLoginMode] = useState('email'); // email | mobile_otp
    const [otpSent, setOtpSent] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
        website: '', // Honeypot field for bot detection
    });

    const otpForm = useForm({
        phone: '',
        otp: '',
        remember: false,
        website: '', // Honeypot field
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    const handleRequestOtp = (e) => {
        e.preventDefault();
        otpForm.post(route('login.otp.request'), {
            preserveScroll: true,
            onSuccess: () => setOtpSent(true),
        });
    };

    const handleVerifyOtp = (e) => {
        e.preventDefault();
        otpForm.post(route('login.otp.verify'), {
            preserveScroll: true,
        });
    };

    return (
        <GuestLayout portalLabel="Student Learning Portal">
            <Head title={pageTitle('Student Login', settings)} />

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.3rem 0.8rem', borderRadius: '20px',
                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                    fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.75rem',
                }}>
                    <GraduationCap size={14} /> Student Portal
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    Student Portal Login
                </h2>
                <p style={{ color: 'var(--text-secondary, #475569)', fontSize: '0.84rem' }}>
                    Access your courses, assignments, live projects, and certificates.
                </p>
            </div>

            {otpEnabled && (
                <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem',
                    padding: '0.3rem', borderRadius: '10px', background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)', marginBottom: '1.25rem',
                }}>
                    <button
                        type="button"
                        onClick={() => setLoginMode('email')}
                        style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                            padding: '0.52rem 0.6rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
                            fontSize: '0.8rem', fontWeight: 700,
                            background: loginMode === 'email' ? 'var(--btn-primary-bg, var(--accent-gold))' : 'transparent',
                            color: loginMode === 'email' ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-secondary)',
                        }}
                    >
                        <Mail size={14} /> Email &amp; Password
                    </button>
                    <button
                        type="button"
                        onClick={() => setLoginMode('mobile_otp')}
                        style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                            padding: '0.52rem 0.6rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
                            fontSize: '0.8rem', fontWeight: 700,
                            background: loginMode === 'mobile_otp' ? 'var(--btn-primary-bg, var(--accent-gold))' : 'transparent',
                            color: loginMode === 'mobile_otp' ? 'var(--btn-primary-text, #ffffff)' : 'var(--text-secondary)',
                        }}
                    >
                        <Smartphone size={14} /> Mobile + OTP
                    </button>
                </div>
            )}

            {status && (
                <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #10b981', color: '#065f46', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.84rem', textAlign: 'center' }}>
                    {status}
                </div>
            )}

            {(!otpEnabled || loginMode === 'email') ? (
                <form onSubmit={submit} method="post" action={route('login')} autoComplete="on">
                    <div className="form-group">
                        <InputLabel htmlFor="email" value="Email Address" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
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
                        style={{ marginTop: '1.1rem' }}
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

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                            />
                            <span style={{ marginLeft: '0.5rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                                Remember me
                            </span>
                        </label>

                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                style={{ color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 600 }}
                            >
                                Forgot password?
                            </Link>
                        )}
                    </div>

                    <div style={{ marginTop: '1.75rem' }}>
                        <PrimaryButton style={{ width: '100%', cursor: 'pointer', display: 'flex', justifyContent: 'center' }} disabled={processing}>
                            {processing ? 'Signing In...' : 'Sign In to Portal'}
                        </PrimaryButton>
                    </div>
                </form>
            ) : (
                <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} method="post">
                    <div className="form-group">
                        <InputLabel htmlFor="mobile-phone" value="Registered Mobile Number" />
                        <TextInput
                            id="mobile-phone"
                            type="tel"
                            name="phone"
                            value={otpForm.data.phone}
                            className="mt-1 block w-full"
                            autoComplete="tel"
                            placeholder="+91 98765 43210"
                            onChange={(e) => otpForm.setData('phone', e.target.value)}
                            required
                        />
                        <InputError message={otpForm.errors.phone} />
                    </div>

                    {otpSent && (
                        <>
                            <div className="form-group" style={{ marginTop: '1.1rem' }}>
                                <InputLabel htmlFor="mobile-otp" value="6-Digit Verification OTP" />
                                <TextInput
                                    id="mobile-otp"
                                    type="text"
                                    inputMode="numeric"
                                    pattern="\d{6}"
                                    maxLength={6}
                                    name="otp"
                                    value={otpForm.data.otp}
                                    className="mt-1 block w-full"
                                    placeholder="000000"
                                    style={{ letterSpacing: '0.28em', fontFamily: 'monospace', fontWeight: 800, fontSize: '1.05rem', textAlign: 'center' }}
                                    onChange={(e) => otpForm.setData('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    required
                                />
                                <InputError message={otpForm.errors.otp} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.1rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                    <Checkbox
                                        name="remember"
                                        checked={otpForm.data.remember}
                                        onChange={(e) => otpForm.setData('remember', e.target.checked)}
                                    />
                                    <span style={{ marginLeft: '0.5rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                                        Remember me
                                    </span>
                                </label>
                                <button
                                    type="button"
                                    disabled={otpForm.processing}
                                    onClick={handleRequestOtp}
                                    style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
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

                    <div style={{ marginTop: '1.5rem' }}>
                        <PrimaryButton style={{ width: '100%', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem' }} disabled={otpForm.processing}>
                            <KeyRound size={15} />
                            {otpForm.processing
                                ? (otpSent ? 'Verifying OTP...' : 'Sending OTP...')
                                : (otpSent ? 'Verify OTP & Sign In' : 'Send 6-Digit Login OTP')}
                        </PrimaryButton>
                    </div>

                    {!otpSent && (
                        <div style={{ marginTop: '0.85rem', fontSize: '0.78rem', color: 'var(--text-secondary)', textAlign: 'center', lineHeight: 1.5 }}>
                            Already received a code?{' '}
                            <button type="button" onClick={() => setOtpSent(true)} style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontWeight: 700, cursor: 'pointer' }}>
                                Enter OTP code
                            </button>
                        </div>
                    )}
                </form>
            )}

            {canRegister && (
                <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    New to {siteName}?{' '}
                    <Link href={route('register')} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                        Create Student Account
                    </Link>
                </div>
            )}
        </GuestLayout>
    );
}
