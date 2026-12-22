import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { getSiteName, pageTitle } from '@/lib/branding';
import {
    AlertTriangle, ArrowLeft, ArrowRight, BookOpen, Clock,
    CreditCard, ShoppingCart, Trash2, User
} from 'lucide-react';

function formatMoney(amount, currency = 'INR') {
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

function StageBadge({ status }) {
    const map = {
        payment_abandoned: { label: 'Payment Incomplete / Abandoned', bg: 'rgba(239,68,68,0.14)', color: '#ef4444' },
        checkout_started: { label: 'Checkout Started', bg: 'rgba(245,158,11,0.15)', color: '#d97706' },
        in_cart: { label: 'Saved in Cart', bg: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)' },
    };
    const meta = map[status] || { label: status, bg: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)' };

    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.28rem',
            padding: '0.22rem 0.65rem', borderRadius: '999px',
            fontSize: '0.72rem', fontWeight: 700, background: meta.bg, color: meta.color,
        }}>
            {meta.label}
        </span>
    );
}

export default function Cart({
    cartItems = [],
    pendingOfflineCourses = {},
    currency = 'INR',
    gatewayEnabled = false,
    canSelfEnroll = false,
}) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const { askConfirm, confirmModal } = useConfirmDialog();
    const handleRemove = (item) => {
        askConfirm({
            title: 'Remove Course From Cart',
            message: `Remove "${item.course?.title || 'this course'}" from your cart?`,
            confirmLabel: 'Remove Course',
            tone: 'danger',
            onConfirm: () => router.delete(`/student/cart/${item.route_key}`, { preserveScroll: true }),
        });
    };

    const handleFreeEnroll = (courseKey) => {
        router.post(`/student/courses/${courseKey}/enroll`, {}, { preserveScroll: true });
    };

    const totalAmount = cartItems.reduce((sum, item) => {
        const p = Number(item.course?.effective_price ?? item.amount ?? 0);
        return sum + p;
    }, 0);

    return (
        <StudentLayout title="Course Cart">
            <Head title={pageTitle('Course Cart — Student Portal', settings)} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        Courses saved for enrollment or awaiting payment completion ({cartItems.length} item{cartItems.length === 1 ? '' : 's'}).
                    </div>
                </div>
                <Link href="/student/courses" className="btn btn-secondary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ArrowLeft size={14} /> Browse Programs
                </Link>
            </div>

            {cartItems.length === 0 ? (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '3rem 2rem', textAlign: 'center' }}>
                    <ShoppingCart size={36} style={{ color: 'var(--accent-gold)', marginBottom: '0.75rem', opacity: 0.75 }} />
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 0.4rem' }}>Your Course Cart Is Empty</h2>
                    <p style={{ margin: '0 auto 1.25rem', maxWidth: '460px', color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                        Add any {siteName} program to your cart to compare tracks or resume checkout whenever you are ready.
                    </p>
                    <Link href="/student/courses" className="btn btn-primary">
                        Explore Available Courses
                    </Link>
                </div>
            ) : (
                <div className="c2w-editor-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(min(100%, 340px), 1.45fr) minmax(min(100%, 260px), 0.85fr)', gap: '1.4rem', alignItems: 'start' }}>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {cartItems.map(item => {
                            const course = item.course || {};
                            const effectivePrice = Number(course.effective_price ?? item.amount ?? 0);
                            const pendingReceipt = pendingOfflineCourses?.[course.id];

                            return (
                                <div key={item.id} style={{
                                    background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: '16px', overflow: 'hidden', display: 'grid',
                                    gridTemplateColumns: course.thumbnail ? 'minmax(120px, 175px) 1fr' : '1fr',
                                }}>
                                    {course.thumbnail && (
                                        <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', minHeight: '150px', objectFit: 'cover' }} />
                                    )}
                                    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem', flexWrap: 'wrap' }}>
                                            <div>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>
                                                    {course.category || 'Cohort Track'}
                                                </span>
                                                <h3 style={{ margin: '0.15rem 0', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                                    {course.title}
                                                </h3>
                                            </div>
                                            <StageBadge status={item.status} />
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                            <span><BookOpen size={12} style={{ verticalAlign: 'middle', color: 'var(--accent-gold)' }} /> {course.published_lessons_count || course.total_lessons || 0} Lessons</span>
                                            <span><Clock size={12} style={{ verticalAlign: 'middle', color: 'var(--accent-gold)' }} /> {course.duration}</span>
                                            {(course.instructor?.name || course.instructor_name) && (
                                                <span><User size={12} style={{ verticalAlign: 'middle', color: 'var(--accent-gold)' }} /> {course.instructor?.name || course.instructor_name}</span>
                                            )}
                                        </div>

                                        {item.status === 'payment_abandoned' && item.abandoned_reason && (
                                            <div style={{
                                                padding: '0.55rem 0.75rem', borderRadius: '8px',
                                                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
                                                fontSize: '0.76rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.4rem',
                                            }}>
                                                <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                                                <span>Last attempt: {item.abandoned_reason}</span>
                                            </div>
                                        )}

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', paddingTop: '0.7rem', marginTop: '0.2rem', borderTop: '1px solid var(--border-color)' }}>
                                            <strong style={{ fontSize: '1.15rem', color: 'var(--accent-gold)' }}>
                                                {formatMoney(effectivePrice, currency)}
                                            </strong>

                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                {pendingReceipt ? (
                                                    <Link href="/student/payments" className="btn btn-secondary btn-small">
                                                        Pending Offline ({pendingReceipt})
                                                    </Link>
                                                ) : effectivePrice > 0 && gatewayEnabled ? (
                                                    <Link href={`/student/courses/${course.route_key}/checkout`} className="btn btn-primary btn-small" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                        <CreditCard size={13} /> Proceed to Checkout <ArrowRight size={13} />
                                                    </Link>
                                                ) : canSelfEnroll && effectivePrice <= 0 ? (
                                                    <button type="button" onClick={() => handleFreeEnroll(course.route_key)} className="btn btn-primary btn-small">
                                                        Enroll Free Now
                                                    </button>
                                                ) : (
                                                    <Link href="/contact" className="btn btn-primary btn-small">
                                                        Contact Admissions
                                                    </Link>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => handleRemove(item)}
                                                    className="btn btn-danger btn-small"
                                                    title="Remove from cart"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.4rem' }}>
                        <h2 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 1rem' }}>Cart Summary</h2>
                        <div style={{ display: 'grid', gap: '0.6rem', fontSize: '0.86rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Saved Courses</span>
                                <strong>{cartItems.length}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem' }}>
                                <span style={{ fontWeight: 700 }}>Estimated Total</span>
                                <strong style={{ color: 'var(--accent-gold)' }}>{formatMoney(totalAmount, currency)}</strong>
                            </div>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 1rem' }}>
                            Select <strong>Proceed to Checkout</strong> on any course to pay online with Razorpay or submit an Offline Bank / UPI payment proof. Need assistance or a scholarship? Contact Admissions.
                        </p>
                        <Link href="/student/payments" className="btn btn-secondary" style={{ width: '100%', textAlign: 'center', display: 'block' }}>
                            View Payment History
                        </Link>
                    </div>
                </div>
            )}
            {confirmModal}
        </StudentLayout>
    );
}
