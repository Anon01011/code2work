import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { pageTitle } from '@/lib/branding';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';

export default function ForgotPassword({ status }) {
    const { settings } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout portalLabel="Account Recovery">
            <Head title={pageTitle('Forgot Password', settings)} />

            <div style={{ textAlign: 'center', marginBottom: '1.4rem' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.3rem 0.8rem', borderRadius: '20px',
                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                    fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.75rem',
                }}>
                    <KeyRound size={14} /> Password Reset
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    Forgot Your Password?
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', lineHeight: 1.55 }}>
                    Enter the email address associated with your account and we will send you a secure one-time password reset link.
                </p>
            </div>

            {status && (
                <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #10b981', color: '#065f46', borderRadius: '8px', marginBottom: '1.15rem', fontSize: '0.84rem', textAlign: 'center' }}>
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                <div className="form-group">
                    <InputLabel htmlFor="email" value="Account Email Address" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        isFocused={true}
                        placeholder="you@example.com"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div style={{ marginTop: '1.4rem' }}>
                    <PrimaryButton style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem' }} disabled={processing}>
                        <Mail size={15} />
                        {processing ? 'Sending Reset Email...' : 'Email Password Reset Link'}
                    </PrimaryButton>
                </div>

                <div style={{ marginTop: '1.15rem', textAlign: 'center', fontSize: '0.84rem' }}>
                    <Link href={route('login')} style={{ color: 'var(--accent-gold)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}>
                        <ArrowLeft size={14} /> Back to Student Login
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
