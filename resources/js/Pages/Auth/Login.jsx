import React, { useEffect, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, GraduationCap } from 'lucide-react';

export default function Login({ status, canResetPassword, canRegister = true }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
        website: '', // Honeypot field for bot detection
    });

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <GuestLayout portalLabel="Student Learning Portal">
            <Head title="Student Login | CODE2WORK" />

            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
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

            {status && (
                <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #10b981', color: '#065f46', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem', textAlign: 'center' }}>
                    {status}
                </div>
            )}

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
                        placeholder="you@code2work.io"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="form-group" style={{ marginTop: '1.1rem' }}>
                    <InputLabel htmlFor="password" value="Password" />
                    <div style={{ position: 'relative' }}>
                        <TextInput
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            className="mt-1 block w-full"
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
                            required
                            style={{ paddingRight: '2.5rem' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute', right: '0.75rem', top: '50%',
                                transform: 'translateY(-50%)', background: 'none', border: 'none',
                                cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex',
                            }}
                            title={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    <InputError message={errors.password} />
                </div>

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

                {canRegister && (
                    <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        New to CODE2WORK?{' '}
                        <Link href={route('register')} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                            Create Student Account
                        </Link>
                    </div>
                )}
            </form>
        </GuestLayout>
    );
}
