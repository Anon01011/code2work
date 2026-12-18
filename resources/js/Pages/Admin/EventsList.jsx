import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Eye, Trash2 } from 'lucide-react';

export default function EventsList({ events }) {
    
    const handleDelete = (id, title) => {
        if (confirm(`Are you sure you want to permanently delete the event "${title}"?`)) {
            router.delete(`/admin/events/${id}`);
        }
    };

    return (
        <AdminLayout>
            <Head title="Events Manager" />

            <div className="admin-title-row">
                <div>
                    <h2>Events Portfolio Manager</h2>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Create, modify, upload photos, and manage SEO options for events.
                    </div>
                </div>
                <Link href="/admin/events/create" className="btn btn-primary">
                    + Add New Event
                </Link>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {events && events.length > 0 ? (
                    <div style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Thumbnail</th>
                                <th>Event Title</th>
                                <th>Event Date</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map((e) => (
                                <tr key={e.id}>
                                    <td>
                                        {e.image_path ? (
                                            <img 
                                                src={e.image_path} 
                                                alt={e.title} 
                                                style={{ width: '60px', height: '40px', objectFit: 'cover', border: '1px solid var(--border-color)' }} 
                                            />
                                        ) : (
                                            <div style={{ width: '60px', height: '40px', backgroundColor: '#151513', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: 'var(--accent-gold)' }}>
                                                NO IMG
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                                        {e.title}
                                    </td>
                                    <td>
                                        {new Date(e.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td>{e.location}</td>
                                    <td>
                                        <span className={`badge ${e.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                                            {e.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <a
                                                href={`/events/${e.slug}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-secondary btn-small"
                                                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                                title="View Event"
                                            >
                                                <Eye size={13} /> View
                                            </a>
                                            <Link href={`/admin/events/${e.id}/edit`} className="btn btn-secondary btn-small">
                                                Edit
                                            </Link>
                                            <button 
                                                type="button" 
                                                onClick={() => handleDelete(e.id, e.title)} 
                                                className="btn btn-danger btn-small"
                                                style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                                title="Delete Event"
                                            >
                                                <Trash2 size={13} /> Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                ) : (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No events found. Click "+ Add New Event" to get started!
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
