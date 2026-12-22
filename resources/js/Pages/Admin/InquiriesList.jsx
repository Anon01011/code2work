import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { useConfirmDialog } from '@/Components/ConfirmDialog';
import { Mail, Trash2, Inbox, Search, User, Clock, ArrowLeft, Phone, GraduationCap, ArrowRight } from 'lucide-react';

export default function InquiriesList({ inquiries = [], existingStudentsByEmail = {} }) {
    const [selectedId, setSelectedId] = useState(inquiries[0]?.id || null);
    const [search, setSearch] = useState('');
    const [showMobileDetails, setShowMobileDetails] = useState(false);
    const { askConfirm, confirmModal } = useConfirmDialog();

    const filteredInquiries = inquiries.filter(i => {
        const q = search.toLowerCase();
        return (
            (i.name || '').toLowerCase().includes(q) ||
            (i.email || '').toLowerCase().includes(q) ||
            (i.subject || '').toLowerCase().includes(q) ||
            (i.message || '').toLowerCase().includes(q)
        );
    });

    const activeInquiry = inquiries.find(i => i.id === selectedId) || filteredInquiries[0] || null;

    const handleSelect = (id) => {
        setSelectedId(id);
        const inquiry = inquiries.find(i => i.id === id);

        if (inquiry && inquiry.status === 'unread') {
            router.patch(`/admin/inquiries/${inquiry.route_key}/read`, {}, { preserveScroll: true });
        }

        setShowMobileDetails(true);
    };

    const handleDelete = (id, e) => {
        e.stopPropagation();
        const inquiry = inquiries.find(i => i.id === id);
        if (!inquiry) return;
        askConfirm({
            title: 'Delete Inquiry',
            message: `Are you sure you want to delete the inquiry from ${inquiry.name || inquiry.email || 'this sender'}?`,
            confirmLabel: 'Delete Inquiry',
            tone: 'danger',
            onConfirm: () => {
                router.delete(`/admin/inquiries/${inquiry.route_key}`, {
                    onSuccess: () => {
                        if (selectedId === id) {
                            setSelectedId(null);
                            setShowMobileDetails(false);
                        }
                    },
                });
            },
        });
    };

    const unreadCount = inquiries.filter(i => i.status === 'unread').length;

    return (
        <AdminLayout>
            <Head title="Contact Inquiries Inbox" />

            <AdminBackButton href="/admin" label="Back to Dashboard" />

            <div className="admin-header" style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Inquiries Inbox</h2>
                    {unreadCount > 0 && (
                        <span style={{ 
                            fontSize: '0.72rem', 
                            fontWeight: 700, 
                            padding: '0.2rem 0.6rem', 
                            borderRadius: '12px', 
                            background: 'rgba(184,134,11,0.15)', 
                            color: 'var(--accent-gold)', 
                            border: '1px solid rgba(184,134,11,0.3)' 
                        }}>
                            {unreadCount} Unread
                        </span>
                    )}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                    Manage contact form inquiries and consultation requests.
                </div>
            </div>

            {inquiries.length > 0 ? (
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '320px 1fr', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: '12px', 
                    height: 'calc(100vh - 210px)', 
                    minHeight: '480px',
                    backgroundColor: 'var(--bg-card)', 
                    overflow: 'hidden',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
                }} className="admin-inbox-workspace">
                    
                    {/* LEFT PANEL: List with Search */}
                    <div style={{ 
                        borderRight: '1px solid var(--border-color)', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        height: '100%', 
                        background: 'var(--bg-secondary)'
                    }} className="inbox-list-col">
                        
                        {/* Search Filter Bar */}
                        <div style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type="text"
                                    placeholder="Filter inbox..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '0.45rem 0.75rem 0.45rem 2.2rem',
                                        fontSize: '0.8rem',
                                        borderRadius: '6px',
                                        border: '1px solid var(--border-color)',
                                        background: 'var(--bg-secondary)',
                                        color: 'var(--text-primary)',
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>
                        </div>

                        {/* Inquiries Items */}
                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            {filteredInquiries.map((inquiry) => {
                                const isSelected = selectedId === inquiry.id;
                                const isUnread = inquiry.status === 'unread';
                                const isEnrolled = inquiry.status === 'enrolled';
                                return (
                                    <div 
                                        key={inquiry.id} 
                                        onClick={() => handleSelect(inquiry.id)}
                                        style={{ 
                                            padding: '0.85rem 1rem', 
                                            cursor: 'pointer', 
                                            borderBottom: '1px solid var(--border-color)', 
                                            backgroundColor: isSelected ? 'rgba(184, 134, 11, 0.08)' : 'transparent',
                                            borderLeft: isSelected ? '3px solid var(--accent-gold)' : '3px solid transparent',
                                            transition: 'all 0.15s ease',
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0 }}>
                                                {isUnread && (
                                                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--accent-gold)', flexShrink: 0 }} />
                                                )}
                                                <span style={{ fontSize: '0.82rem', fontWeight: isUnread ? '700' : '600', color: isUnread ? 'var(--text-primary)' : 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {inquiry.name}
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', flexShrink: 0, marginLeft: '0.5rem' }}>
                                                {new Date(inquiry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>

                                        <div style={{ fontSize: '0.8rem', color: isSelected ? 'var(--accent-gold)' : 'var(--text-primary)', fontWeight: isUnread ? '700' : '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '0.15rem' }}>
                                            {inquiry.subject}
                                        </div>

                                        <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{inquiry.course?.title ? `[${inquiry.course.title}] ` : ''}{inquiry.message}</span>
                                            {isEnrolled && <span style={{ color: '#10b981', fontWeight: 700, flexShrink: 0 }}>Enrolled</span>}
                                        </div>
                                    </div>
                                );
                            })}

                            {filteredInquiries.length === 0 && (
                                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                    No inquiries match "{search}"
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT PANEL: Compact Detail Viewer */}
                    <div style={{ 
                        padding: '1.5rem 1.75rem', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        height: '100%', 
                        overflowY: 'auto',
                        backgroundColor: 'var(--bg-card)'
                    }} className="inbox-details-col">
                        {activeInquiry ? (
                            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                
                                {/* Header Info Bar */}
                                <div style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'flex-start', 
                                    borderBottom: '1px solid var(--border-color)', 
                                    paddingBottom: '1rem', 
                                    marginBottom: '1.25rem',
                                    gap: '1rem'
                                }}>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 700, margin: '0 0 0.4rem 0', lineHeight: 1.3 }}>
                                            {activeInquiry.subject}
                                        </h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                <User size={13} color="var(--accent-gold)" />
                                                <strong style={{ color: 'var(--text-primary)' }}>{activeInquiry.name}</strong>
                                            </span>
                                            <span>•</span>
                                            <a href={`mailto:${activeInquiry.email}`} style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontWeight: 500 }}>
                                                {activeInquiry.email}
                                            </a>
                                            <span>•</span>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                                <Clock size={12} />
                                                {new Date(activeInquiry.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {activeInquiry.phone && (
                                                <>
                                                    <span>•</span>
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <Phone size={12} /> {activeInquiry.phone}
                                                    </span>
                                                </>
                                            )}
                                            {activeInquiry.course?.title && (
                                                <>
                                                    <span>•</span>
                                                    <span className="badge badge-info" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <GraduationCap size={12} /> {activeInquiry.course.title}
                                                    </span>
                                                </>
                                            )}
                                            {activeInquiry.status === 'enrolled' && (
                                                <span className="badge badge-success">Enrolled</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Compact Action Buttons */}
                                    <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0, flexWrap: 'wrap' }}>
                                        {(() => {
                                            if (activeInquiry.converted_user_id) {
                                                return (
                                                    <Link
                                                        href={`/admin/lms/students/${activeInquiry.converted_user_route_key}`}
                                                        className="btn btn-primary btn-small"
                                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap' }}
                                                    >
                                                        <GraduationCap size={13} /> View Enrolled Student <ArrowRight size={12} />
                                                    </Link>
                                                );
                                            }
                                            const existingStudent = existingStudentsByEmail[(activeInquiry.email || '').toLowerCase()];
                                            return (
                                                <Link
                                                    href={existingStudent
                                                        ? `/admin/lms/students/${existingStudent.route_key}?inquiry_id=${activeInquiry.route_key}`
                                                        : `/admin/lms/students/create?inquiry_id=${activeInquiry.route_key}`}
                                                    className="btn btn-primary btn-small"
                                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap' }}
                                                >
                                                    <GraduationCap size={13} />
                                                    {existingStudent ? 'Assign Enrollment' : 'Proceed to Enroll'}
                                                    <ArrowRight size={12} />
                                                </Link>
                                            );
                                        })()}
                                        <a 
                                            href={`mailto:${activeInquiry.email}?subject=RE: ${activeInquiry.subject}`} 
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.35rem',
                                                padding: '0.45rem 0.85rem',
                                                borderRadius: '6px',
                                                border: '1px solid var(--accent-gold)',
                                                background: 'rgba(184,134,11,0.08)',
                                                color: 'var(--accent-gold)',
                                                fontSize: '0.78rem',
                                                fontWeight: 600,
                                                textDecoration: 'none',
                                                whiteSpace: 'nowrap',
                                                cursor: 'pointer',
                                                transition: 'all 0.15s'
                                            }}
                                        >
                                            <Mail size={13} />
                                            <span>Reply</span>
                                        </a>
                                        <button 
                                            type="button" 
                                            onClick={(e) => handleDelete(activeInquiry.id, e)} 
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.35rem',
                                                padding: '0.45rem 0.85rem',
                                                borderRadius: '6px',
                                                border: '1px solid rgba(239,68,68,0.3)',
                                                background: 'rgba(239,68,68,0.08)',
                                                color: '#ef4444',
                                                fontSize: '0.78rem',
                                                fontWeight: 600,
                                                whiteSpace: 'nowrap',
                                                cursor: 'pointer',
                                                transition: 'all 0.15s'
                                            }}
                                        >
                                            <Trash2 size={13} />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Message Content Box */}
                                <div style={{ 
                                    flex: 1,
                                    color: 'var(--text-primary)', 
                                    lineHeight: '1.65', 
                                    fontSize: '0.92rem', 
                                    whiteSpace: 'pre-line',
                                    backgroundColor: 'var(--bg-secondary)',
                                    padding: '1.25rem 1.5rem',
                                    borderRadius: '10px',
                                    border: '1px solid var(--border-color)',
                                    overflowY: 'auto'
                                }}>
                                    {activeInquiry.message}
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexGrow: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                                <Inbox size={40} style={{ opacity: 0.4, marginBottom: '0.75rem' }} />
                                <p style={{ fontSize: '0.88rem', margin: 0 }}>Select an inquiry from the sidebar to read.</p>
                            </div>
                        )}
                    </div>

                    {/* MOBILE OVERLAY VIEWER */}
                    {showMobileDetails && activeInquiry && (
                        <div style={{ 
                            position: 'fixed', 
                            top: 0, 
                            left: 0, 
                            right: 0, 
                            bottom: 0, 
                            backgroundColor: 'var(--bg-primary)', 
                            zIndex: 1000, 
                            padding: '1.25rem',
                            display: 'flex',
                            flexDirection: 'column',
                            overflowY: 'auto'
                        }} className="mobile-details-overlay">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowMobileDetails(false)}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-primary)', fontSize: '0.8rem', cursor: 'pointer' }}
                                >
                                    <ArrowLeft size={14} /> Back
                                </button>
                                <button 
                                    type="button" 
                                    onClick={(e) => handleDelete(activeInquiry.id, e)} 
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#ef4444', fontSize: '0.8rem', cursor: 'pointer' }}
                                >
                                    <Trash2 size={14} /> Delete
                                </button>
                            </div>

                            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                                {activeInquiry.subject}
                            </h3>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                <strong>From:</strong> {activeInquiry.name} ({activeInquiry.email})<br />
                                <strong>Date:</strong> {new Date(activeInquiry.created_at).toLocaleString()}
                            </div>

                            <div style={{ 
                                color: 'var(--text-primary)', 
                                lineHeight: '1.6', 
                                fontSize: '0.88rem', 
                                whiteSpace: 'pre-line',
                                backgroundColor: 'var(--bg-secondary)',
                                padding: '1rem',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)'
                            }}>
                                {activeInquiry.message}
                            </div>

                            <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                {activeInquiry.converted_user_id ? (
                                    <Link
                                        href={`/admin/lms/students/${activeInquiry.converted_user_route_key}`}
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.7rem', borderRadius: '8px', background: '#10b981', color: '#fff', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none' }}
                                    >
                                        <GraduationCap size={15} /> View Enrolled Student &rarr;
                                    </Link>
                                ) : (
                                    <Link
                                        href={existingStudentsByEmail[(activeInquiry.email || '').toLowerCase()]
                                            ? `/admin/lms/students/${existingStudentsByEmail[(activeInquiry.email || '').toLowerCase()].route_key}?inquiry_id=${activeInquiry.route_key}`
                                            : `/admin/lms/students/create?inquiry_id=${activeInquiry.route_key}`}
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.7rem', borderRadius: '8px', background: 'var(--btn-primary-bg, var(--accent-gold))', color: '#fff', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none' }}
                                    >
                                        <GraduationCap size={15} /> {existingStudentsByEmail[(activeInquiry.email || '').toLowerCase()] ? 'Assign Enrollment' : 'Proceed to Enroll Student'} &rarr;
                                    </Link>
                                )}
                                <a 
                                    href={`mailto:${activeInquiry.email}?subject=RE: ${activeInquiry.subject}`} 
                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.7rem', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none' }}
                                >
                                    <Mail size={15} /> Reply via Email
                                </a>
                            </div>
                        </div>
                    )}

                </div>
            ) : (
                <div style={{ padding: '3.5rem 2rem', textAlign: 'center', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-secondary)' }}>
                    <Inbox size={44} style={{ opacity: 0.4, marginBottom: '0.75rem' }} />
                    <p style={{ fontSize: '0.95rem', margin: 0 }}>Your inbox is completely clear! No inquiries received yet.</p>
                </div>
            )}
            {confirmModal}
        </AdminLayout>
    );
}
