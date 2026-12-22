import React, { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import { pageTitle } from '@/lib/branding';
import { GripVertical, ChevronDown, ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react';

export default function MenusList({ menus }) {
    const { settings } = usePage().props;
    const [selectedMenuIndex, setSelectedMenuIndex] = useState(0);
    const [dragItemIdx, setDragItemIdx] = useState(null);
    const [dropItemIdx, setDropItemIdx] = useState(null);
    const [dragChild, setDragChild] = useState(null); // { parentIdx, childIdx }
    const [dropChild, setDropChild] = useState(null); // { parentIdx, childIdx }

    const activeMenu = menus[selectedMenuIndex];

    const { data, setData, put, processing, errors, isDirty } = useForm({
        items: activeMenu?.items || [],
    });

    const handleSwitchMenu = (idx) => {
        setSelectedMenuIndex(idx);
        setData('items', menus[idx]?.items || []);
        setDragItemIdx(null);
        setDropItemIdx(null);
        setDragChild(null);
        setDropChild(null);
    };

    const reorderArray = (arr, from, to) => {
        if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr;
        const copy = [...arr];
        const [moved] = copy.splice(from, 1);
        copy.splice(to, 0, moved);
        return copy;
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index] = {
            ...newItems[index],
            [field]: value,
        };
        setData('items', newItems);
    };

    const handleAddItem = () => {
        setData('items', [
            ...data.items,
            { label: 'New Link', url: '/', children: [] },
        ]);
    };

    const handleRemoveItem = (index) => {
        setData('items', data.items.filter((_, idx) => idx !== index));
    };

    const handleMoveUp = (index) => {
        if (index === 0) return;
        setData('items', reorderArray(data.items, index, index - 1));
    };

    const handleMoveDown = (index) => {
        if (index >= data.items.length - 1) return;
        setData('items', reorderArray(data.items, index, index + 1));
    };

    const handleAddChild = (parentIdx) => {
        const newItems = [...data.items];
        const existingChildren = Array.isArray(newItems[parentIdx].children) ? newItems[parentIdx].children : [];
        newItems[parentIdx] = {
            ...newItems[parentIdx],
            children: [...existingChildren, { label: 'Sub Link', url: '/', description: '' }],
        };
        setData('items', newItems);
    };

    const handleChildChange = (parentIdx, childIdx, field, value) => {
        const newItems = [...data.items];
        const children = [...(newItems[parentIdx].children || [])];
        children[childIdx] = { ...children[childIdx], [field]: value };
        newItems[parentIdx] = { ...newItems[parentIdx], children };
        setData('items', newItems);
    };

    const handleRemoveChild = (parentIdx, childIdx) => {
        const newItems = [...data.items];
        const children = (newItems[parentIdx].children || []).filter((_, i) => i !== childIdx);
        newItems[parentIdx] = { ...newItems[parentIdx], children };
        setData('items', newItems);
    };

    const handleMoveChild = (parentIdx, fromIdx, toIdx) => {
        const newItems = [...data.items];
        const children = newItems[parentIdx].children || [];
        newItems[parentIdx] = {
            ...newItems[parentIdx],
            children: reorderArray(children, fromIdx, toIdx),
        };
        setData('items', newItems);
    };

    const handleTopDrop = (targetIdx) => {
        if (dragItemIdx !== null && dragItemIdx !== targetIdx) {
            setData('items', reorderArray(data.items, dragItemIdx, targetIdx));
        }
        setDragItemIdx(null);
        setDropItemIdx(null);
    };

    const handleChildDrop = (parentIdx, targetChildIdx) => {
        if (dragChild && dragChild.parentIdx === parentIdx && dragChild.childIdx !== targetChildIdx) {
            handleMoveChild(parentIdx, dragChild.childIdx, targetChildIdx);
        }
        setDragChild(null);
        setDropChild(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/admin/menus/${activeMenu.route_key}`);
    };

    return (
        <AdminLayout>
            <Head title={pageTitle('Menu Manager', settings)} />

            <AdminBackButton href="/admin" label="Back to Dashboard" isDirty={isDirty} />

            <div className="admin-header">
                <div>
                    <h2>Drag &amp; Drop Menu Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Drag top-level items or dropdown submenus to reorder your Header and Footer navigation.
                    </div>
                </div>
            </div>

            <div className="tabs-container">
                {menus.map((m, idx) => (
                    <button
                        key={m.id}
                        type="button"
                        className={`tab-btn ${selectedMenuIndex === idx ? 'active' : ''}`}
                        onClick={() => handleSwitchMenu(idx)}
                        style={{ textTransform: 'capitalize' }}
                    >
                        {m.location} Navigation
                    </button>
                ))}
            </div>

            {/* Live Header Preview */}
            {activeMenu?.location === 'header' && data.items.length > 0 && (
                <div style={{
                    background: '#0f172a',
                    color: '#f8fafc',
                    borderRadius: '12px',
                    padding: '0.85rem 1.25rem',
                    marginBottom: '1.25rem',
                    border: '1px solid var(--accent-soft-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)' }}>
                        Live Header Preview:
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', flex: 1 }}>
                        {data.items.map((item, idx) => (
                            <span key={idx} style={{ fontSize: '0.8rem', fontWeight: 600, color: '#e2e8f0', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                {item.label || 'Untitled'}
                                {Array.isArray(item.children) && item.children.length > 0 && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '0.68rem', color: 'var(--accent-gold-bright)' }}>
                                        <ChevronDown size={12} />({item.children.length})
                                    </span>
                                )}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-gold)', margin: 0 }}>
                        Configure Links ({data.items.length}) — Drag <GripVertical size={14} style={{ verticalAlign: 'middle' }} /> to Reorder
                    </h3>
                    <button
                        type="button"
                        onClick={handleAddItem}
                        className="btn btn-secondary btn-small"
                        style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                        <Plus size={14} /> Add Top-Level Link
                    </button>
                </div>

                {data.items.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        {data.items.map((item, idx) => {
                            const isTopDragging = dragItemIdx === idx;
                            const isTopDropTarget = dropItemIdx === idx && dragItemIdx !== null && dragItemIdx !== idx;
                            return (
                                <div
                                    key={idx}
                                    draggable
                                    onDragStart={(e) => {
                                        if (dragChild) return;
                                        setDragItemIdx(idx);
                                        e.dataTransfer.effectAllowed = 'move';
                                    }}
                                    onDragOver={(e) => {
                                        if (dragChild) return;
                                        e.preventDefault();
                                        if (dropItemIdx !== idx) setDropItemIdx(idx);
                                    }}
                                    onDrop={(e) => {
                                        if (dragChild) return;
                                        e.preventDefault();
                                        handleTopDrop(idx);
                                    }}
                                    onDragEnd={() => {
                                        setDragItemIdx(null);
                                        setDropItemIdx(null);
                                    }}
                                    style={{
                                        backgroundColor: 'var(--bg-secondary)',
                                        padding: '1rem',
                                        border: isTopDropTarget ? '2px dashed var(--accent-gold)' : '1px solid var(--border-color)',
                                        borderRadius: 'var(--border-radius)',
                                        opacity: isTopDragging ? 0.55 : 1,
                                        transition: 'border-color 0.15s ease, opacity 0.15s ease',
                                    }}
                                >
                                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)' }}>
                                            <span title="Drag to reorder" style={{ cursor: 'grab', display: 'inline-flex', padding: '0.25rem', color: 'var(--accent-gold)' }}>
                                                <GripVertical size={18} />
                                            </span>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                                                <button type="button" onClick={() => handleMoveUp(idx)} disabled={idx === 0} title="Move Up" style={{ background: 'none', border: 'none', color: idx === 0 ? '#64748b' : 'var(--accent-gold)', cursor: idx === 0 ? 'default' : 'pointer', padding: 0 }}>
                                                    <ArrowUp size={13} />
                                                </button>
                                                <button type="button" onClick={() => handleMoveDown(idx)} disabled={idx === data.items.length - 1} title="Move Down" style={{ background: 'none', border: 'none', color: idx === data.items.length - 1 ? '#64748b' : 'var(--accent-gold)', cursor: idx === data.items.length - 1 ? 'default' : 'pointer', padding: 0 }}>
                                                    <ArrowDown size={13} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="form-group" style={{ flexGrow: 1, minWidth: '160px', marginBottom: 0 }}>
                                            <label className="form-label" style={{ fontSize: '0.74rem' }}>Link Text</label>
                                            <input type="text" className="form-control" value={item.label} onChange={e => handleItemChange(idx, 'label', e.target.value)} required />
                                            {errors[`items.${idx}.label`] && <div style={{ color: 'var(--error)', fontSize: '0.75rem' }}>Field Required</div>}
                                        </div>

                                        <div className="form-group" style={{ flexGrow: 2, minWidth: '200px', marginBottom: 0 }}>
                                            <label className="form-label" style={{ fontSize: '0.74rem' }}>Destination URL / Path</label>
                                            <input type="text" className="form-control" value={item.url} onChange={e => handleItemChange(idx, 'url', e.target.value)} required placeholder="e.g. /programs" />
                                            {errors[`items.${idx}.url`] && <div style={{ color: 'var(--error)', fontSize: '0.75rem' }}>Field Required</div>}
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.15rem' }}>
                                            {activeMenu?.location === 'header' && (
                                                <button type="button" onClick={() => handleAddChild(idx)} className="btn btn-secondary btn-small" style={{ cursor: 'pointer' }}>
                                                    + Submenu
                                                </button>
                                            )}
                                            <button type="button" onClick={() => handleRemoveItem(idx)} className="btn btn-danger btn-small" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Trash2 size={13} /> Delete
                                            </button>
                                        </div>
                                    </div>

                                    {Array.isArray(item.children) && item.children.length > 0 && (
                                        <div style={{ marginTop: '0.85rem', paddingLeft: '1.75rem', borderLeft: '2px solid var(--accent-soft-border)', marginLeft: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-gold)' }}>
                                                Sub-Header Dropdown Items ({item.children.length}) — Drag to Reorder
                                            </div>
                                            {item.children.map((child, cIdx) => {
                                                const isChildDrop = dropChild && dropChild.parentIdx === idx && dropChild.childIdx === cIdx && !(dragChild?.parentIdx === idx && dragChild?.childIdx === cIdx);
                                                return (
                                                    <div
                                                        key={cIdx}
                                                        draggable
                                                        onDragStart={(e) => {
                                                            e.stopPropagation();
                                                            setDragChild({ parentIdx: idx, childIdx: cIdx });
                                                            e.dataTransfer.effectAllowed = 'move';
                                                        }}
                                                        onDragOver={(e) => {
                                                            if (!dragChild || dragChild.parentIdx !== idx) return;
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            setDropChild({ parentIdx: idx, childIdx: cIdx });
                                                        }}
                                                        onDrop={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleChildDrop(idx, cIdx);
                                                        }}
                                                        onDragEnd={(e) => {
                                                            e.stopPropagation();
                                                            setDragChild(null);
                                                            setDropChild(null);
                                                        }}
                                                        style={{
                                                            display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap',
                                                            padding: '0.45rem 0.6rem', borderRadius: '8px',
                                                            background: 'var(--bg-card)',
                                                            border: isChildDrop ? '2px dashed var(--accent-gold)' : '1px solid var(--border-color)',
                                                        }}
                                                    >
                                                        <span title="Drag submenu item" style={{ cursor: 'grab', color: 'var(--accent-gold)', display: 'inline-flex' }}>
                                                            <GripVertical size={15} />
                                                        </span>
                                                        <button type="button" onClick={() => handleMoveChild(idx, cIdx, cIdx - 1)} disabled={cIdx === 0} style={{ background: 'none', border: 'none', color: cIdx === 0 ? '#64748b' : 'var(--accent-gold)', cursor: cIdx === 0 ? 'default' : 'pointer', padding: 0 }}>
                                                            <ArrowUp size={12} />
                                                        </button>
                                                        <button type="button" onClick={() => handleMoveChild(idx, cIdx, cIdx + 1)} disabled={cIdx >= item.children.length - 1} style={{ background: 'none', border: 'none', color: cIdx >= item.children.length - 1 ? '#64748b' : 'var(--accent-gold)', cursor: cIdx >= item.children.length - 1 ? 'default' : 'pointer', padding: 0 }}>
                                                            <ArrowDown size={12} />
                                                        </button>
                                                        <input type="text" className="form-control" style={{ flex: 1, minWidth: '130px', padding: '0.42rem 0.65rem', fontSize: '0.82rem' }} value={child.label} onChange={e => handleChildChange(idx, cIdx, 'label', e.target.value)} placeholder="Submenu label" required />
                                                        <input type="text" className="form-control" style={{ flex: 1.2, minWidth: '160px', padding: '0.42rem 0.65rem', fontSize: '0.82rem' }} value={child.url} onChange={e => handleChildChange(idx, cIdx, 'url', e.target.value)} placeholder="/programs/full-stack-development" required />
                                                        <input type="text" className="form-control" style={{ flex: 1.4, minWidth: '170px', padding: '0.42rem 0.65rem', fontSize: '0.82rem' }} value={child.description || ''} onChange={e => handleChildChange(idx, cIdx, 'description', e.target.value)} placeholder="Short sub-header description (optional)" />
                                                        <button type="button" onClick={() => handleRemoveChild(idx, cIdx)} className="btn btn-danger btn-small" style={{ padding: '0.35rem 0.65rem' }}>×</button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius)', marginBottom: '2rem' }}>
                        No navigation links configured yet. Click &quot;+ Add Top-Level Link&quot; to build your navbar.
                    </div>
                )}

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="btn btn-primary" disabled={processing} style={{ cursor: 'pointer' }}>
                        {processing ? 'Saving Menu...' : 'Apply Menu Configuration'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
