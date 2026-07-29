import React, { useEffect, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';

export default function Login({ status, canResetPassword }) {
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
        <GuestLayout>
            <Head title="Admin Login Gateway" />

            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.4rem', color: 'var(--accent-gold)', letterSpacing: '0.15em', marginBottom: '0.5rem' }}>
                    ADMINISTRATIVE GATEWAY
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', letterSpacing: '0.05em' }}>
                    Lumira Media SaaS CMS Controller
                </p>
            </div>

            {status && (
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(50,200,50,0.1)', border: '1px solid rgba(50,200,50,0.3)', color: '#a3eba3', borderRadius: 'var(--border-radius)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                {/* Honeypot field - invisible to humans, tricks bots */}
                <input
                    type="text"
                    name="website"
                    value={data.website}
                    onChange={(e) => setData('website', e.target.value)}
                    style={{ display: 'none', position: 'absolute', left: '-9999px' }}
                    tabIndex="-1"
                    autoComplete="off"
                />

                <div className="form-group">

                    <InputLabel htmlFor="email" value="Admin Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="form-group" style={{ marginTop: '1.25rem' }}>
                    <style>{`
                        .password-toggle-btn {
                            color: var(--text-secondary);
                            transition: color 0.2s ease-in-out;
                        }
                        .password-toggle-btn:hover {
                            color: var(--accent-gold) !important;
                        }
                    `}</style>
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
                            className="password-toggle-btn"
                            style={{
                                position: 'absolute',
                                right: '0.75rem',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '0.25rem',
                            }}
                            title={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? (
                                <EyeOff size={18} />
                            ) : (
                                <Eye size={18} />
                            )}
                        </button>
                    </div>
                    <InputError message={errors.password} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                        />
                        <span style={{ marginLeft: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            Remember me
                        </span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            style={{ color: 'var(--accent-gold)', fontSize: '0.8rem', textDecoration: 'underline' }}
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <PrimaryButton style={{ width: '100%', cursor: 'pointer', display: 'flex', justifyContent: 'center' }} disabled={processing}>
                        {processing ? 'Verifying Gateway...' : 'Enter Admin Panel'}
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
