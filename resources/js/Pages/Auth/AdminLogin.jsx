import React, { useEffect } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordField from '@/Components/PasswordField';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, ShieldCheck } from 'lucide-react';

export default function AdminLogin({ status, loginUrl = '/admin/login' }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
        website: '', // Honeypot trap
    });

    useEffect(() => {
        return () => reset('password');
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(loginUrl);
    };

    return (
        <GuestLayout portalLabel="Administrator Portal">
            <Head title={pageTitle('Administrator Login', settings)} />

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
                    Authorized {siteName} staff only. All sign-in attempts are audited.
                </p>
            </div>

            {status && (
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid var(--success)', color: 'var(--success)', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem', textAlign: 'center' }}>
                    {status}
                </div>
            )}

            {Object.keys(errors || {}).length > 0 && (
                <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.68rem 0.85rem', borderRadius: '10px', background: 'rgba(220, 38, 38, 0.08)', border: '1px solid rgba(220, 38, 38, 0.35)', color: '#b91c1c', fontSize: '0.78rem', fontWeight: 600, marginBottom: '1rem' }}>
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '0.08rem', color: '#dc2626' }} />
                    <div>{errors.email || errors.password || 'Invalid administrator credentials.'}</div>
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
                        hasError={Boolean(errors.email)}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        isFocused={true}
                        placeholder="admin@example.com"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} />
                </div>

                <PasswordField
                    id="admin-password"
                    name="password"
                    label="Password"
                    value={data.password}
                    autoComplete="current-password"
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                    required
                    style={{ marginTop: '1.1rem' }}
                />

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
