import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        target_role: 'Full Stack Developer',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Student Registration | CODE2WORK" />

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary, #0f172a)', marginBottom: '0.3rem' }}>
                    Join CODE2WORK
                </h2>
                <p style={{ color: 'var(--text-secondary, #475569)', fontSize: '0.84rem' }}>
                    Create your student account to access courses, labs, and career prep.
                </p>
            </div>

            <form onSubmit={submit}>
                <div className="form-group">
                    <InputLabel htmlFor="name" value="Full Name" />
                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />
                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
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

                <div className="form-group" style={{ marginTop: '1rem' }}>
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

                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <InputLabel htmlFor="password" value="Password" />
                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />
                    <InputError message={errors.password} className="mt-2" />
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                        Must be 8+ characters with uppercase, lowercase, number, and symbol (and cannot match your email).
                    </div>
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <InputLabel htmlFor="password_confirmation" value="Confirm Password" />
                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                    />
                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                <div style={{ marginTop: '1.5rem' }}>
                    <PrimaryButton style={{ width: '100%', display: 'flex', justifyContent: 'center' }} disabled={processing}>
                        {processing ? 'Creating Account...' : 'Create Student Account'}
                    </PrimaryButton>
                </div>

                <div style={{ marginTop: '1.15rem', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Already enrolled?{' '}
                    <Link href={route('login')} style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                        Sign In
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
