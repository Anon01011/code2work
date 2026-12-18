import React from 'react';
import { usePage } from '@inertiajs/react';
import { resolveBrandTokens, resolveCertificateLabel } from '@/lib/branding';
import { Award, Calendar, Clock, ShieldCheck } from 'lucide-react';

const DEFAULT_SETTINGS = {
    bg_color: '#0b1120',
    surface_color: '#111827',
    primary_color: '#d4af37',
    accent_color: '#f59e0b',
    text_color: '#f8fafc',
    muted_color: '#94a3b8',
    font_family: 'serif',
    border_style: 'double',
    issuer_name: '',
    badge_label: 'VERIFIED CREDENTIAL',
    heading_text: 'Certificate of Completion',
    subheading_text: 'This credential is proudly presented to',
    completion_prefix: 'for successfully completing all coursework, live engineering sprints, and graded capstone evaluations in',
    footer_note: 'Verified Academic Completion Record',
    seal_text: '',
    signatory_1_name: 'Rohan Kulkarni',
    signatory_1_title: 'Dean of Engineering',
    signatory_2_name: 'Dr. Maya Lin',
    signatory_2_title: 'Director of Curriculum',
    show_code: true,
    show_date: true,
    show_duration: true,
    show_cohort: true,
    show_seal: true,
};

function safeHex(val, fallback) {
    return typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val.trim()) ? val.trim() : fallback;
}

function resolveFontStack(fontFamily) {
    switch (fontFamily) {
        case 'serif':
            return "'Georgia', 'Cormorant Garamond', 'Times New Roman', serif";
        case 'editorial':
            return "'Palatino Linotype', 'Book Antiqua', Palatino, serif";
        case 'mono':
            return "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, monospace";
        default:
            return "'Inter', 'Montserrat', system-ui, -apple-system, sans-serif";
    }
}

