import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import StudentLayout from '@/Layouts/StudentLayout';
import { getSiteName, pageTitle } from '@/lib/branding';
import { formatMoney } from '@/lib/currency';
import {
    AlertCircle, ArrowLeft, BookOpen, CheckCircle2, Clock, CreditCard,
    Landmark, Lock, ShieldCheck, Upload
} from 'lucide-react';

function loadRazorpayCheckoutScript() {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if (window.Razorpay) return Promise.resolve(true);

    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

export default function Checkout({
    course,
    publishedLessonsCount = 0,
    pendingPayment = null,
    hasEnrollment = false,
    installmentPlan = {},
    paymentSummary = {},
    gatewayConfig = {},
}) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const effectivePrice = Number(course?.effective_price ?? 0);
    const regularPrice = Number(course?.price ?? 0);
    const currency = gatewayConfig.currency || 'INR';
    const hasDiscount = !course?.is_free && course?.discount_price && effectivePrice < regularPrice;

    const hasStartedPayments = Boolean(paymentSummary?.has_started_payments);
    const remainingBalance = Number(paymentSummary?.remaining_balance ?? effectivePrice);
    const nextInstallment = paymentSummary?.next_installment || null;
    const installmentsAllowed = Boolean(installmentPlan?.enabled) && !hasStartedPayments;
    const showInstallmentSchedule = installmentsAllowed || hasStartedPayments;

    // 'full' | 'installment' | 'remaining'
    const [paymentMode, setPaymentMode] = useState(
        hasStartedPayments
            ? (nextInstallment ? 'installment' : 'remaining')
            : 'full'
    );

    const amountPayableNow = hasStartedPayments
        ? (paymentMode === 'remaining' || !nextInstallment
            ? remainingBalance
            : Math.min(remainingBalance, Number(nextInstallment.amount_due ?? remainingBalance)))
        : (paymentMode === 'installment' && installmentsAllowed
            ? Number(installmentPlan.first_installment_amount ?? effectivePrice)
            : effectivePrice);

    const razorpayEnabled = Boolean(gatewayConfig.razorpay_enabled);
    const offlineEnabled = Boolean(gatewayConfig.offline_payment_enabled);
    const [selectedGateway, setSelectedGateway] = useState(
        razorpayEnabled ? 'razorpay' : (offlineEnabled ? 'offline' : 'none')
    );
    const [razorpayBusy, setRazorpayBusy] = useState(false);
    const [gatewayError, setGatewayError] = useState('');

    const offlineForm = useForm({
        payment_mode: hasStartedPayments ? (nextInstallment ? 'installment' : 'remaining') : 'full',
        offline_reference: '',
        payment_method_label: gatewayConfig.offline_payment_title || 'Bank Transfer / UPI',
        offline_notes: '',
        proof_file: null,
    });

    const selectPaymentMode = (mode) => {
        setPaymentMode(mode);
        offlineForm.setData('payment_mode', mode);
    };

    const handleRazorpayCheckout = async () => {
        setGatewayError('');
        setRazorpayBusy(true);

        try {
            const orderRes = await window.axios.post(`/student/courses/${course.route_key}/razorpay/order`, {
                payment_mode: paymentMode,
            });
            const orderData = orderRes.data;

            const loaded = await loadRazorpayCheckoutScript();
            if (!loaded || !window.Razorpay) {
                setGatewayError('Unable to load Razorpay Checkout script. Please check your internet connection or use Offline Payment.');
                setRazorpayBusy(false);
                return;
            }

            const options = {
                key: orderData.key_id,
                amount: orderData.amount,
                currency: orderData.currency,
                name: siteName,
                description: orderData.course_title,
                order_id: orderData.order_id,
                prefill: {
                    name: orderData.student_name,
                    email: orderData.student_email,
                    contact: orderData.student_phone || undefined,
                },
                notes: {
                    receipt: orderData.receipt_number,
                    course_id: String(course.id),
                },
                theme: {
                    color: '#ff0000',
                },
                handler: async function (response) {
                    try {
                        const verifyRes = await window.axios.post('/student/razorpay/verify', {
                            payment_id: orderData.payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });
                        if (verifyRes.data?.redirect_url) {
                            window.location.href = verifyRes.data.redirect_url;
                        } else {
                            router.visit(`/student/courses/${course.route_key}`);
                        }
                    } catch (err) {
                        setGatewayError(err.response?.data?.message || 'Payment verification failed. Please contact Admissions.');
                        setRazorpayBusy(false);
                    }
                },
                modal: {
                    ondismiss: async function () {
                        try {
                            await window.axios.post('/student/razorpay/failed', {
                                payment_id: orderData.payment_id,
                                reason: 'Razorpay checkout popup closed before completion.',
                            });
                        } catch {
                            // Ignore telemetry error on dismiss
                        }
                        setRazorpayBusy(false);
                    },
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', async function (failResp) {
                const desc = failResp?.error?.description || 'Razorpay payment failed.';
                setGatewayError(desc);
                try {
                    await window.axios.post('/student/razorpay/failed', {
                        payment_id: orderData.payment_id,
                        reason: desc,
                    });
                } catch {
                    // Ignore telemetry error
                }
                setRazorpayBusy(false);
            });
            rzp.open();
        } catch (err) {
            setGatewayError(err.response?.data?.message || 'Unable to start Razorpay checkout.');
            setRazorpayBusy(false);
        }
    };

    const handleOfflineSubmit = (e) => {
        e.preventDefault();
        offlineForm.post(`/student/courses/${course.route_key}/offline-payment`, {
            forceFormData: true,
        });
    };

    const handleFreeEnroll = () => {
        router.post(`/student/courses/${course.route_key}/enroll`);
    };

    return (
        <StudentLayout title="Course Checkout">
            <Head title={pageTitle(`Checkout — ${course.title}`, settings)} />

            <div style={{ marginBottom: '1.15rem' }}>
                <Link href="/student/courses" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-gold)', fontWeight: 700, fontSize: '0.84rem', textDecoration: 'none' }}>
                    <ArrowLeft size={15} /> Back to My Courses
                </Link>
            </div>

            <div className="c2w-editor-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(min(100%, 340px), 1.35fr) minmax(min(100%, 280px), 0.9fr)', gap: '1.5rem', alignItems: 'start' }}>
                {/* Left: Payment Methods & Forms */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.6rem' }}>
                    <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '0 0 0.3rem', color: 'var(--text-primary)' }}>
                        Complete Enrollment &amp; Payment
                    </h1>
                    <p style={{ margin: '0 0 1.25rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                        Choose your preferred payment method to unlock structured lessons, labs, and certification.
                    </p>

                    {pendingPayment && (
                        <div style={{ padding: '1rem 1.15rem', borderRadius: '12px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.35)', marginBottom: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, color: '#d97706', marginBottom: '0.25rem' }}>
                                <Clock size={16} /> Offline Payment Awaiting Admin Verification
                            </div>
                            <div style={{ fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                                Receipt <strong>{pendingPayment.receipt_number}</strong> • Ref: <code>{pendingPayment.offline_reference}</code> ({formatMoney(pendingPayment.amount, pendingPayment.currency)}) is in the Admin review queue.
                            </div>
                            <Link href="/student/payments" style={{ display: 'inline-block', marginTop: '0.5rem', color: 'var(--accent-gold)', fontWeight: 700, fontSize: '0.82rem' }}>
                                View Payment History &rarr;
                            </Link>
                        </div>
                    )}

                    {gatewayError && (
                        <div style={{ padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.35)', color: '#dc2626', fontSize: '0.84rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <AlertCircle size={16} /> <span>{gatewayError}</span>
                        </div>
                    )}

                    {effectivePrice <= 0 ? (
                        <div style={{ padding: '1.25rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                            <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.4rem' }}>Free Open Track</div>
                            <p style={{ margin: '0 0 1rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                                {gatewayConfig.allow_student_self_enroll
                                    ? 'This program has zero tuition fee. Enroll now to start lessons immediately.'
                                    : 'Contact Admissions or ask an Admin to assign this course seat.'}
                            </p>
                            {gatewayConfig.allow_student_self_enroll && (
                                <button type="button" onClick={handleFreeEnroll} className="btn btn-primary">
                                    Enroll Free &amp; Open Classroom
                                </button>
                            )}
                        </div>
                    ) : (!razorpayEnabled && !offlineEnabled) ? (
                        <div style={{ padding: '1.25rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                                <Lock size={15} /> Online &amp; Offline Checkout Currently Unavailable
                            </div>
                            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                                {gatewayConfig.razorpay_toggle_enabled && !gatewayConfig.razorpay_configured
                                    ? 'Online checkout was toggled on in Settings, but Razorpay API keys are not configured yet. Please configure keys in Admin Settings or contact Admissions.'
                                    : 'Please contact Admissions via the Contact page so an Advisor can manually assign your cohort enrollment.'}
                            </p>
                        </div>
                    ) : pendingPayment ? (
                        <div style={{ padding: '1.15rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                            A payment submission is already awaiting verification for this course. Duplicate online or offline payments are locked until Admissions reviews the pending proof.
                        </div>
                    ) : (
                        <>
                            {/* Installment vs Full Payment Plan Selector */}
                            {showInstallmentSchedule && (
                                <div style={{ marginBottom: '1.35rem', padding: '1rem 1.15rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                        <div>
                                            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                                {hasStartedPayments ? 'Remaining Tuition Balance' : 'Choose Payment Schedule'}
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                {hasStartedPayments
                                                    ? `Paid ${formatMoney(paymentSummary.paid_total, currency)} of ${formatMoney(effectivePrice, currency)} • Balance ${formatMoney(remainingBalance, currency)}`
                                                    : `${installmentPlan.count} installments spaced every ${installmentPlan.interval_days} days (${course.duration})`}
                                            </div>
                                        </div>
                                        {hasEnrollment && (
                                            <Link href={`/student/courses/${course.route_key}`} style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-gold)', textDecoration: 'underline' }}>
                                                Open Classroom &rarr;
                                            </Link>
                                        )}
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.65rem', marginBottom: '0.85rem' }}>
                                        {!hasStartedPayments ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => selectPaymentMode('full')}
                                                    style={{
                                                        textAlign: 'left', padding: '0.8rem 0.95rem', borderRadius: '10px', cursor: 'pointer',
                                                        border: paymentMode === 'full' ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                        background: paymentMode === 'full' ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                                        color: 'var(--text-primary)',
                                                    }}
                                                >
                                                    <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>Pay Full Tuition</div>
                                                    <div style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--accent-gold)', marginTop: '0.15rem' }}>
                                                        {formatMoney(effectivePrice, currency)}
                                                    </div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Single one-time payment</div>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => selectPaymentMode('installment')}
                                                    style={{
                                                        textAlign: 'left', padding: '0.8rem 0.95rem', borderRadius: '10px', cursor: 'pointer',
                                                        border: paymentMode === 'installment' ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                        background: paymentMode === 'installment' ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                                        color: 'var(--text-primary)',
                                                    }}
                                                >
                                                    <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>Pay in {installmentPlan.count} Installments</div>
                                                    <div style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--accent-gold)', marginTop: '0.15rem' }}>
                                                        {formatMoney(installmentPlan.first_installment_amount, currency)} due today
                                                    </div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                        {installmentPlan.unlock_policy === 'on_full_payment'
                                                            ? 'Unlocks course after final installment'
                                                            : 'Instant classroom access after 1st payment'}
                                                    </div>
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                {nextInstallment && Number(nextInstallment.amount_due) < remainingBalance - 0.01 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => selectPaymentMode('installment')}
                                                        style={{
                                                            textAlign: 'left', padding: '0.8rem 0.95rem', borderRadius: '10px', cursor: 'pointer',
                                                            border: paymentMode === 'installment' ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                            background: paymentMode === 'installment' ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                                            color: 'var(--text-primary)',
                                                        }}
                                                    >
                                                        <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>Pay Next Installment (#{nextInstallment.number})</div>
                                                        <div style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--accent-gold)', marginTop: '0.15rem' }}>
                                                            {formatMoney(nextInstallment.amount_due, currency)}
                                                        </div>
                                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                            Due {nextInstallment.due_date}
                                                        </div>
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => selectPaymentMode('remaining')}
                                                    style={{
                                                        textAlign: 'left', padding: '0.8rem 0.95rem', borderRadius: '10px', cursor: 'pointer',
                                                        border: paymentMode === 'remaining' ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                                        background: paymentMode === 'remaining' ? 'var(--accent-gold-subtle)' : 'var(--bg-card)',
                                                        color: 'var(--text-primary)',
                                                    }}
                                                >
                                                    <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>Settle Full Remaining Balance</div>
                                                    <div style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--accent-gold)', marginTop: '0.15rem' }}>
                                                        {formatMoney(remainingBalance, currency)}
                                                    </div>
                                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Completes 100% course tuition</div>
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {(paymentMode === 'installment' || hasStartedPayments) && Array.isArray(paymentSummary?.tranches || installmentPlan?.installments) && (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.45rem' }}>
                                            {(hasStartedPayments ? paymentSummary.tranches : installmentPlan.installments).map((tr) => {
                                                const isPaid = tr.status === 'paid';
                                                const isPending = tr.status === 'pending_verification';
                                                return (
                                                    <div key={tr.number} style={{
                                                        padding: '0.5rem 0.65rem', borderRadius: '8px',
                                                        background: isPaid ? 'rgba(16,185,129,0.08)' : 'var(--bg-card)',
                                                        border: `1px solid ${isPaid ? 'rgba(16,185,129,0.35)' : 'var(--border-color)'}`,
                                                        fontSize: '0.74rem',
                                                    }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: isPaid ? '#059669' : 'var(--text-primary)' }}>
                                                            <span>#{tr.number} {isPaid ? '✓ Paid' : isPending ? 'Pending' : ''}</span>
                                                            <span>{formatMoney(tr.amount, currency)}</span>
                                                        </div>
                                                        <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                                            Due {tr.due_date}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Gateway Selector Tabs */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '0.75rem', marginBottom: '1.35rem' }}>
                                {razorpayEnabled && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedGateway('razorpay')}
                                        style={{
                                            textAlign: 'left', padding: '1rem', borderRadius: '12px', cursor: 'pointer',
                                            border: selectedGateway === 'razorpay' ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                            background: selectedGateway === 'razorpay' ? 'var(--accent-gold-subtle)' : 'var(--bg-secondary)',
                                            color: 'var(--text-primary)',
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '0.92rem' }}>
                                            <CreditCard size={16} style={{ color: 'var(--accent-gold)' }} />
                                            Razorpay Online
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                            UPI, Cards, NetBanking • Instant Access
                                        </div>
                                    </button>
                                )}

                                {offlineEnabled && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedGateway('offline')}
                                        style={{
                                            textAlign: 'left', padding: '1rem', borderRadius: '12px', cursor: 'pointer',
                                            border: selectedGateway === 'offline' ? '2px solid var(--accent-gold)' : '1px solid var(--border-color)',
                                            background: selectedGateway === 'offline' ? 'var(--accent-gold-subtle)' : 'var(--bg-secondary)',
                                            color: 'var(--text-primary)',
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '0.92rem' }}>
                                            <Landmark size={16} style={{ color: 'var(--accent-gold)' }} />
                                            Offline Payment
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                            Bank / UPI Transfer • Admin Verification
                                        </div>
                                    </button>
                                )}
                            </div>

                            {/* Razorpay Online Checkout View */}
                            {selectedGateway === 'razorpay' && razorpayEnabled && (
                                <div style={{ padding: '1.35rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '1rem', marginBottom: '0.4rem' }}>
                                        <ShieldCheck size={18} color="#10b981" /> Instant Verified Enrollment via Razorpay
                                    </div>
                                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.65, margin: '0 0 1.2rem' }}>
                                        You will be redirected to Razorpay's encrypted checkout modal ({gatewayConfig.razorpay_mode === 'live' ? 'Live' : 'Test'} mode). Once payment succeeds and passes server signature verification, your course classroom unlocks automatically.
                                    </p>
                                    <button
                                        type="button"
                                        disabled={razorpayBusy}
                                        onClick={handleRazorpayCheckout}
                                        className="btn btn-primary"
                                        style={{ width: '100%' }}
                                    >
                                        {razorpayBusy
                                            ? 'Initializing Razorpay Checkout...'
                                            : `Pay ${formatMoney(amountPayableNow, currency)} with Razorpay`}
                                    </button>
                                </div>
                            )}

                            {/* Offline Payment Submission Form */}
                            {selectedGateway === 'offline' && offlineEnabled && (
                                <form onSubmit={handleOfflineSubmit} style={{ display: 'grid', gap: '0.95rem' }}>
                                    {gatewayConfig.offline_payment_instructions && (
                                        <div style={{ padding: '1rem 1.15rem', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                            <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '0.35rem' }}>
                                                {gatewayConfig.offline_payment_title || 'Bank & UPI Transfer Instructions'}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                                                {gatewayConfig.offline_payment_instructions}
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.85rem' }}>
                                        <div>
                                            <label className="form-label">Transaction / UTR / Cheque Ref *</label>
                                            <input
                                                type="text"
                                                required
                                                className="form-control"
                                                value={offlineForm.data.offline_reference}
                                                onChange={e => offlineForm.setData('offline_reference', e.target.value)}
                                                placeholder="e.g., UTR40192837461"
                                            />
                                            {offlineForm.errors.offline_reference && (
                                                <div style={{ color: 'var(--error)', fontSize: '0.76rem', marginTop: '0.2rem' }}>{offlineForm.errors.offline_reference}</div>
                                            )}
                                        </div>
                                        <div>
                                            <label className="form-label">Payment Mode</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={offlineForm.data.payment_method_label}
                                                onChange={e => offlineForm.setData('payment_method_label', e.target.value)}
                                                placeholder="NEFT / UPI / Bank Deposit"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="form-label">
                                            Payment Receipt / Screenshot {gatewayConfig.offline_require_proof ? '*' : '(Optional)'}
                                        </label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                                            <label className="btn btn-secondary btn-small" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Upload size={13} /> Choose Proof (JPG, PNG, WEBP, PDF)
                                                <input
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                                                    required={gatewayConfig.offline_require_proof}
                                                    onChange={e => offlineForm.setData('proof_file', e.target.files?.[0] || null)}
                                                    style={{ display: 'none' }}
                                                />
                                            </label>
                                            {offlineForm.data.proof_file && (
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                                                    {offlineForm.data.proof_file.name}
                                                </span>
                                            )}
                                        </div>
                                        {offlineForm.errors.proof_file && (
                                            <div style={{ color: 'var(--error)', fontSize: '0.76rem', marginTop: '0.2rem' }}>{offlineForm.errors.proof_file}</div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="form-label">Notes for Admissions (Optional)</label>
                                        <textarea
                                            rows={2}
                                            className="form-control"
                                            value={offlineForm.data.offline_notes}
                                            onChange={e => offlineForm.setData('offline_notes', e.target.value)}
                                            placeholder="Account holder name or transfer timing..."
                                        />
                                    </div>

                                    <button type="submit" disabled={offlineForm.processing} className="btn btn-primary">
                                        {offlineForm.processing ? 'Submitting for Verification...' : `Submit Offline Payment (${formatMoney(amountPayableNow, currency)})`}
                                    </button>
                                </form>
                            )}
                        </>
                    )}
                </div>

                {/* Right: Course Summary Card */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', overflow: 'hidden' }}>
                    {course.thumbnail && (
                        <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '165px', objectFit: 'cover' }} />
                    )}
                    <div style={{ padding: '1.4rem' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase' }}>{course.category}</span>
                        <h2 style={{ fontSize: '1.22rem', fontWeight: 800, margin: '0.3rem 0 0.5rem' }}>{course.title}</h2>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 1rem' }}>{course.description}</p>

                        <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '0.85rem 0', marginBottom: '1rem', display: 'grid', gap: '0.45rem', fontSize: '0.83rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Duration &amp; Level</span>
                                <strong>{course.duration} • {course.level}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Structured Lessons</span>
                                <strong>{publishedLessonsCount || course.total_lessons} Lessons</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Mentor</span>
                                <strong>{course.instructor?.name || course.instructor_name}</strong>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                                {hasStartedPayments ? 'Amount Payable Now' : (paymentMode === 'installment' && installmentsAllowed ? 'Due Today (Installment 1)' : 'Total Tuition Payable')}
                            </span>
                            <div style={{ textAlign: 'right' }}>
                                {hasDiscount && !hasStartedPayments && (
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textDecoration: 'line-through', marginRight: '0.45rem' }}>
                                        {formatMoney(regularPrice, currency)}
                                    </span>
                                )}
                                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--accent-gold)' }}>
                                    {effectivePrice <= 0 ? 'Free' : formatMoney(amountPayableNow, currency)}
                                </span>
                                {(hasStartedPayments || (paymentMode === 'installment' && installmentsAllowed)) && (
                                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                        Full Course Fee: {formatMoney(effectivePrice, currency)}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div style={{ marginTop: '0.9rem', fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <CheckCircle2 size={14} color="#10b981" /> Includes assignments, mentor feedback &amp; verified certificate.
                        </div>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}
