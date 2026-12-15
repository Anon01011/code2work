import React, { useState, useEffect } from 'react';
import { Image, Upload, Link as LinkIcon, Search, X, Check, Loader2, Video, Sparkles } from 'lucide-react';

/**
 * MediaPickerModal
 *
 * Props:
 *  isOpen        – boolean
 *  onClose       – () => void
 *  onSelectImage – (url: string) => void          [single mode]
 *  onSelectImages – (urls: string[]) => void      [multi mode]
 *  currentUrl    – string (pre-selected url in single mode)
 *  multiSelect   – boolean (default false)
 *  allowVideo    – boolean (default false) — show a "Video URL" tab
 */
export default function MediaPickerModal({
    isOpen,
    onClose,
    onSelectImage,
    onSelectImages,
    currentUrl = '',
    multiSelect = false,
    allowVideo = false,
}) {
    const [activeTab, setActiveTab] = useState('library'); // 'library' | 'upload' | 'url' | 'video'
    const [mediaItems, setMediaItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    // single-select state
    const [selectedUrl, setSelectedUrl] = useState(currentUrl);

    // multi-select state: Set of URLs
    const [selectedUrls, setSelectedUrls] = useState(new Set());

    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [customUrlInput, setCustomUrlInput] = useState('');
    const [videoUrlInput, setVideoUrlInput] = useState('');

    useEffect(() => {
        if (isOpen) {
            setSelectedUrl(currentUrl);
            setSelectedUrls(new Set());
            setCustomUrlInput('');
            setVideoUrlInput('');
            setActiveTab('library');
            fetchMedia();
        }
    }, [isOpen]);

    const fetchMedia = async () => {
        setLoading(true);
        try {
            const res = await fetch('/admin/media');
            if (res.ok) {
                const data = await res.json();
                setMediaItems(data.media || []);
            }
        } catch (err) {
            console.error('Failed to load media library:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        setUploadError('');

        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const uploadedUrls = [];

        for (const file of Array.from(files)) {
            const formData = new FormData();
            formData.append('file', file);
            try {
                const res = await window.axios.post('/admin/media/upload', formData, {
                    headers: {
                        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                        'Accept': 'application/json',
                    },
                });
                const data = res.data;
                if (data?.url) {
                    uploadedUrls.push(data.url);
                } else {
                    setUploadError(data?.message || 'Upload failed for one or more files.');
                }
            } catch (err) {
                const serverMsg =
                    err?.response?.data?.errors?.file?.[0] ||
                    err?.response?.data?.message ||
                    (err?.response?.status === 413 ? 'Image exceeds maximum server upload size (5 MB).' : null) ||
                    (err?.response?.status === 419 ? 'Session expired. Refresh the page and try again.' : null);
                setUploadError(serverMsg || 'Upload failed. Please verify the image is JPG, PNG, WEBP, or GIF under 5 MB.');
            }
        }

        e.target.value = '';
        await fetchMedia();
        setUploading(false);

        if (uploadedUrls.length > 0) {
            if (multiSelect) {
                setSelectedUrls(prev => new Set([...prev, ...uploadedUrls]));
                setActiveTab('library');
            } else {
                setSelectedUrl(uploadedUrls[0]);
                setActiveTab('library');
            }
        }
    };

    const toggleMultiSelect = (url) => {
        setSelectedUrls(prev => {
            const next = new Set(prev);
            if (next.has(url)) {
                next.delete(url);
            } else {
                next.add(url);
            }
            return next;
        });
    };

    const handleConfirmSelection = () => {
        if (multiSelect) {
            // Collect all selected from library + video/custom URL if typed
            const urls = [...selectedUrls];
            if (activeTab === 'url' && customUrlInput.trim()) {
                urls.push(customUrlInput.trim());
            }
            if (activeTab === 'video' && videoUrlInput.trim()) {
                urls.push(videoUrlInput.trim());
            }
            if (typeof onSelectImages === 'function') {
                onSelectImages(urls);
            }
        } else {
            const finalUrl =
                activeTab === 'url'
                    ? customUrlInput
                    : activeTab === 'video'
                    ? videoUrlInput
                    : selectedUrl;
            if (typeof onSelectImage === 'function') {
                onSelectImage(finalUrl);
            }
        }
        onClose();
    };

    if (!isOpen) return null;

    const filteredMedia = mediaItems.filter(m =>
        m.filename.toLowerCase().includes(search.toLowerCase())
    );

    const ACCENT = 'var(--accent-gold, #ff0000)';
    const ACCENT_CONTRAST = 'var(--btn-primary-text, var(--accent-contrast, #ffffff))';

    const tabs = [
        { key: 'library', label: 'Media Library', icon: Image },
        { key: 'upload', label: 'Upload', icon: Upload },
        { key: 'url', label: 'Image URL', icon: LinkIcon },
    ];
    if (allowVideo) {
        tabs.push({ key: 'video', label: 'Video URL', icon: Video });
    }

    const totalSelected = multiSelect ? selectedUrls.size : (selectedUrl ? 1 : 0);

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
        }}>
            <div style={{
                width: '1000px',
                maxWidth: '95vw',
                height: '660px',
                maxHeight: '92vh',
                backgroundColor: '#181816',
                border: '1px solid #2e2e2a',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
                overflow: 'hidden',
                fontFamily: "'Inter', system-ui, sans-serif"
            }}>
                {/* Header */}
                <div style={{
                    padding: '1rem 1.5rem',
                    borderBottom: '1px solid #2e2e2a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#141412'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Image size={20} color={ACCENT} />
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#eee', margin: 0 }}>
                            {multiSelect ? 'Media Library — Select Multiple' : 'Media Library — Choose Image'}
                        </h3>
                        {multiSelect && totalSelected > 0 && (
                            <span style={{ background: ACCENT, color: ACCENT_CONTRAST, fontSize: '0.7rem', fontWeight: 800, padding: '0.15rem 0.55rem', borderRadius: '20px' }}>
                                {totalSelected} selected
                            </span>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: '4px', display: 'flex', borderRadius: '4px' }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Tab Navigation */}
                <div style={{ display: 'flex', borderBottom: '1px solid #2e2e2a', backgroundColor: '#111110', padding: '0 1.5rem' }}>
                    {tabs.map(({ key, label, icon: Icon }) => {
                        const active = activeTab === key;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setActiveTab(key)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    padding: '0.85rem 1.25rem',
                                    background: 'transparent',
                                    border: 'none',
                                    borderBottom: active ? `2px solid ${ACCENT}` : '2px solid transparent',
                                    color: active ? ACCENT : '#888',
                                    fontWeight: active ? 700 : 500,
                                    fontSize: '0.82rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s'
                                }}
                            >
                                <Icon size={15} />
                                {label}
                            </button>
                        );
                    })}
                </div>

                {/* Body Area */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', backgroundColor: '#141412' }}>

                    {/* TAB 1: MEDIA LIBRARY */}
                    {activeTab === 'library' && (
                        <div>
                            {multiSelect && (
                                <div style={{ marginBottom: '1rem', padding: '0.6rem 0.9rem', background: 'var(--accent-gold-subtle)', border: '1px solid var(--accent-soft-border)', borderRadius: '6px', fontSize: '0.78rem', color: '#bbb', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Sparkles size={14} color={ACCENT} /> Click images to select/deselect. You can select multiple images at once.
                                </div>
                            )}

                            {/* Search bar */}
                            <div style={{ position: 'relative', marginBottom: '1.25rem', maxWidth: '350px' }}>
                                <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
                                <input
                                    type="text"
                                    placeholder="Search images..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem 0.75rem 0.5rem 2.2rem',
                                        background: '#1c1c1a',
                                        border: '1px solid #2e2e2a',
                                        borderRadius: '6px',
                                        color: '#eee',
                                        fontSize: '0.82rem',
                                        outline: 'none',
                                        boxSizing: 'border-box',
                                    }}
                                />
                            </div>

                            {loading ? (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem', color: '#888', gap: '0.5rem' }}>
                                    <Loader2 size={24} className="animate-spin" />
                                    <span>Loading media assets...</span>
                                </div>
                            ) : filteredMedia.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#666', fontSize: '0.85rem' }}>
                                    <Image size={36} style={{ marginBottom: '0.75rem', opacity: 0.3 }} />
                                    <p>No media files found. Upload some images first.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' }}>
                                    {filteredMedia.map((item, idx) => {
                                        const isSelected = multiSelect
                                            ? selectedUrls.has(item.url)
                                            : selectedUrl === item.url;
                                        return (
                                            <div
                                                key={idx}
                                                onClick={() => multiSelect ? toggleMultiSelect(item.url) : setSelectedUrl(item.url)}
                                                style={{
                                                    aspectRatio: '1',
                                                    position: 'relative',
                                                    borderRadius: '6px',
                                                    overflow: 'hidden',
                                                    border: isSelected ? `3px solid ${ACCENT}` : '1px solid #2e2e2a',
                                                    cursor: 'pointer',
                                                    backgroundColor: '#0a0a09',
                                                    transition: 'all 0.15s',
                                                    boxShadow: isSelected ? `0 0 0 2px ${ACCENT}33` : 'none',
                                                }}
                                            >
                                                <img
                                                    src={item.url}
                                                    alt={item.filename}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                                {isSelected && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: '6px',
                                                        right: '6px',
                                                        backgroundColor: ACCENT,
                                                        color: ACCENT_CONTRAST,
                                                        borderRadius: '50%',
                                                        width: '22px',
                                                        height: '22px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
                                                    }}>
                                                        <Check size={14} strokeWidth={3} />
                                                    </div>
                                                )}
                                                {multiSelect && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: '6px',
                                                        left: '6px',
                                                        width: '18px',
                                                        height: '18px',
                                                        borderRadius: '4px',
                                                        border: `2px solid ${isSelected ? ACCENT : '#555'}`,
                                                        backgroundColor: isSelected ? ACCENT : 'rgba(0,0,0,0.5)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}>
                                                        {isSelected && <Check size={11} strokeWidth={3} color="#111" />}
                                                    </div>
                                                )}
                                                <div style={{
                                                    position: 'absolute',
                                                    bottom: 0,
                                                    width: '100%',
                                                    background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
                                                    padding: '0.4rem 0.5rem',
                                                    fontSize: '0.58rem',
                                                    color: '#ddd',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    {item.filename}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 2: UPLOAD FILE */}
                    {activeTab === 'upload' && (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: '340px',
                            border: '2px dashed #2e2e2a',
                            borderRadius: '10px',
                            backgroundColor: '#111110',
                            padding: '2rem',
                            textAlign: 'center'
                        }}>
                            <Upload size={48} color={ACCENT} style={{ marginBottom: '1rem', opacity: 0.8 }} />
                            <h4 style={{ fontSize: '1.1rem', color: '#eee', marginBottom: '0.4rem' }}>
                                {multiSelect ? 'Upload Multiple Images' : 'Upload Image'}
                            </h4>
                            <p style={{ fontSize: '0.82rem', color: '#888', marginBottom: '1.5rem' }}>
                                Maximum 5 MB per file. Supported: JPG, PNG, WEBP, GIF.
                                {multiSelect && ' You can select multiple files at once.'}
                            </p>

                            <label style={{
                                padding: '0.6rem 1.4rem',
                                backgroundColor: ACCENT,
                                color: ACCENT_CONTRAST,
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                borderRadius: '6px',
                                cursor: uploading ? 'wait' : 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}>
                                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                                {uploading ? 'Uploading...' : (multiSelect ? 'Select Files from Computer' : 'Select File from Computer')}
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple={multiSelect}
                                    onChange={handleFileUpload}
                                    disabled={uploading}
                                    style={{ display: 'none' }}
                                />
                            </label>

                            {uploadError && (
                                <div style={{ marginTop: '1rem', color: '#f87171', fontSize: '0.8rem' }}>
                                    {uploadError}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 3: IMAGE URL */}
                    {activeTab === 'url' && (
                        <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
                            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#888', marginBottom: '0.5rem', fontWeight: 600 }}>
                                External Image URL
                            </label>
                            <input
                                type="text"
                                value={customUrlInput}
                                onChange={e => setCustomUrlInput(e.target.value)}
                                placeholder="https://images.unsplash.com/photo-..."
                                style={{
                                    width: '100%',
                                    padding: '0.65rem 0.85rem',
                                    backgroundColor: '#1a1a18',
                                    border: '1px solid #2e2e2a',
                                    borderRadius: '6px',
                                    color: '#eee',
                                    fontSize: '0.88rem',
                                    marginBottom: '1.5rem',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                }}
                            />
                            {customUrlInput && (
                                <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid #2e2e2a', maxHeight: '250px' }}>
                                    <img src={customUrlInput} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000' }} />
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 4: VIDEO URL (only shown if allowVideo=true) */}
                    {activeTab === 'video' && (
                        <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
                            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#888', marginBottom: '0.5rem', fontWeight: 600 }}>
                                Video URL
                            </label>
                            <p style={{ fontSize: '0.78rem', color: '#666', marginBottom: '0.75rem' }}>
                                Supported: YouTube, Vimeo, or direct MP4/WEBM links.
                            </p>
                            <input
                                type="text"
                                value={videoUrlInput}
                                onChange={e => setVideoUrlInput(e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=... or https://cdn.example.com/video.mp4"
                                style={{
                                    width: '100%',
                                    padding: '0.65rem 0.85rem',
                                    backgroundColor: '#1a1a18',
                                    border: '1px solid #2e2e2a',
                                    borderRadius: '6px',
                                    color: '#eee',
                                    fontSize: '0.88rem',
                                    marginBottom: '1rem',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                }}
                            />
                            {videoUrlInput && (
                                <div style={{ padding: '0.75rem', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: '6px', fontSize: '0.78rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Video size={14} /> Video URL detected — will render as embedded player in the gallery.
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Action Bar */}
                <div style={{
                    padding: '1rem 1.5rem',
                    borderTop: '1px solid #2e2e2a',
                    backgroundColor: '#111110',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {!multiSelect && selectedUrl && (
                            <>
                                <img src={selectedUrl} alt="Selected preview" style={{ width: '38px', height: '38px', borderRadius: '4px', objectFit: 'cover', border: '1px solid #333' }} />
                                <span style={{ fontSize: '0.78rem', color: '#aaa', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {selectedUrl}
                                </span>
                            </>
                        )}
                        {multiSelect && selectedUrls.size > 0 && (
                            <span style={{ fontSize: '0.78rem', color: ACCENT, fontWeight: 700 }}>
                                ✓ {selectedUrls.size} {selectedUrls.size === 1 ? 'image' : 'images'} selected
                            </span>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                padding: '0.55rem 1.2rem',
                                backgroundColor: 'transparent',
                                border: '1px solid #333',
                                color: '#aaa',
                                borderRadius: '5px',
                                fontSize: '0.82rem',
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirmSelection}
                            disabled={multiSelect ? selectedUrls.size === 0 && !customUrlInput && !videoUrlInput : (!selectedUrl && !customUrlInput && !videoUrlInput)}
                            style={{
                                padding: '0.55rem 1.4rem',
                                backgroundColor: (multiSelect ? selectedUrls.size > 0 : (selectedUrl || customUrlInput || videoUrlInput)) ? 'var(--btn-primary-bg, var(--accent-gold))' : '#333',
                                color: (multiSelect ? selectedUrls.size > 0 : (selectedUrl || customUrlInput || videoUrlInput)) ? ACCENT_CONTRAST : '#999',
                                border: 'none',
                                fontWeight: 700,
                                borderRadius: '5px',
                                fontSize: '0.82rem',
                                cursor: (multiSelect ? selectedUrls.size > 0 : (selectedUrl || customUrlInput || videoUrlInput)) ? 'pointer' : 'not-allowed'
                            }}
                        >
                            {multiSelect
                                ? `Insert ${selectedUrls.size > 0 ? selectedUrls.size + ' ' : ''}Item${selectedUrls.size !== 1 ? 's' : ''}`
                                : 'Insert Image'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
