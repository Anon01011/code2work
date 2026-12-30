import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import { Award, CheckCircle2, Clock, CreditCard, Lock, PlusCircle, Play, ShoppingCart, User, BookOpen } from 'lucide-react';

function formatCoursePrice(amount, currency = 'INR') {
    const val = Number(amount || 0);
    if (val <= 0) return 'Free';
    try {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency || 'INR',
            maximumFractionDigits: val % 1 === 0 ? 0 : 2,
        }).format(val);
    } catch {
        return `${currency || 'INR'} ${val.toFixed(2)}`;
    }
}

export default function Courses({
    enrollments = [],
    availableCourses = [],
    canSelfEnroll = false,
    gatewayCheckoutEnabled = false,
    pendingPaymentsByCourse = {},
    paymentCurrency = 'INR',
}) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const handleEnroll = (courseId) => {
        router.post(`/student/courses/${courseId}/enroll`, {}, { preserveScroll: true });
    };

    const handleAddToCart = (courseId) => {
        router.post(`/student/cart/add/${courseId}`, { source: 'student_catalog', go_to_cart: false }, { preserveScroll: true });
    };

    return (
        <StudentLayout title="My Courses">
            <Head title={pageTitle('My Courses — Student Portal', settings)} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    Enrolled Programs ({enrollments.length})
                </h2>
                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <Link href="/student/cart" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <ShoppingCart size={14} /> View Cart
                    </Link>
                    <Link href="/student/payments" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <CreditCard size={14} /> Payment History &amp; Receipts
                    </Link>
                </div>
            </div>

            {enrollments.length === 0 ? (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '2.25rem', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                        <Lock size={16} style={{ color: 'var(--accent-gold)' }} /> No Active Courses Yet
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>
                        {(canSelfEnroll || gatewayCheckoutEnabled)
                            ? 'Choose any available program below to enroll or complete payment checkout and unlock lessons, materials, and assignments.'
                            : `Course enrollment is assigned by your ${siteName} advisor. Once assigned, your courses, study materials, and assignments will appear here automatically.`}
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                    {enrollments.map(en => (
                        <div key={en.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            {en.course?.thumbnail && (
                                <img src={en.course.thumbnail} alt={en.course.title} style={{ width: '100%', height: '165px', objectFit: 'cover' }} />
                            )}
                            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>{en.course?.category}</span>
                                    <span style={{
                                        padding: '0.2rem 0.65rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                                        background: en.status === 'completed' ? 'rgba(16,185,129,0.14)' : 'var(--accent-gold-subtle)',
                                        color: en.status === 'completed' ? '#059669' : 'var(--accent-gold)',
                                    }}>
                                        {en.status}
                                    </span>
                                </div>
                                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>{en.course?.title}</h3>
                                {(en.course?.instructor?.name || en.course?.instructor_name) && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.55rem' }}>
                                        <User size={13} style={{ color: 'var(--accent-gold)' }} />
                                        <span>Instructor: {en.course?.instructor?.name || en.course?.instructor_name}</span>
                                        {en.course?.instructor?.title && (
                                            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>• {en.course.instructor.title}</span>
                                        )}
                                    </div>
                                )}
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '0.9rem', flex: 1 }}>{en.course?.description}</p>
                                {Array.isArray(en.course?.modules) && en.course.modules.length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.95rem' }}>
                                        {en.course.modules.slice(0, 4).map((m, idx) => (
                                            <span key={idx} style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.18rem 0.5rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                                {idx + 1}. {m}
                                            </span>
                                        ))}
                                        {en.course.modules.length > 4 && (
                                            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent-gold)', alignSelf: 'center' }}>+{en.course.modules.length - 4} more</span>
                                        )}
                                    </div>
                                )}

                                <div style={{ marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                                        <span>{en.completed_lessons} / {en.course?.published_lessons_count || en.course?.total_lessons || 0} Lessons</span>
                                        <span style={{ color: 'var(--accent-gold)' }}>{en.progress_percent}%</span>
                                    </div>
                                    <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
                                        <div style={{ width: `${en.progress_percent}%`, height: '100%', background: 'var(--brand-gradient)' }} />
                                    </div>
                                    {en.current_lesson && en.progress_percent < 100 && (
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.45rem' }}>
                                            Up next: <strong style={{ color: 'var(--text-primary)' }}>{en.current_lesson.title}</strong>
                                        </div>
                                    )}
                                    {en.installment_summary && en.installment_summary.remaining_balance > 0 && (
                                        <div style={{ marginTop: '0.6rem', padding: '0.55rem 0.72rem', borderRadius: '8px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.74rem' }}>
                                            <span style={{ color: '#b45309', fontWeight: 700 }}>
                                                Installment Balance: {formatCoursePrice(en.installment_summary.remaining_balance, paymentCurrency)}
                                            </span>
                                            <Link href={`/student/courses/${en.course_route_key || en.course?.route_key}/checkout`} style={{ color: 'var(--accent-gold)', fontWeight: 800, textDecoration: 'underline' }}>
                                                Pay Next Installment &rarr;
                                            </Link>
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                                    <Link
                                        href={`/student/courses/${en.course_route_key || en.course?.route_key}`}
                                        style={{
                                            flex: 1, padding: '0.68rem 1rem', borderRadius: '8px', border: 'none',
                                            background: 'var(--btn-primary-bg, var(--accent-gold))',
                                            color: 'var(--btn-primary-text, #ffffff)',
                                            fontWeight: 700, fontSize: '0.83rem', textDecoration: 'none',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                        }}
                                    >
                                        {en.progress_percent >= 100
                                            ? <><CheckCircle2 size={15} /> Review Course Lessons</>
                                            : (en.completed_lessons > 0
                                                ? <><Play size={14} /> Resume Course</>
                                                : <><Play size={14} /> Start Learning</>)}
                                    </Link>
                                    {en.certificate_id && (
                                        <Link
                                            href={`/student/certificates/${en.certificate_route_key}`}
                                            style={{
                                                padding: '0.68rem 0.9rem', borderRadius: '8px',
                                                border: '1px solid rgba(16,185,129,0.35)', background: 'rgba(16,185,129,0.12)',
                                                color: '#059669', fontWeight: 700, fontSize: '0.8rem', textDecoration: 'none',
                                                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                            }}
                                        >
                                            <Award size={14} /> Certificate
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {(canSelfEnroll || gatewayCheckoutEnabled) && availableCourses.length > 0 && (
                <>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                        Available {siteName} Programs
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.25rem' }}>
                        {availableCourses.map(c => {
                            const effectivePrice = Number(c.effective_price ?? 0);
                            const pendingPay = pendingPaymentsByCourse[c.id];
                            return (
                                <div key={c.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>{c.duration} • {c.level}</span>
                                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                            {formatCoursePrice(effectivePrice, paymentCurrency)}
                                        </span>
                                    </div>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{c.title}</h3>
                                    {(c.instructor?.name || c.instructor_name) && (
                                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                            Lead Faculty: <strong style={{ color: 'var(--text-primary)' }}>{c.instructor?.name || c.instructor_name}</strong>
                                        </div>
                                    )}
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, flex: 1 }}>{c.description}</p>
                                    {c.installment_preview?.enabled && effectivePrice > 0 && (
                                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#059669', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.28)', padding: '0.32rem 0.6rem', borderRadius: '7px' }}>
                                            Installments available: {c.installment_preview.count} × from {formatCoursePrice(c.installment_preview.first_installment_amount, paymentCurrency)}
                                        </div>
                                    )}

                                    {pendingPay ? (
                                        <Link
                                            href="/student/payments"
                                            style={{
                                                marginTop: '0.5rem', padding: '0.65rem 1rem', borderRadius: '8px',
                                                border: '1px solid rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.12)',
                                                color: '#d97706', fontWeight: 700, fontSize: '0.82rem', textDecoration: 'none',
                                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                            }}
                                        >
                                            <Clock size={15} /> Pending Payment Verification ({pendingPay.receipt_number})
                                        </Link>
                                    ) : effectivePrice > 0 && gatewayCheckoutEnabled ? (
                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                                            <Link
                                                href={`/student/courses/${c.route_key}/checkout`}
                                                style={{
                                                    flex: 1, padding: '0.68rem 1rem', borderRadius: '8px', border: 'none',
                                                    background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #fff)',
                                                    fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none',
                                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                                }}
                                            >
                                                <CreditCard size={15} /> Enroll &amp; Pay ({formatCoursePrice(effectivePrice, paymentCurrency)})
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => handleAddToCart(c.route_key)}
                                                style={{
                                                    padding: '0.68rem 0.9rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                                    background: 'var(--bg-secondary)', color: 'var(--text-primary)',
                                                    fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                                                }}
                                            >
                                                <ShoppingCart size={14} /> Add to Cart
                                            </button>
                                        </div>
                                    ) : canSelfEnroll ? (
                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                                            <button
                                                type="button"
                                                onClick={() => handleEnroll(c.route_key)}
                                                style={{
                                                    flex: 1, padding: '0.65rem 1rem', borderRadius: '8px', border: 'none',
                                                    background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #fff)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                                                }}
                                            >
                                                <PlusCircle size={15} /> Enroll Free in Course
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleAddToCart(c.route_key)}
                                                style={{
                                                    padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                                    background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                                                }}
                                            >
                                                <ShoppingCart size={14} /> Add to Cart
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleAddToCart(c.route_key)}
                                            style={{
                                                marginTop: '0.5rem', padding: '0.65rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                                background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                                            }}
                                        >
                                            <ShoppingCart size={14} /> Add to Cart
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </StudentLayout>
    );
}
