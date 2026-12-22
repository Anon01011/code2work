import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { pageTitle } from '@/lib/branding';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { MailCheck } from 'lucide-react';

export default function VerifyEmail({ status }) {
    const { settings, flash } = usePage().props;
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <GuestLayout portalLabel="Verify Your Email">
            <Head title={pageTitle('Email Verification', settings)} />

            <div style={{ textAlign: 'center', marginBottom: '1.4rem' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.3rem 0.8rem', borderRadius: '20px',
                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)',
                    fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    marginBottom: '0.75rem',
                }}>
                    <MailCheck size={14} /> Account Verification
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                    Verify Your Email Address
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', lineHeight: 1.6 }}>
                    Click the verification button in the email we just sent you. If you didn&apos;t see it, click below to resend a fresh link.
                </p>
            </div>

            {status === 'verification-link-sent' && (
                <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #10b981', color: '#065f46', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.84rem', textAlign: 'center' }}>
                    A fresh verification link has been sent to your registered email address.
                </div>
            )}

            {flash?.error && (
                <div role="alert" style={{ padding: '0.8rem 0.9rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.84rem', lineHeight: 1.5 }}>
                    {flash.error}
                </div>
            )}

            <form onSubmit={submit} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <PrimaryButton disabled={processing}>
                    {processing ? 'Sending...' : 'Resend Verification Email'}
                </PrimaryButton>

                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.84rem', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
                >
                    Log Out
                </Link>
            </form>
        </GuestLayout>
    );
}
