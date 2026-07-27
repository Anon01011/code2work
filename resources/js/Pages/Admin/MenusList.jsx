import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function MenusList({ menus }) {
    const [selectedMenuIndex, setSelectedMenuIndex] = useState(0);
    const activeMenu = menus[selectedMenuIndex];

    const { data, setData, put, processing, errors } = useForm({
        items: activeMenu?.items || []
    });

    // Handle switching between Header and Footer menus
    const handleSwitchMenu = (idx) => {
        setSelectedMenuIndex(idx);
        setData('items', menus[idx]?.items || []);
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index] = {
            ...newItems[index],
            [field]: value
        };
        setData('items', newItems);
    };

    const handleAddItem = () => {
        setData('items', [
            ...data.items,
            { label: 'New Link', url: '/' }
        ]);
    };

    const handleRemoveItem = (index) => {
        const newItems = data.items.filter((_, idx) => idx !== index);
        setData('items', newItems);
    };

    const handleMoveUp = (index) => {
        if (index === 0) return;
        const newItems = [...data.items];
        const temp = newItems[index];
        newItems[index] = newItems[index - 1];
        newItems[index - 1] = temp;
        setData('items', newItems);
    };

    const handleMoveDown = (index) => {
        if (index === data.items.length - 1) return;
        const newItems = [...data.items];
        const temp = newItems[index];
        newItems[index] = newItems[index + 1];
        newItems[index + 1] = temp;
        setData('items', newItems);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/admin/menus/${activeMenu.id}`);
    };

    return (
        <AdminLayout>
            <Head title="Menu Manager" />

            <div className="admin-header">
                <div>
                    <h2>Navigation Menu Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Reorder, add, or delete links from the public navigation headers and footers.
                    </div>
                </div>
            </div>

            {/* Menu Tabs */}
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

            <form onSubmit={handleSubmit} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-gold)' }}>
                        Configure Links ({data.items.length})
                    </h3>
                    <button 
                        type="button" 
                        onClick={handleAddItem}
                        className="btn btn-secondary btn-small"
                        style={{ cursor: 'pointer' }}
                    >
                        + Add Custom Link
                    </button>
                </div>

                {data.items.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        {data.items.map((item, idx) => (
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
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <button 
                                        type="button" 
                                        onClick={() => handleMoveUp(idx)} 
                                        disabled={idx === 0}
                                        style={{ background: 'none', border: 'none', color: idx === 0 ? '#333' : 'var(--accent-gold)', cursor: idx === 0 ? 'default' : 'pointer', fontSize: '0.75rem' }}
                                    >
                                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&#9650;
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => handleMoveDown(idx)} 
                                        disabled={idx === data.items.length - 1}
                                        style={{ background: 'none', border: 'none', color: idx === data.items.length - 1 ? '#333' : 'var(--accent-gold)', cursor: idx === data.items.length - 1 ? 'default' : 'pointer', fontSize: '0.75rem' }}
                                    >
                                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&#9660;
                                    </button>
                                </div>

                                <div className="form-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Link Text / Label</label>
                                    <input 
                                        type="text" 
                                        className="form-control"
                                        value={item.label}
                                        onChange={e => handleItemChange(idx, 'label', e.target.value)}
                                        required
                                    />
                                    {errors[`items.${idx}.label`] && <div style={{ color: 'var(--error)', fontSize: '0.75rem' }}>Field Required</div>}
                                </div>

                                <div className="form-group" style={{ flexGrow: 2, marginBottom: 0 }}>
                                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Destination URL / Path</label>
                                    <input 
                                        type="text" 
                                        className="form-control"
                                        value={item.url}
                                        onChange={e => handleItemChange(idx, 'url', e.target.value)}
                                        required
                                        placeholder="e.g. /about or https://google.com"
                                    />
                                    {errors[`items.${idx}.url`] && <div style={{ color: 'var(--error)', fontSize: '0.75rem' }}>Field Required</div>}
                                </div>

                                <button 
                                    type="button" 
                                    onClick={() => handleRemoveItem(idx)}
                                    className="btn btn-danger btn-small"
                                    style={{ marginTop: '1.2rem', cursor: 'pointer' }}
                                >
                                    Delete
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius)', marginBottom: '2rem' }}>
                        No navigation links configured yet. Click "+ Add Custom Link" to build your navbar.
                    </div>
                )}

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                    <button 
                        type="submit" 
                        className="btn btn-primary" 
                        disabled={processing}
                        style={{ cursor: 'pointer' }}
                    >
                        {processing ? 'Saving Menu...' : 'Apply Menu Configuration'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
