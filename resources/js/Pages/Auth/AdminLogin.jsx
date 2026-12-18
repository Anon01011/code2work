import React, { useEffect, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function AdminLogin({ status, loginUrl = '/admin/login' }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
        website: '', // Honeypot trap
    });

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        return () => reset('password');
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(loginUrl);
    };

    return (
        <GuestLayout portalLabel="Administrator Portal">
            <Head title="Administrator Login | CODE2WORK" />

            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.32rem 0.85rem', borderRadius: '20px',
                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                    fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.75rem',
                }}>
                    <ShieldCheck size={14} /> Restricted Admin Console
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    Administrator Sign In
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                    Authorized CODE2WORK staff only. All sign-in attempts are audited.
                </p>
            </div>

            {status && (
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid var(--success)', color: 'var(--success)', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem', textAlign: 'center' }}>
                    {status}
                </div>
            )}

            <form onSubmit={submit} method="post" action={loginUrl} autoComplete="on">
                <div className="form-group">
                    <InputLabel htmlFor="admin-email" value="Administrator Email" />
                    <TextInput
                        id="admin-email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        isFocused={true}
                        placeholder="admin@code2work.io"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="form-group" style={{ marginTop: '1.1rem' }}>
                    <InputLabel htmlFor="admin-password" value="Password" />
                    <div style={{ position: 'relative' }}>
                        <TextInput
                            id="admin-password"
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

                {/* Honeypot placed after credential fields so browsers reliably offer Save Password */}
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
                        <span style={{ marginLeft: '0.5rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Remember session</span>
                    </label>
                </div>

                <div style={{ marginTop: '1.5rem' }}>
                    <PrimaryButton style={{ width: '100%', display: 'flex', justifyContent: 'center' }} disabled={processing}>
                        {processing ? 'Verifying Admin...' : 'Access Admin Console'}
                    </PrimaryButton>
                </div>

                <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Looking for Student Portal?{' '}
                    <Link href={route('login')} style={{ color: 'var(--accent-gold)', fontWeight: 700, textDecoration: 'none' }}>
                        Student Login →
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
