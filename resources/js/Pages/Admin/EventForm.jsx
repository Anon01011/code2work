import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import MediaPickerModal from '@/Components/MediaPickerModal';
import { Image as ImageIcon, Film, X, Plus, Trash2, Upload } from 'lucide-react';

export default function EventForm({ event, isEdit }) {
    const [activeTab, setActiveTab] = useState('details'); // 'details' | 'seo'
    const [previewUrl, setPreviewUrl] = useState(event?.image_path || null);
    const [galleryPickerOpen, setGalleryPickerOpen] = useState(false);
    const [featuredPickerOpen, setFeaturedPickerOpen] = useState(false);

    const { data, setData, post, processing, errors, isDirty } = useForm({
        _method: isEdit ? 'PUT' : 'POST', // Method spoofing for PUT with files
        title: event?.title || '',
        event_type: event?.event_type || 'workshop',
        mode: event?.mode || 'hybrid',
        description: event?.description || '',
        event_date: event?.event_date || '',
        event_time: event?.event_time || '',
        location: event?.location || '',
        price: event?.price ?? 0,
        capacity: event?.capacity ?? '',
        speaker_name: event?.speaker_name || '',
        speaker_role: event?.speaker_role || '',
        status: event?.status || 'published',
        is_featured: Boolean(event?.is_featured),
        registration_enabled: event?.registration_enabled !== undefined ? Boolean(event.registration_enabled) : true,
        image: null,
        image_path: event?.image_path || '',
        gallery: event?.gallery || [], // Gallery images array of image URLs
        custom_fields: event?.custom_fields || [], // Custom fields array: [{label, value}]
        meta_title: event?.meta_title || '',
        meta_description: event?.meta_description || '',
        meta_keywords: event?.meta_keywords || '',
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('image', file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    // Custom Fields Handlers
    const handleAddCustomField = () => {
        setData('custom_fields', [
            ...data.custom_fields,
            { label: '', value: '' }
        ]);
    };

    const handleCustomFieldChange = (index, field, val) => {
        const updatedFields = [...data.custom_fields];
        updatedFields[index] = {
            ...updatedFields[index],
            [field]: val
        };
        setData('custom_fields', updatedFields);
    };

    const handleRemoveCustomField = (index) => {
        setData('custom_fields', data.custom_fields.filter((_, idx) => idx !== index));
    };

    // Gallery Handlers
    const handleAddGalleryImage = () => {
        setData('gallery', [...(data.gallery || []), '']);
    };

    const handleGalleryUrlChange = (index, val) => {
        const updated = [...(data.gallery || [])];
        updated[index] = val;
        setData('gallery', updated);
    };

    const handleRemoveGalleryImage = (index) => {
        setData('gallery', (data.gallery || []).filter((_, idx) => idx !== index));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Because of Inertia JSON payload limits with file uploads, 
        // we must manually format the fields when posting if needed, 
        // but Inertia's useForm handles arrays and objects perfectly!
        if (isEdit) {
            post(`/admin/events/${event.route_key}`);
        } else {
            post('/admin/events');
        }
    };

    return (
        <AdminLayout>
            <Head title={isEdit ? `Edit Event: ${event.title}` : 'Add New Event'} />

            <div className="admin-header">
                <div>
                    <AdminBackButton href="/admin/events" label="Back to Events" isDirty={isDirty} />
                    <h2>{isEdit ? `Edit Event: ${event.title}` : 'Add New Event'}</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Configure dynamic fields, metadata, and media showcase properties.
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="tabs-container">
                <button 
                    type="button" 
                    className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveTab('details')}
                >
                    Event Details &amp; Custom Fields
                </button>
                <button 
                    type="button" 
                    className={`tab-btn ${activeTab === 'seo' ? 'active' : ''}`}
                    onClick={() => setActiveTab('seo')}
                >
                    SEO Configurations
                </button>
            </div>

            <form onSubmit={handleSubmit} className="card">
                
                {/* 1. DETAILS TAB */}
                {activeTab === 'details' && (
                    <div>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--accent-gold)' }}>Primary Information</h3>
                        <div className="form-group">
                            <label className="form-label">Event Title</label>
                            <input 
                                type="text"
                                className="form-control"
                                value={data.title}
                                onChange={e => setData('title', e.target.value)}
                                required
                            />
                            {errors.title && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.title}</div>}
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Event Category / Type</label>
                                <select className="form-control" value={data.event_type} onChange={e => setData('event_type', e.target.value)}>
                                    <option value="workshop">Live Coding Workshop</option>
                                    <option value="demo_day">Cohort Demo Day</option>
                                    <option value="career_clinic">Career &amp; Resume Clinic</option>
                                    <option value="webinar">Tech Talk / Webinar</option>
                                    <option value="hackathon">Hackathon / Sprint</option>
                                </select>
                                {errors.event_type && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.event_type}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Delivery Format / Mode</label>
                                <select className="form-control" value={data.mode} onChange={e => setData('mode', e.target.value)}>
                                    <option value="hybrid">Hybrid (Campus + Livestream)</option>
                                    <option value="online">Online Live Session</option>
                                    <option value="in_person">In-Person Campus</option>
                                </select>
                                {errors.mode && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.mode}</div>}
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Event Date</label>
                                <input 
                                    type="date"
                                    className="form-control"
                                    value={data.event_date}
                                    onChange={e => setData('event_date', e.target.value)}
                                    required
                                />
                                {errors.event_date && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.event_date}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Time Window (Optional)</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={data.event_time}
                                    onChange={e => setData('event_time', e.target.value)}
                                    placeholder="e.g., 7:00 PM – 9:00 PM IST"
                                />
                                {errors.event_time && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.event_time}</div>}
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Location / Venue / Stream</label>
                                <input 
                                    type="text"
                                    className="form-control"
                                    value={data.location}
                                    onChange={e => setData('location', e.target.value)}
                                    required
                                />
                                {errors.location && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.location}</div>}
                            </div>

                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Pass Fee (0 = Free)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="form-control"
                                        value={data.price}
                                        onChange={e => setData('price', e.target.value)}
                                    />
                                    {errors.price && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.price}</div>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Max Seats (Optional)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="form-control"
                                        value={data.capacity}
                                        onChange={e => setData('capacity', e.target.value)}
                                        placeholder="e.g., 150"
                                    />
                                    {errors.capacity && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.capacity}</div>}
                                </div>
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Host / Lead Speaker Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={data.speaker_name}
                                    onChange={e => setData('speaker_name', e.target.value)}
                                    placeholder="e.g., Rohan Kulkarni"
                                />
                                {errors.speaker_name && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.speaker_name}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Speaker Role / Title</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={data.speaker_role}
                                    onChange={e => setData('speaker_role', e.target.value)}
                                    placeholder="e.g., Staff Full Stack Architect"
                                />
                                {errors.speaker_role && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.speaker_role}</div>}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', padding: '0.85rem 1rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                <input
                                    type="checkbox"
                                    checked={Boolean(data.is_featured)}
                                    onChange={e => setData('is_featured', e.target.checked)}
                                />
                                Feature in Events Spotlight Banner
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                <input
                                    type="checkbox"
                                    checked={Boolean(data.registration_enabled)}
                                    onChange={e => setData('registration_enabled', e.target.checked)}
                                />
                                Accept Public RSVP Registrations
                            </label>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Visibility Status</label>
                                <select 
                                    className="form-control"
                                    value={data.status}
                                    onChange={e => setData('status', e.target.value)}
                                    required
                                >
                                    <option value="published">Published (Visible to visitors)</option>
                                    <option value="draft">Draft (Admin view only)</option>
                                </select>
                                {errors.status && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.status}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Event Banner / Showcase Image</label>
                                <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                                    {(data.image_path || previewUrl) ? (
                                        <div style={{ position: 'relative', width: '80px', height: '60px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', flexShrink: 0 }}>
                                            <img src={data.image_path || previewUrl} alt="Featured" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                    ) : null}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                                        <button
                                            type="button"
                                            onClick={() => setFeaturedPickerOpen(true)}
                                            className="btn btn-secondary btn-small"
                                            style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', width: 'fit-content' }}
                                        >
                                            <ImageIcon size={14} />
                                            <span>{data.image_path || previewUrl ? 'Change Featured Image' : 'Choose Featured Image'}</span>
                                        </button>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={data.image_path || ''}
                                            onChange={e => {
                                                setData('image_path', e.target.value);
                                                setPreviewUrl(e.target.value);
                                            }}
                                            placeholder="Or enter image URL..."
                                            style={{ fontSize: '0.78rem', padding: '0.35rem 0.6rem' }}
                                        />
                                    </div>
                                </div>
                                {errors.image_path && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.image_path}</div>}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description / Details</label>
                            <textarea 
                                className="form-control"
                                style={{ minHeight: '180px' }}
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                                required
                            ></textarea>
                            {errors.description && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.description}</div>}
                        </div>

                        <hr style={{ borderColor: 'var(--border-color)', margin: '2.5rem 0' }} />

                        {/* Event Photo & Video Gallery */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-gold)', marginBottom: '0.25rem' }}>Event Gallery (Photos & Videos)</h3>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Select photos from the media library or paste YouTube/Vimeo/MP4 video links. Shown as a gallery grid on the public event page.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setGalleryPickerOpen(true)}
                                className="btn btn-secondary btn-small"
                                style={{ cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                            >
                                <ImageIcon size={14} />
                                <span>Add Gallery Media</span>
                            </button>
                        </div>

                        {(data.gallery && data.gallery.length > 0) ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                                {data.gallery.map((mediaUrl, gIdx) => {
                                    const isVideo = mediaUrl && (mediaUrl.includes('youtube.com') || mediaUrl.includes('youtu.be') || mediaUrl.includes('vimeo.com') || mediaUrl.endsWith('.mp4') || mediaUrl.endsWith('.webm'));
                                    return (
                                        <div key={gIdx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden', position: 'relative' }}>
                                            {/* Preview */}
                                            <div style={{ height: '140px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {isVideo ? (
                                                    <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
                                                        <Film size={26} color="var(--accent-gold)" />
                                                        <span style={{ fontSize: '0.72rem' }}>Video</span>
                                                    </div>
                                                ) : mediaUrl ? (
                                                    <img src={mediaUrl} alt={`Gallery ${gIdx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                                                ) : (
                                                    <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.72rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
                                                        <ImageIcon size={22} color="var(--text-secondary)" />
                                                        <span>No URL</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Type badge + URL edit row */}
                                            <div style={{ padding: '0.6rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                                                    <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em', background: isVideo ? 'rgba(220,38,38,0.12)' : 'var(--accent-gold-subtle)', color: isVideo ? '#dc2626' : 'var(--accent-gold)', border: isVideo ? '1px solid #dc2626' : '1px solid var(--accent-gold)' }}>
                                                        {isVideo ? '▶ Video' : '🖼 Image'}
                                                    </span>
                                                    <button type="button" onClick={() => handleRemoveGalleryImage(gIdx)} style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', color: '#dc2626', fontSize: '0.7rem', cursor: 'pointer', fontWeight: 700, borderRadius: '6px', padding: '0.2rem 0.55rem' }}>
                                                        ✕
                                                    </button>
                                                </div>
                                                <input
                                                    type="text"
                                                    value={mediaUrl}
                                                    onChange={e => handleGalleryUrlChange(gIdx, e.target.value)}
                                                    placeholder="Paste image or video URL..."
                                                    style={{ fontSize: '0.7rem', padding: '0.35rem 0.5rem', border: '1px solid var(--border-color)', borderRadius: '6px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', width: '100%', boxSizing: 'border-box' }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div
                                onClick={() => setGalleryPickerOpen(true)}
                                style={{ padding: '2.5rem', border: '2px dashed var(--border-color)', borderRadius: '14px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '2.5rem', cursor: 'pointer', transition: 'border-color 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
                            >
                                <ImageIcon size={36} color="var(--accent-gold)" style={{ opacity: 0.8 }} />
                                <p style={{ margin: 0 }}>No gallery media added yet.</p>
                                <span style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>Click to open Media Library →</span>
                            </div>
                        )}

                        <hr style={{ borderColor: 'var(--border-color)', margin: '2.5rem 0' }} />

                        {/* WordPress-like Custom Fields Manager */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-gold)', marginBottom: '0.25rem' }}>Dynamic Custom Fields</h3>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Add custom key-value metadata to render on the event details page (e.g. Price, capacity, dress code).</p>
                            </div>
                            <button 
                                type="button" 
                                onClick={handleAddCustomField}
                                className="btn btn-secondary btn-small"
                                style={{ cursor: 'pointer' }}
                            >
                                + Add Field
                            </button>
                        </div>

                        {data.custom_fields.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                                {data.custom_fields.map((field, idx) => (
                                    <div 
                                        key={idx} 
                                        style={{ 
                                            display: 'flex', 
                                            gap: '1rem', 
                                            alignItems: 'center', 
                                            backgroundColor: 'var(--bg-secondary)', 
                                            padding: '1rem', 
                                            border: '1px solid var(--border-color)', 
                                            borderRadius: 'var(--border-radius)' 
                                        }}
                                    >
                                        <div className="form-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                                            <label className="form-label" style={{ fontSize: '0.75rem' }}>Field Label</label>
                                            <input 
                                                type="text" 
                                                className="form-control"
                                                value={field.label}
                                                onChange={e => handleCustomFieldChange(idx, 'label', e.target.value)}
                                                placeholder="e.g. Ticket Price or Capacity"
                                                required
                                            />
                                        </div>

                                        <div className="form-group" style={{ flexGrow: 2, marginBottom: 0 }}>
                                            <label className="form-label" style={{ fontSize: '0.75rem' }}>Field Value</label>
                                            <input 
                                                type="text" 
                                                className="form-control"
                                                value={field.value}
                                                onChange={e => handleCustomFieldChange(idx, 'value', e.target.value)}
                                                placeholder="e.g. $45 or 500 Guests"
                                                required
                                            />
                                        </div>

                                        <button 
                                            type="button" 
                                            onClick={() => handleRemoveCustomField(idx)}
                                            className="btn btn-danger btn-small"
                                            style={{ marginTop: '1.2rem', cursor: 'pointer' }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                                No custom fields configured for this event. Click "+ Add Field" to add metadata.
                            </div>
                        )}
                    </div>
                )}

                {/* 2. SEO TAB */}
                {activeTab === 'seo' && (
                    <div>
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--accent-gold)' }}>SEO Meta Parameters</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '2rem' }}>
                            Providing specific SEO configurations for this event will overwrite default global settings.
                        </p>

                        <div className="form-group">
                            <label className="form-label">Meta Title</label>
                            <input 
                                type="text"
                                className="form-control"
                                value={data.meta_title}
                                onChange={e => setData('meta_title', e.target.value)}
                            />
                            {errors.meta_title && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.meta_title}</div>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Meta Description</label>
                            <textarea 
                                className="form-control"
                                value={data.meta_description}
                                onChange={e => setData('meta_description', e.target.value)}
                                style={{ minHeight: '100px' }}
                            ></textarea>
                            {errors.meta_description && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.meta_description}</div>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Meta Keywords</label>
                            <input 
                                type="text"
                                className="form-control"
                                value={data.meta_keywords}
                                onChange={e => setData('meta_keywords', e.target.value)}
                            />
                            {errors.meta_keywords && <div style={{ color: 'var(--error)', fontSize: '0.85rem' }}>{errors.meta_keywords}</div>}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                    <button 
                        type="submit" 
                        className="btn btn-primary" 
                        disabled={processing}
                        style={{ cursor: 'pointer' }}
                    >
                        {processing ? 'Saving...' : 'Save Event'}
                    </button>
                    <Link href="/admin/events" className="btn btn-secondary">
                        Cancel
                    </Link>
                </div>

            </form>

            {/* Featured Image Media Picker Modal */}
            <MediaPickerModal
                isOpen={featuredPickerOpen}
                onClose={() => setFeaturedPickerOpen(false)}
                currentUrl={data.image_path || previewUrl || ''}
                onSelectImage={(url) => {
                    setData('image_path', url);
                    setPreviewUrl(url);
                }}
            />

            {/* Gallery Media Picker Modal – multi-select + video support */}
            <MediaPickerModal
                isOpen={galleryPickerOpen}
                onClose={() => setGalleryPickerOpen(false)}
                multiSelect={true}
                allowVideo={true}
                onSelectImages={(urls) => {
                    // Append all picked URLs to existing gallery, skip empty strings
                    const validUrls = urls.filter(u => u && u.trim());
                    if (validUrls.length > 0) {
                        setData('gallery', [...(data.gallery || []), ...validUrls]);
                    }
                }}
            />
        </AdminLayout>
    );
}
