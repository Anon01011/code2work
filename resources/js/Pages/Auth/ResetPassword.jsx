import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordField from '@/Components/PasswordField';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { pageTitle } from '@/lib/branding';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';

export default function ResetPassword({ token, email }) {
    const { settings } = usePage().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout portalLabel="Create New Password">
            <Head title={pageTitle('Reset Password', settings)} />

            <div style={{ textAlign: 'center', marginBottom: '1.4rem' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.3rem 0.8rem', borderRadius: '20px',
                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                    fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.75rem',
                }}>
                    <ShieldCheck size={14} /> Security Update
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
                    Choose a Strong Password
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                    Use at least 8 characters including uppercase, lowercase, number, and symbol (never matching your email).
                </p>
            </div>

            <form onSubmit={submit}>
                <div className="form-group">
                    <InputLabel htmlFor="email" value="Email Address" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <PasswordField
                    id="password"
                    name="password"
                    label="New Password"
                    value={data.password}
                    autoComplete="new-password"
                    isFocused={true}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                    required
                    style={{ marginTop: '1rem' }}
                />

                <PasswordField
                    id="password_confirmation"
                    name="password_confirmation"
                    label="Confirm New Password"
                    value={data.password_confirmation}
                    autoComplete="new-password"
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    error={errors.password_confirmation}
                    required
                    style={{ marginTop: '1rem' }}
                />

                <div style={{ marginTop: '1.5rem' }}>
                    <PrimaryButton style={{ width: '100%', display: 'flex', justifyContent: 'center' }} disabled={processing}>
                        {processing ? 'Updating Password...' : 'Reset Password'}
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