export default function CertificateRenderer({
    template = null,
    certificate = null,
    studentName = 'Alex Rivera',
    cohort = 'Cohort 2026',
    courseTitle = 'Full Stack Software Development',
    courseCategory = 'Full Stack Development',
    courseDuration = '24 Weeks',
    compact = false,
}) {
    const { settings } = usePage().props;
    const rawSettings = template?.settings || {};
    const custom = certificate?.custom_data || {};

    const s = {
        ...DEFAULT_SETTINGS,
        ...rawSettings,
        ...Object.fromEntries(
            Object.entries(custom).filter(([, v]) => typeof v === 'string' && v.trim() !== '')
        ),
    };
    s.issuer_name = resolveCertificateLabel(s.issuer_name, settings, 'ACADEMY');
    s.seal_text = resolveCertificateLabel(s.seal_text, settings, 'VERIFIED');
    s.footer_note = resolveBrandTokens(s.footer_note || '', settings);

    const bgColor = safeHex(s.bg_color, '#0b1120');
    const surfaceColor = safeHex(s.surface_color, '#111827');
    const primaryColor = safeHex(s.primary_color, '#d4af37');
    const accentColor = safeHex(s.accent_color, '#f59e0b');
    const textColor = safeHex(s.text_color, '#f8fafc');
    const mutedColor = safeHex(s.muted_color, '#94a3b8');

    const layoutStyle = template?.layout_style || 'classic_gold';
    const fontStack = resolveFontStack(s.font_family);
    const certCode = certificate?.certificate_code || 'C2W-PREVIEW-2026';
    const certTitle = certificate?.title || courseTitle;
    const issuedDate = certificate?.issued_at
        ? new Date(certificate.issued_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
        : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    const borderCss = (() => {
        switch (s.border_style) {
            case 'double':
                return `4px double ${primaryColor}`;
            case 'ornate':
                return `3px solid ${primaryColor}`;
            case 'dashed':
                return `2px dashed ${primaryColor}`;
            case 'blueprint':
                return `1.5px solid ${primaryColor}`;
            case 'minimal':
                return `1px solid ${primaryColor}55`;
            case 'gradient':
                return `2px solid ${accentColor}`;
            default:
                return `2px solid ${primaryColor}`;
        }
    })();

    const backgroundPattern = (() => {
        if (layoutStyle === 'tech_matrix') {
            return {
                backgroundImage: `radial-gradient(${primaryColor}22 1px, transparent 1px), linear-gradient(135deg, ${bgColor}, ${surfaceColor})`,
                backgroundSize: '18px 18px, 100% 100%',
            };
        }
        if (layoutStyle === 'blueprint_grid') {
            return {
                backgroundImage: `linear-gradient(${primaryColor}1a 1px, transparent 1px), linear-gradient(90deg, ${primaryColor}1a 1px, transparent 1px)`,
                backgroundSize: '24px 24px',
                backgroundColor: bgColor,
            };
        }
        if (layoutStyle === 'neural_mesh') {
            return {
                backgroundImage: `radial-gradient(circle at 15% 20%, ${primaryColor}28 0%, transparent 45%), radial-gradient(circle at 85% 80%, ${accentColor}22 0%, transparent 45%)`,
                backgroundColor: bgColor,
            };
        }
        if (layoutStyle === 'gradient_ribbon') {
            return {
                backgroundImage: `linear-gradient(145deg, ${bgColor} 0%, ${surfaceColor} 65%, ${bgColor} 100%)`,
            };
        }
        return {
            background: `linear-gradient(160deg, ${bgColor} 0%, ${surfaceColor} 100%)`,
        };
    })();

    const isSplitSidebar = layoutStyle === 'sidebar_ribbon';
    const isSwiss = layoutStyle === 'swiss_minimal';
    const hasTopRibbon = layoutStyle === 'gradient_ribbon';
    const hasCornerFlourish = ['classic_gold', 'parchment_scroll', 'laurel_frame', 'geometric_corner', 'academic_crest'].includes(layoutStyle);

    const pad = compact ? '1.15rem 1.3rem' : '2.25rem 2.75rem';

    return (
        <div
            className="c2w-certificate-canvas"
            style={{
                position: 'relative',
                width: '100%',
                minHeight: compact ? '220px' : '490px',
                height: 'auto',
                ...backgroundPattern,
                color: textColor,
                fontFamily: fontStack,
                borderRadius: compact ? '12px' : '18px',
                border: borderCss,
                boxShadow: compact
                    ? '0 8px 20px rgba(15, 23, 42, 0.16)'
                    : '0 24px 60px rgba(15, 23, 42, 0.28)',
                display: 'flex',
                boxSizing: 'border-box',
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact',
            }}
        >
            {/* Top Gradient Accent Ribbon */}
            {hasTopRibbon && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: compact ? '6px' : '11px',
                    borderTopLeftRadius: compact ? '10px' : '16px',
                    borderTopRightRadius: compact ? '10px' : '16px',
                    background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})`,
                }} />
            )}

            {/* Split Left Academic Column */}
            {isSplitSidebar && (
                <div style={{
                    width: compact ? '22%' : '23%',
                    background: surfaceColor,
                    color: '#ffffff',
                    padding: compact ? '1rem 0.65rem' : '2.25rem 1.4rem',
                    borderTopLeftRadius: compact ? '10px' : '16px',
                    borderBottomLeftRadius: compact ? '10px' : '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    borderRight: `4px solid ${primaryColor}`,
                    flexShrink: 0,
                }}>
                    <div>
                        <div style={{
                            width: compact ? '28px' : '46px',
                            height: compact ? '28px' : '46px',
                            borderRadius: '10px',
                            background: `${primaryColor}28`,
                            border: `1.5px solid ${primaryColor}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: primaryColor,
                            marginBottom: compact ? '0.6rem' : '1.15rem',
                        }}>
                            <Award size={compact ? 15 : 24} />
                        </div>
                        <div style={{
                            fontSize: compact ? '0.52rem' : '0.78rem',
                            fontWeight: 800,
                            letterSpacing: '0.14em',
                            color: accentColor,
                            textTransform: 'uppercase',
                            lineHeight: 1.4,
                        }}>
                            {s.issuer_name}
                        </div>
                    </div>

                    {s.show_seal && (
                        <div style={{
                            border: `1px solid ${primaryColor}88`,
                            borderRadius: '8px',
                            padding: compact ? '0.3rem' : '0.65rem',
                            textAlign: 'center',
                            fontSize: compact ? '0.45rem' : '0.68rem',
                            fontWeight: 800,
                            letterSpacing: '0.1em',
                            color: primaryColor,
                            textTransform: 'uppercase',
                        }}>
                            {s.seal_text}
                        </div>
                    )}
                </div>
            )}

            {/* Corner Ornaments */}
            {hasCornerFlourish && (
                <>
                    <div style={{
                        position: 'absolute',
                        top: compact ? '8px' : '16px',
                        left: compact ? '8px' : '16px',
                        width: compact ? '18px' : '38px',
                        height: compact ? '18px' : '38px',
                        borderTop: `2.5px solid ${primaryColor}`,
                        borderLeft: `2.5px solid ${primaryColor}`,
                        pointerEvents: 'none',
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: compact ? '8px' : '16px',
                        right: compact ? '8px' : '16px',
                        width: compact ? '18px' : '38px',
                        height: compact ? '18px' : '38px',
                        borderTop: `2.5px solid ${primaryColor}`,
                        borderRight: `2.5px solid ${primaryColor}`,
                        pointerEvents: 'none',
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: compact ? '8px' : '16px',
                        left: compact ? '8px' : '16px',
                        width: compact ? '18px' : '38px',
                        height: compact ? '18px' : '38px',
                        borderBottom: `2.5px solid ${primaryColor}`,
                        borderLeft: `2.5px solid ${primaryColor}`,
                        pointerEvents: 'none',
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: compact ? '8px' : '16px',
                        right: compact ? '8px' : '16px',
                        width: compact ? '18px' : '38px',
                        height: compact ? '18px' : '38px',
                        borderBottom: `2.5px solid ${primaryColor}`,
                        borderRight: `2.5px solid ${primaryColor}`,
                        pointerEvents: 'none',
                    }} />
                </>
            )}

            {/* Swiss Left Accent Stripe */}
            {isSwiss && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: compact ? '6px' : '12px',
                    borderTopLeftRadius: compact ? '10px' : '16px',
                    borderBottomLeftRadius: compact ? '10px' : '16px',
                    background: primaryColor,
                }} />
            )}

            {/* Main Certificate Content Container */}
            <div style={{
                position: 'relative',
                zIndex: 2,
                flex: 1,
                padding: pad,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: compact ? '0.6rem' : '1.15rem',
                textAlign: isSwiss || isSplitSidebar ? 'left' : 'center',
            }}>
                {/* Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: isSwiss || isSplitSidebar ? 'space-between' : 'center',
                    alignItems: 'center',
                    flexDirection: isSwiss || isSplitSidebar ? 'row' : 'column',
                    gap: compact ? '0.25rem' : '0.45rem',
                }}>
                    {!isSplitSidebar && (
                        <div style={{
                            fontSize: compact ? '0.52rem' : '0.82rem',
                            fontWeight: 800,
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase',
                            color: primaryColor,
                        }}>
                            {s.issuer_name}
                        </div>
                    )}
                    <span style={{
                        display: 'inline-block',
                        padding: compact ? '0.12rem 0.45rem' : '0.28rem 0.9rem',
                        borderRadius: '999px',
                        background: `${primaryColor}1f`,
                        border: `1px solid ${primaryColor}66`,
                        color: accentColor,
                        fontSize: compact ? '0.45rem' : '0.72rem',
                        fontWeight: 800,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                    }}>
                        {s.badge_label}
                    </span>
                </div>

                {/* Body */}
                <div style={{ margin: compact ? '0.2rem 0' : '0.45rem 0' }}>
                    <h2 style={{
                        margin: 0,
                        fontSize: compact ? '0.92rem' : '1.9rem',
                        fontWeight: 800,
                        letterSpacing: '-0.01em',
                        color: textColor,
                        lineHeight: 1.15,
                    }}>
                        {s.heading_text}
                    </h2>

                    <div style={{
                        fontSize: compact ? '0.5rem' : '0.88rem',
                        color: mutedColor,
                        marginTop: compact ? '0.25rem' : '0.65rem',
                    }}>
                        {s.subheading_text}
                    </div>

                    <div style={{
                        fontSize: compact ? '1.05rem' : '2.15rem',
                        fontWeight: 800,
                        color: primaryColor,
                        margin: compact ? '0.18rem 0' : '0.35rem 0 0.5rem',
                        lineHeight: 1.15,
                        borderBottom: `1.5px solid ${primaryColor}55`,
                        display: 'inline-block',
                        paddingBottom: compact ? '0.12rem' : '0.25rem',
                        paddingLeft: isSwiss || isSplitSidebar ? 0 : (compact ? '0.5rem' : '1.5rem'),
                        paddingRight: isSwiss || isSplitSidebar ? (compact ? '0.5rem' : '1.5rem') : (compact ? '0.5rem' : '1.5rem'),
                    }}>
                        {studentName}
                    </div>

                    {!compact && (
                        <p style={{
                            margin: '0.4rem auto 0',
                            maxWidth: isSwiss || isSplitSidebar ? '640px' : '680px',
                            fontSize: '0.9rem',
                            lineHeight: 1.5,
                            color: mutedColor,
                        }}>
                            {s.completion_prefix}
                        </p>
                    )}

                    <div style={{
                        fontSize: compact ? '0.68rem' : '1.22rem',
                        fontWeight: 800,
                        color: textColor,
                        marginTop: compact ? '0.22rem' : '0.45rem',
                    }}>
                        {certTitle}
                    </div>

                    {/* Metadata chips */}
                    {!compact && (
                        <div style={{
                            display: 'flex',
                            justifyContent: isSwiss || isSplitSidebar ? 'flex-start' : 'center',
                            flexWrap: 'wrap',
                            gap: '1rem',
                            marginTop: '0.9rem',
                            fontSize: '0.8rem',
                            color: mutedColor,
                        }}>
                            {courseCategory && (
                                <span style={{ color: accentColor, fontWeight: 700 }}>{courseCategory}</span>
                            )}
                            {s.show_duration && courseDuration && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Clock size={13} /> {courseDuration}
                                </span>
                            )}
                            {s.show_cohort && cohort && (
                                <span>{cohort}</span>
                            )}
                            {s.show_date && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <Calendar size={13} /> Issued {issuedDate}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer / Signatories + Seal + Verification ID */}
                <div>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        gap: compact ? '0.4rem' : '1.25rem',
                        paddingTop: compact ? '0.35rem' : '1rem',
                        borderTop: `1px solid ${primaryColor}33`,
                    }}>
                        <div style={{ textAlign: 'left', minWidth: 0 }}>
                            <div style={{
                                fontSize: compact ? '0.55rem' : '0.92rem',
                                fontWeight: 700,
                                color: textColor,
                            }}>
                                {s.signatory_1_name}
                            </div>
                            <div style={{
                                fontSize: compact ? '0.42rem' : '0.72rem',
                                color: mutedColor,
                            }}>
                                {s.signatory_1_title}
                            </div>
                        </div>

                        {s.show_seal && !isSplitSidebar && (
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '0.15rem',
                                flexShrink: 0,
                            }}>
                                <div style={{
                                    width: compact ? '28px' : '54px',
                                    height: compact ? '28px' : '54px',
                                    borderRadius: '50%',
                                    border: `2px solid ${primaryColor}`,
                                    background: `${primaryColor}1a`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: primaryColor,
                                }}>
                                    <Award size={compact ? 14 : 26} />
                                </div>
                                {!compact && (
                                    <span style={{
                                        fontSize: '0.62rem',
                                        fontWeight: 800,
                                        letterSpacing: '0.1em',
                                        color: primaryColor,
                                        textTransform: 'uppercase',
                                    }}>
                                        {s.seal_text}
                                    </span>
                                )}
                            </div>
                        )}

                        {s.signatory_2_name ? (
                            <div style={{ textAlign: 'right', minWidth: 0 }}>
                                <div style={{
                                    fontSize: compact ? '0.55rem' : '0.92rem',
                                    fontWeight: 700,
                                    color: textColor,
                                }}>
                                    {s.signatory_2_name}
                                </div>
                                <div style={{
                                    fontSize: compact ? '0.42rem' : '0.72rem',
                                    color: mutedColor,
                                }}>
                                    {s.signatory_2_title}
                                </div>
                            </div>
                        ) : (
                            <div />
                        )}
                    </div>

                    {!compact && (s.show_code || s.footer_note) && (
                        <div style={{
                            marginTop: '0.8rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                            fontSize: '0.72rem',
                            color: mutedColor,
                        }}>
                            <span>{s.footer_note}</span>
                            {s.show_code && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontFamily: 'ui-monospace, monospace', color: primaryColor, fontWeight: 700 }}>
                                    <ShieldCheck size={13} /> Credential ID: {certCode}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
