import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminBackButton from '@/Components/AdminBackButton';
import MediaPickerModal from '@/Components/MediaPickerModal';
import { getSiteName, pageTitle } from '@/lib/branding';
import { ArrowDown, ArrowLeft, ArrowUp, FolderKanban, Image, Plus, Save, Trash2, UserCheck, X } from 'lucide-react';

function parseDurationDaysJS(duration) {
    const raw = String(duration || '').toLowerCase().trim();
    if (!raw || raw.includes('self')) return 90;
    const m = raw.match(/(\d+(?:\.\d+)?)\s*(day|days|week|weeks|wk|wks|month|months|mo|mos|year|years|yr|yrs)/i);
    if (m) {
        const qty = parseFloat(m[1]) || 1;
        const unit = m[2].toLowerCase();
        if (unit.startsWith('day')) return Math.max(7, Math.round(qty));
        if (unit.startsWith('week') || unit.startsWith('wk')) return Math.max(7, Math.round(qty * 7));
        if (unit.startsWith('month') || unit.startsWith('mo')) return Math.max(14, Math.round(qty * 30));
        if (unit.startsWith('year') || unit.startsWith('yr')) return Math.max(30, Math.round(qty * 365));
    }
    return 90;
}

function recommendForDurationJS(duration, defaultInterval = 'auto_duration') {
    const days = parseDurationDaysJS(duration);
    let count = 3;
    let frequency = 'monthly';
    let interval_days = 30;
    if (days <= 21) {
        count = 2; frequency = 'weekly'; interval_days = 7;
    } else if (days <= 45) {
        count = 2; frequency = 'biweekly'; interval_days = 14;
    } else if (days <= 75) {
        count = 3; frequency = 'auto_duration'; interval_days = Math.max(14, Math.floor(days / 3));
    } else if (days <= 105) {
        count = 3; frequency = 'monthly'; interval_days = 30;
    } else if (days <= 150) {
        count = 4; frequency = 'monthly'; interval_days = 30;
    } else if (days <= 210) {
        count = 6; frequency = 'monthly'; interval_days = 30;
    } else {
        count = Math.min(12, Math.max(6, Math.floor(days / 30)));
        frequency = 'monthly';
        interval_days = 30;
    }
    if (defaultInterval && defaultInterval !== 'auto_duration') {
        frequency = defaultInterval;
        interval_days = defaultInterval === 'weekly' ? 7 : (defaultInterval === 'biweekly' ? 14 : 30);
    }
    return { duration_days: days, count, frequency, interval_days };
}

function buildEqualSplitRowsJS(totalAmount, count, intervalDays) {
    const safeCount = Math.max(2, Math.min(12, Number(count) || 2));
    const totalSubunits = Math.max(0, Math.round(Number(totalAmount || 0) * 100));
    const base = Math.floor(totalSubunits / safeCount);
    const rem = totalSubunits - (base * safeCount);
    const rows = [];
    for (let i = 0; i < safeCount; i++) {
        const sub = base + (i === safeCount - 1 ? rem : 0);
        rows.push({
            label: i === 0 ? 'Installment 1 (Enroll Today)' : `Installment ${i + 1} of ${safeCount}`,
            amount: Number((sub / 100).toFixed(2)),
            due_days: i * intervalDays,
        });
    }
    return rows;
}

export default function CourseForm({
    course = null,
    instructors = [],
    certificateTemplates = [],
    categories = [],
    levels = [],
    durations = [],
    installmentPolicy = {},
}) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const isEdit = Boolean(course?.id);
    const [mediaOpen, setMediaOpen] = useState(false);
    const [newModule, setNewModule] = useState('');
    const [useCustomSplits, setUseCustomSplits] = useState(
        () => Array.isArray(course?.installment_plan_json) && course.installment_plan_json.length > 0
    );

    const [categoryOptions, setCategoryOptions] = useState(() => categories);
    const [levelOptions, setLevelOptions] = useState(() => {
        const list = Array.isArray(levels) && levels.length > 0
            ? [...levels]
            : ['Beginner', 'Beginner to Job-Ready', 'Foundational', 'Intermediate', 'Intermediate / Career Track', 'Intermediate / Job-Ready', 'Advanced'];
        if (course?.level && !list.includes(course.level)) list.push(course.level);
        return list;
    });
    const [durationOptions, setDurationOptions] = useState(() => {
        const list = Array.isArray(durations) && durations.length > 0
            ? [...durations]
            : ['4 Weeks', '6 Weeks', '8 Weeks', '12 Weeks', '16 Weeks', '20 Weeks', '24 Weeks', 'Self-Paced'];
        if (course?.duration && !list.includes(course.duration)) list.push(course.duration);
        return list;
    });

    const [quickModal, setQuickModal] = useState(null); // { type: 'category'|'level'|'duration', value: '', description: '', saving: false, error: '' }

    const matchedInitialCategory = categories.find(
        c => (course?.course_category_id && String(c.id) === String(course.course_category_id)) ||
             (course?.category && c.name.toLowerCase() === course.category.toLowerCase())
    ) || categories[0] || null;

    const form = useForm({
        title: course?.title || '',
        slug: course?.slug || '',
        course_category_id: course?.course_category_id
            ? String(course.course_category_id)
            : (matchedInitialCategory ? String(matchedInitialCategory.id) : ''),
        category: course?.category || matchedInitialCategory?.name || 'Full Stack Development',
        level: course?.level || levelOptions[1] || levelOptions[0] || 'Beginner to Job-Ready',
        duration: course?.duration || durationOptions.find(d => d === '24 Weeks') || durationOptions[0] || '24 Weeks',
        description: course?.description || '',
        instructor_id: course?.instructor_id ? String(course.instructor_id) : '',
        instructor_name: course?.instructor_name || (instructors[0]?.name || `${siteName} Faculty`),
        total_lessons: course?.total_lessons || 24,
        price: course?.price ?? 29999,
        discount_price: course?.discount_price ?? '',
        is_free: Boolean(course?.is_free),
        allow_installments: Boolean(course?.allow_installments),
        installment_count: course?.installment_count || recommendForDurationJS(course?.duration || '24 Weeks', installmentPolicy.default_interval).count,
        installment_frequency: course?.installment_frequency || recommendForDurationJS(course?.duration || '24 Weeks', installmentPolicy.default_interval).frequency,
        installment_interval_days: course?.installment_interval_days || recommendForDurationJS(course?.duration || '24 Weeks', installmentPolicy.default_interval).interval_days,
        installment_plan_json: Array.isArray(course?.installment_plan_json) ? course.installment_plan_json : [],
        thumbnail: course?.thumbnail || '',
        modules: Array.isArray(course?.modules) ? course.modules : [],
        status: course?.status || 'published',
        certificate_template_id: course?.certificate_template_id ? String(course.certificate_template_id) : '',
    });

    const handleCategorySelect = (selectedValue) => {
        const chosenCat = categoryOptions.find(c => String(c.id) === String(selectedValue) || c.name === selectedValue);
        if (chosenCat) {
            form.setData(prev => ({
                ...prev,
                course_category_id: String(chosenCat.id),
                category: chosenCat.name,
            }));
        } else {
            form.setData(prev => ({
                ...prev,
                course_category_id: '',
                category: selectedValue,
            }));
        }
    };

    const handleQuickCreateSubmit = async (e) => {
        e.preventDefault();
        if (!quickModal) return;
        const trimmed = (quickModal.value || '').trim();
        if (!trimmed) {
            setQuickModal(prev => ({ ...prev, error: 'Please enter a value.' }));
            return;
        }

        setQuickModal(prev => ({ ...prev, saving: true, error: '' }));
        try {
            if (quickModal.type === 'category') {
                const res = await window.axios.post('/admin/lms/categories', {
                    name: trimmed,
                    description: (quickModal.description || '').trim(),
                    is_active: true,
                });
                const created = res.data?.category;
                if (created) {
                    setCategoryOptions(prev => [...prev.filter(c => c.id !== created.id), created].sort((a, b) => a.name.localeCompare(b.name)));
                    form.setData(prev => ({
                        ...prev,
                        course_category_id: String(created.id),
                        category: created.name,
                    }));
                }
            } else {
                const res = await window.axios.post('/admin/lms/course-meta-options', {
                    type: quickModal.type,
                    value: trimmed,
                });
                const finalValue = res.data?.value || trimmed;
                const serverOptions = Array.isArray(res.data?.options) ? res.data.options : null;
                if (quickModal.type === 'level') {
                    setLevelOptions(prev => serverOptions || (prev.includes(finalValue) ? prev : [...prev, finalValue]));
                    form.setData('level', finalValue);
                } else {
                    setDurationOptions(prev => serverOptions || (prev.includes(finalValue) ? prev : [...prev, finalValue]));
                    form.setData('duration', finalValue);
                }
            }
            setQuickModal(null);
        } catch (err) {
            const msg = err.response?.data?.errors?.name?.[0]
                || err.response?.data?.errors?.value?.[0]
                || err.response?.data?.message
                || 'Unable to save. Please try again.';
            setQuickModal(prev => ({ ...prev, saving: false, error: msg }));
        }
    };

    const handleInstructorChange = (selectedId) => {
        const chosen = instructors.find(i => String(i.id) === String(selectedId));
        form.setData(prev => ({
            ...prev,
            instructor_id: selectedId,
            instructor_name: chosen ? chosen.name : prev.instructor_name,
        }));
    };

    const addModuleRow = () => {
        const clean = newModule.trim();
        if (!clean) return;
        form.setData('modules', [...(form.data.modules || []), clean]);
        setNewModule('');
    };

    const updateModuleRow = (index, val) => {
        const updated = [...(form.data.modules || [])];
        updated[index] = val;
        form.setData('modules', updated);
    };

    const moveModuleRow = (index, dir) => {
        const arr = [...(form.data.modules || [])];
        const target = index + dir;
        if (target < 0 || target >= arr.length) return;
        [arr[index], arr[target]] = [arr[target], arr[index]];
        form.setData('modules', arr);
    };

    const removeModuleRow = (index) => {
        form.setData('modules', (form.data.modules || []).filter((_, i) => i !== index));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            form.put(`/admin/lms/courses/${course.route_key}`, { preserveScroll: true });
        } else {
            form.post('/admin/lms/courses', { preserveScroll: true });
        }
    };

    const inputStyle = {
        width: '100%', padding: '0.62rem 0.8rem', borderRadius: '8px',
        border: '1px solid var(--border-color)', background: 'var(--bg-primary)',
        color: 'var(--text-primary)', fontSize: '0.88rem',
    };
    const labelStyle = {
        display: 'block', fontSize: '0.75rem', fontWeight: 700,
        color: 'var(--text-secondary)', marginBottom: '0.35rem', textTransform: 'uppercase',
    };

    return (
        <AdminLayout>
            <Head title={pageTitle(isEdit ? `Edit ${course.title} — Admin` : 'Create Course — Admin', settings)} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <AdminBackButton
                    href={isEdit ? `/admin/lms/courses/${course.route_key}` : '/admin/lms/courses'}
                    label={isEdit ? 'Back to Course Hub' : 'Back to Courses Directory'}
                    isDirty={form.isDirty}
                    style={{ marginBottom: 0 }}
                />
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
                    <Link href="/admin/lms/categories" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textDecoration: 'none' }}>
                        <FolderKanban size={14} /> Manage Categories
                    </Link>
                    <Link href="/admin/lms/instructors/create" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textDecoration: 'none' }}>
                        <UserCheck size={14} /> + New Instructor
                    </Link>
                </div>
            </div>

            <div style={{ marginBottom: '1.4rem' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>
                    {isEdit ? `Edit Course: ${course.title}` : 'Create New LMS Course'}
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '0.25rem 0 0' }}>
                    Configure course metadata, assign a lead instructor, select certificate styling, and build curriculum modules.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="c2w-editor-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 2fr) minmax(280px, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
                {/* Main Course Details & Syllabus */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.5rem', display: 'grid', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Course Title *</label>
                            <input type="text" required value={form.data.title} onChange={e => form.setData('title', e.target.value)} style={inputStyle} placeholder="e.g., Full Stack Cloud Engineering" />
                            {form.errors.title && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.title}</p>}
                        </div>
                        <div>
                            <label style={labelStyle}>URL Slug (Auto if empty)</label>
                            <input type="text" value={form.data.slug} onChange={e => form.setData('slug', e.target.value)} style={inputStyle} placeholder="full-stack-cloud-engineering" />
                            {form.errors.slug && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.slug}</p>}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Category *</label>
                            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                <select
                                    required
                                    value={form.data.course_category_id || form.data.category}
                                    onChange={e => handleCategorySelect(e.target.value)}
                                    style={{ ...inputStyle, flex: 1 }}
                                >
                                    {categoryOptions.length === 0 && (
                                        <option value={form.data.category || ''}>{form.data.category || 'Select category...'}</option>
                                    )}
                                    {categoryOptions.map(cat => (
                                        <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
                                    ))}
                                    {form.data.category && !categoryOptions.some(c => String(c.id) === String(form.data.course_category_id) || c.name.toLowerCase() === form.data.category.toLowerCase()) && (
                                        <option value={form.data.category}>{form.data.category}</option>
                                    )}
                                </select>
                                <button
                                    type="button"
                                    aria-label="Add Course Category"
                                    title="Add New Category"
                                    onClick={() => setQuickModal({ type: 'category', value: '', description: '', saving: false, error: '' })}
                                    style={{
                                        width: '38px', height: '38px', borderRadius: '8px', flexShrink: 0,
                                        border: '1px solid var(--accent-soft-border)', background: 'var(--accent-gold-subtle)',
                                        color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                    }}
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                            {(form.errors.category || form.errors.course_category_id) && (
                                <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.category || form.errors.course_category_id}</p>
                            )}
                        </div>

                        <div>
                            <label style={labelStyle}>Difficulty Level *</label>
                            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                <select
                                    required
                                    value={form.data.level}
                                    onChange={e => form.setData('level', e.target.value)}
                                    style={{ ...inputStyle, flex: 1 }}
                                >
                                    {levelOptions.map(lvl => (
                                        <option key={lvl} value={lvl}>{lvl}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    aria-label="Add Difficulty Level"
                                    title="Add New Difficulty Level"
                                    onClick={() => setQuickModal({ type: 'level', value: '', description: '', saving: false, error: '' })}
                                    style={{
                                        width: '38px', height: '38px', borderRadius: '8px', flexShrink: 0,
                                        border: '1px solid var(--accent-soft-border)', background: 'var(--accent-gold-subtle)',
                                        color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                    }}
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                            {form.errors.level && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.level}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Duration *</label>
                            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                <select
                                    required
                                    value={form.data.duration}
                                    onChange={e => form.setData('duration', e.target.value)}
                                    style={{ ...inputStyle, flex: 1 }}
                                >
                                    {durationOptions.map(dur => (
                                        <option key={dur} value={dur}>{dur}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    aria-label="Add Duration Option"
                                    title="Add New Duration"
                                    onClick={() => setQuickModal({ type: 'duration', value: '', description: '', saving: false, error: '' })}
                                    style={{
                                        width: '38px', height: '38px', borderRadius: '8px', flexShrink: 0,
                                        border: '1px solid var(--accent-soft-border)', background: 'var(--accent-gold-subtle)',
                                        color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                    }}
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                            {form.errors.duration && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.duration}</p>}
                        </div>
                    </div>

                    <div>
                        <label style={labelStyle}>Course Overview &amp; Outcomes *</label>
                        <textarea rows={4} required value={form.data.description} onChange={e => form.setData('description', e.target.value)} style={inputStyle} placeholder="Describe skills mastered, real-world capstones, and technical stack..." />
                        {form.errors.description && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.description}</p>}
                    </div>

                    {/* Interactive Modules Builder */}
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                        <label style={labelStyle}>Curriculum Syllabus Modules ({(form.data.modules || []).length})</label>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.8rem' }}>
                            <input
                                type="text"
                                value={newModule}
                                onChange={e => setNewModule(e.target.value)}
                                onKeyDown={e => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addModuleRow();
                                    }
                                }}
                                placeholder="Add module title (e.g., REST APIs, Auth Guards & OWASP Security)"
                                style={inputStyle}
                            />
                            <button
                                type="button"
                                onClick={addModuleRow}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem', whiteSpace: 'nowrap',
                                    padding: '0.62rem 1rem', borderRadius: '8px', border: '1px solid var(--accent-soft-border)',
                                    background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                }}
                            >
                                <Plus size={15} /> Add Module
                            </button>
                        </div>

                        {(form.data.modules || []).length === 0 ? (
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>
                                No curriculum modules added yet. Add modules above to display a structured syllabus.
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                {(form.data.modules || []).map((mod, idx) => (
                                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                        <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '0.76rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                                            {String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <input
                                            type="text"
                                            value={mod}
                                            onChange={e => updateModuleRow(idx, e.target.value)}
                                            style={{ ...inputStyle, padding: '0.45rem 0.7rem', fontSize: '0.84rem' }}
                                        />
                                        <button type="button" onClick={() => moveModuleRow(idx, -1)} disabled={idx === 0} style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', cursor: idx === 0 ? 'not-allowed' : 'pointer' }}>
                                            <ArrowUp size={13} />
                                        </button>
                                        <button type="button" onClick={() => moveModuleRow(idx, 1)} disabled={idx === (form.data.modules || []).length - 1} style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', cursor: idx === (form.data.modules || []).length - 1 ? 'not-allowed' : 'pointer' }}>
                                            <ArrowDown size={13} />
                                        </button>
                                        <button type="button" onClick={() => removeModuleRow(idx)} style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.28)', background: 'rgba(239,68,68,0.08)', color: '#ef4444', cursor: 'pointer' }}>
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar: Instructor, Publish Status, Thumbnail, Certificate */}
                <div style={{ display: 'grid', gap: '1.15rem' }}>
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1.35rem', display: 'grid', gap: '0.95rem' }}>
                        <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800 }}>Instructor &amp; Publishing</h3>

                        <div>
                            <label style={labelStyle}>Assign Instructor</label>
                            <select
                                value={form.data.instructor_id}
                                onChange={e => handleInstructorChange(e.target.value)}
                                style={inputStyle}
                            >
                                <option value="">— Custom / Unassigned —</option>
                                {instructors.map(inst => (
                                    <option key={inst.id} value={String(inst.id)}>
                                        {inst.name} ({inst.title})
                                    </option>
                                ))}
                            </select>
                            {form.errors.instructor_id && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.instructor_id}</p>}
                        </div>

                        <div>
                            <label style={labelStyle}>Display Instructor Label *</label>
                            <input
                                type="text"
                                required={!form.data.instructor_id}
                                value={form.data.instructor_name}
                                onChange={e => form.setData('instructor_name', e.target.value)}
                                style={inputStyle}
                            />
                            {form.errors.instructor_name && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.instructor_name}</p>}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                            <div>
                                <label style={labelStyle}>Total Lessons *</label>
                                <input type="number" min={1} max={500} required value={form.data.total_lessons} onChange={e => form.setData('total_lessons', parseInt(e.target.value || '1', 10))} style={inputStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Visibility *</label>
                                <select value={form.data.status} onChange={e => form.setData('status', e.target.value)} style={inputStyle}>
                                    <option value="published">Published</option>
                                    <option value="draft">Draft</option>
                                </select>
                            </div>
                        </div>

                        {/* Course Tuition / Gateway Pricing */}
                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.9rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                                <label style={{ ...labelStyle, margin: 0 }}>Tuition Pricing (Checkout)</label>
                                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer', color: 'var(--text-primary)' }}>
                                    <input
                                        type="checkbox"
                                        checked={Boolean(form.data.is_free)}
                                        onChange={e => form.setData('is_free', e.target.checked)}
                                    />
                                    Free Course
                                </label>
                            </div>
                            {!form.data.is_free && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    <div>
                                        <label style={labelStyle}>Regular Fee</label>
                                        <input
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            value={form.data.price}
                                            onChange={e => form.setData('price', e.target.value)}
                                            style={inputStyle}
                                            placeholder="29999"
                                        />
                                        {form.errors.price && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.2rem 0 0' }}>{form.errors.price}</p>}
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Discount Fee (Optional)</label>
                                        <input
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            value={form.data.discount_price}
                                            onChange={e => form.setData('discount_price', e.target.value)}
                                            style={inputStyle}
                                            placeholder="24999"
                                        />
                                        {form.errors.discount_price && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.2rem 0 0' }}>{form.errors.discount_price}</p>}
                                    </div>
                                </div>
                            )}

                            {/* Course-Specific Installment Plan Configuration */}
                            {!form.data.is_free && (() => {
                                const regularNum = Number(form.data.price || 0);
                                const discNum = form.data.discount_price !== '' && form.data.discount_price !== null ? Number(form.data.discount_price) : null;
                                const effectiveFee = (discNum !== null && discNum > 0 && discNum < regularNum) ? discNum : regularNum;
                                const durDays = parseDurationDaysJS(form.data.duration);
                                const count = Math.max(2, Math.min(12, Number(form.data.installment_count || 2)));
                                const intervalDays = form.data.installment_frequency === 'weekly'
                                    ? 7
                                    : form.data.installment_frequency === 'biweekly'
                                        ? 14
                                        : form.data.installment_frequency === 'monthly'
                                            ? 30
                                            : form.data.installment_frequency === 'auto_duration'
                                                ? Math.max(7, Math.floor(durDays / count))
                                                : Math.max(1, Math.min(365, Number(form.data.installment_interval_days || 30)));
                                const autoRows = buildEqualSplitRowsJS(effectiveFee, count, intervalDays);
                                const activeRows = useCustomSplits && Array.isArray(form.data.installment_plan_json) && form.data.installment_plan_json.length === count
                                    ? form.data.installment_plan_json
                                    : autoRows;
                                const customSum = activeRows.reduce((s, r) => s + Number(r.amount || 0), 0);
                                const sumDiff = Number((effectiveFee - customSum).toFixed(2));

                                const syncCustomSplitRows = (nextCount, nextIntervalDays) => {
                                    const fresh = buildEqualSplitRowsJS(effectiveFee, nextCount, nextIntervalDays);
                                    form.setData('installment_plan_json', fresh);
                                };

                                return (
                                    <div style={{ marginTop: '0.95rem', padding: '0.9rem', borderRadius: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer', color: 'var(--text-primary)' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(form.data.allow_installments)}
                                                    onChange={e => {
                                                        const enabled = e.target.checked;
                                                        if (enabled) {
                                                            const rec = recommendForDurationJS(form.data.duration, installmentPolicy.default_interval);
                                                            form.setData(prev => ({
                                                                ...prev,
                                                                allow_installments: true,
                                                                installment_count: prev.installment_count || rec.count,
                                                                installment_frequency: prev.installment_frequency || rec.frequency,
                                                                installment_interval_days: prev.installment_interval_days || rec.interval_days,
                                                            }));
                                                        } else {
                                                            form.setData('allow_installments', false);
                                                        }
                                                    }}
                                                />
                                                Allow Installment Payments
                                            </label>
                                            {installmentPolicy.global_enabled === false && (
                                                <Link href="/admin/settings" style={{ fontSize: '0.7rem', color: '#d97706', fontWeight: 700, textDecoration: 'underline' }}>
                                                    Global setting disabled in Settings
                                                </Link>
                                            )}
                                        </div>

                                        {form.data.allow_installments && (
                                            <div style={{ marginTop: '0.85rem', display: 'grid', gap: '0.75rem' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                        Duration detected: <strong>{form.data.duration} (~{durDays} days)</strong>
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const rec = recommendForDurationJS(form.data.duration, 'auto_duration');
                                                            form.setData(prev => ({
                                                                ...prev,
                                                                installment_count: rec.count,
                                                                installment_frequency: rec.frequency,
                                                                installment_interval_days: rec.interval_days,
                                                                installment_plan_json: useCustomSplits
                                                                    ? buildEqualSplitRowsJS(effectiveFee, rec.count, rec.interval_days)
                                                                    : [],
                                                            }));
                                                        }}
                                                        style={{
                                                            padding: '0.24rem 0.58rem', borderRadius: '6px',
                                                            border: '1px solid var(--accent-soft-border)', background: 'var(--accent-gold-subtle)',
                                                            color: 'var(--accent-gold)', fontSize: '0.71rem', fontWeight: 700, cursor: 'pointer',
                                                        }}
                                                    >
                                                        Auto-Match to Duration
                                                    </button>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '0.6rem' }}>
                                                    <div>
                                                        <label style={labelStyle}>No. of Installments</label>
                                                        <select
                                                            value={count}
                                                            onChange={e => {
                                                                const nc = Number(e.target.value);
                                                                const ni = form.data.installment_frequency === 'auto_duration'
                                                                    ? Math.max(7, Math.floor(durDays / nc))
                                                                    : intervalDays;
                                                                form.setData(prev => ({
                                                                    ...prev,
                                                                    installment_count: nc,
                                                                    installment_interval_days: ni,
                                                                    installment_plan_json: useCustomSplits
                                                                        ? buildEqualSplitRowsJS(effectiveFee, nc, ni)
                                                                        : [],
                                                                }));
                                                            }}
                                                            style={{ ...inputStyle, padding: '0.45rem 0.65rem', fontSize: '0.82rem' }}
                                                        >
                                                            {[2, 3, 4, 5, 6, 8, 9, 10, 12].map(n => (
                                                                <option key={n} value={n}>{n} Installments</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label style={labelStyle}>Spacing / Frequency</label>
                                                        <select
                                                            value={form.data.installment_frequency || 'monthly'}
                                                            onChange={e => {
                                                                const nf = e.target.value;
                                                                const ni = nf === 'weekly' ? 7 : nf === 'biweekly' ? 14 : nf === 'monthly' ? 30 : nf === 'auto_duration' ? Math.max(7, Math.floor(durDays / count)) : intervalDays;
                                                                form.setData(prev => ({
                                                                    ...prev,
                                                                    installment_frequency: nf,
                                                                    installment_interval_days: ni,
                                                                    installment_plan_json: useCustomSplits
                                                                        ? buildEqualSplitRowsJS(effectiveFee, count, ni)
                                                                        : [],
                                                                }));
                                                            }}
                                                            style={{ ...inputStyle, padding: '0.45rem 0.65rem', fontSize: '0.82rem' }}
                                                        >
                                                            <option value="auto_duration">Auto by Duration (Every {Math.max(7, Math.floor(durDays / count))}d)</option>
                                                            <option value="monthly">Monthly (Every 30 Days)</option>
                                                            <option value="biweekly">Bi-Weekly (Every 14 Days)</option>
                                                            <option value="weekly">Weekly (Every 7 Days)</option>
                                                            <option value="custom_days">Custom Day Interval</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                {form.data.installment_frequency === 'custom_days' && (
                                                    <div>
                                                        <label style={labelStyle}>Days Between Installments (1–365)</label>
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            max={365}
                                                            value={form.data.installment_interval_days || 30}
                                                            onChange={e => {
                                                                const ni = Math.max(1, Math.min(365, parseInt(e.target.value || '1', 10)));
                                                                form.setData(prev => ({
                                                                    ...prev,
                                                                    installment_interval_days: ni,
                                                                    installment_plan_json: useCustomSplits
                                                                        ? buildEqualSplitRowsJS(effectiveFee, count, ni)
                                                                        : [],
                                                                }));
                                                            }}
                                                            style={{ ...inputStyle, padding: '0.45rem 0.65rem', fontSize: '0.82rem' }}
                                                        />
                                                    </div>
                                                )}

                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem', paddingTop: '0.35rem', borderTop: '1px solid var(--border-color)' }}>
                                                    <span style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                                        {useCustomSplits ? 'Custom Split Amounts' : `Equal Split (${count} × ~${Math.round(effectiveFee / count).toLocaleString()})`}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const nextCustom = !useCustomSplits;
                                                            setUseCustomSplits(nextCustom);
                                                            if (nextCustom) {
                                                                syncCustomSplitRows(count, intervalDays);
                                                            } else {
                                                                form.setData('installment_plan_json', []);
                                                            }
                                                        }}
                                                        style={{
                                                            padding: '0.22rem 0.55rem', borderRadius: '6px',
                                                            border: '1px solid var(--border-color)', background: 'var(--bg-card)',
                                                            color: 'var(--text-primary)', fontSize: '0.71rem', fontWeight: 700, cursor: 'pointer',
                                                        }}
                                                    >
                                                        {useCustomSplits ? 'Switch to Equal Auto-Split' : 'Customize Split Amounts & Dates'}
                                                    </button>
                                                </div>

                                                {useCustomSplits ? (
                                                    <div style={{ display: 'grid', gap: '0.45rem' }}>
                                                        {activeRows.map((row, rIdx) => (
                                                            <div key={rIdx} style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr 66px', gap: '0.35rem', alignItems: 'center' }}>
                                                                <input
                                                                    type="text"
                                                                    value={row.label || ''}
                                                                    onChange={e => {
                                                                        const next = activeRows.map((item, j) => j === rIdx ? { ...item, label: e.target.value } : item);
                                                                        form.setData('installment_plan_json', next);
                                                                    }}
                                                                    placeholder={`Installment ${rIdx + 1}`}
                                                                    style={{ ...inputStyle, padding: '0.36rem 0.5rem', fontSize: '0.76rem' }}
                                                                />
                                                                <input
                                                                    type="number"
                                                                    min={1}
                                                                    step="0.01"
                                                                    value={row.amount}
                                                                    onChange={e => {
                                                                        const next = activeRows.map((item, j) => j === rIdx ? { ...item, amount: Number(e.target.value || 0) } : item);
                                                                        form.setData('installment_plan_json', next);
                                                                    }}
                                                                    style={{ ...inputStyle, padding: '0.36rem 0.5rem', fontSize: '0.76rem' }}
                                                                />
                                                                <input
                                                                    type="number"
                                                                    min={0}
                                                                    max={730}
                                                                    title="Due Day Offset"
                                                                    value={row.due_days ?? rIdx * intervalDays}
                                                                    onChange={e => {
                                                                        const next = activeRows.map((item, j) => j === rIdx ? { ...item, due_days: parseInt(e.target.value || '0', 10) } : item);
                                                                        form.setData('installment_plan_json', next);
                                                                    }}
                                                                    style={{ ...inputStyle, padding: '0.36rem 0.45rem', fontSize: '0.74rem' }}
                                                                />
                                                            </div>
                                                        ))}
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', fontWeight: 700, color: Math.abs(sumDiff) <= 0.05 ? '#059669' : '#dc2626' }}>
                                                            <span>
                                                                Sum: {customSum.toLocaleString()} / {effectiveFee.toLocaleString()}
                                                                {Math.abs(sumDiff) > 0.05 && ` (Diff: ${sumDiff > 0 ? '+' : ''}${sumDiff})`}
                                                            </span>
                                                            {Math.abs(sumDiff) > 0.05 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const next = [...activeRows];
                                                                        const lastIdx = next.length - 1;
                                                                        next[lastIdx] = {
                                                                            ...next[lastIdx],
                                                                            amount: Math.max(1, Number((Number(next[lastIdx].amount || 0) + sumDiff).toFixed(2))),
                                                                        };
                                                                        form.setData('installment_plan_json', next);
                                                                    }}
                                                                    style={{ background: 'none', border: 'none', color: 'var(--accent-gold)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', fontSize: '0.71rem' }}
                                                                >
                                                                    Balance Last Installment
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                                                        {autoRows.map((row, idx) => (
                                                            <span key={idx} style={{ fontSize: '0.7rem', padding: '0.22rem 0.5rem', borderRadius: '6px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                                                #{idx + 1} Day {row.due_days}: <strong style={{ color: 'var(--text-primary)' }}>{Number(row.amount).toLocaleString()}</strong>
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                                {form.errors.installment_plan_json && (
                                                    <p style={{ color: '#ef4444', fontSize: '0.74rem', margin: 0 }}>{form.errors.installment_plan_json}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}
                        </div>

                        <div>
                            <label style={labelStyle}>Default Certificate Template</label>
                            <select value={form.data.certificate_template_id} onChange={e => form.setData('certificate_template_id', e.target.value)} style={inputStyle}>
                                <option value="">Auto-Match Course Type / Default</option>
                                {certificateTemplates.map(tpl => (
                                    <option key={tpl.id} value={String(tpl.id)}>
                                        {tpl.name} ({tpl.course_type})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={labelStyle}>Cover Thumbnail URL</label>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                                <input type="text" value={form.data.thumbnail} onChange={e => form.setData('thumbnail', e.target.value)} style={inputStyle} placeholder="https://... or /storage/..." />
                                <button
                                    type="button"
                                    onClick={() => setMediaOpen(true)}
                                    style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '0.3rem', whiteSpace: 'nowrap',
                                        padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)',
                                        background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer',
                                    }}
                                >
                                    <Image size={14} /> Media
                                </button>
                            </div>
                            {form.data.thumbnail && (
                                <img src={form.data.thumbnail} alt="Preview" style={{ width: '100%', height: '125px', objectFit: 'cover', borderRadius: '8px', marginTop: '0.6rem', border: '1px solid var(--border-color)' }} />
                            )}
                            {form.errors.thumbnail && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '0.25rem 0 0' }}>{form.errors.thumbnail}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            style={{
                                width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem',
                                padding: '0.78rem 1.2rem', borderRadius: '8px', border: 'none',
                                background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
                            }}
                        >
                            <Save size={15} /> {isEdit ? 'Save Course Changes' : 'Create Course'}
                        </button>
                    </div>
                </div>
            </form>

            <MediaPickerModal
                isOpen={mediaOpen}
                onClose={() => setMediaOpen(false)}
                currentUrl={form.data.thumbnail}
                onSelectImage={(url) => form.setData('thumbnail', url)}
            />

            {quickModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    style={{
                        position: 'fixed', inset: 0, zIndex: 9999,
                        background: 'rgba(15, 23, 42, 0.72)', backdropFilter: 'blur(4px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
                    }}
                    onClick={() => !quickModal.saving && setQuickModal(null)}
                >
                    <form
                        onSubmit={handleQuickCreateSubmit}
                        onClick={e => e.stopPropagation()}
                        style={{
                            width: '100%', maxWidth: '430px', background: 'var(--bg-card)',
                            border: '1px solid var(--border-color)', borderRadius: '14px',
                            padding: '1.4rem', boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
                            display: 'grid', gap: '0.95rem',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800 }}>
                                {quickModal.type === 'category'
                                    ? 'Create Course Category'
                                    : quickModal.type === 'level'
                                        ? 'Add Difficulty Level'
                                        : 'Add Course Duration'}
                            </h3>
                            <button
                                type="button"
                                disabled={quickModal.saving}
                                onClick={() => setQuickModal(null)}
                                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div>
                            <label style={labelStyle}>
                                {quickModal.type === 'category'
                                    ? 'Category Name *'
                                    : quickModal.type === 'level'
                                        ? 'Difficulty Level Name *'
                                        : 'Duration Label *'}
                            </label>
                            <input
                                type="text"
                                autoFocus
                                required
                                value={quickModal.value}
                                onChange={e => setQuickModal(prev => ({ ...prev, value: e.target.value, error: '' }))}
                                placeholder={
                                    quickModal.type === 'category'
                                        ? 'e.g., Cloud & DevOps'
                                        : quickModal.type === 'level'
                                            ? 'e.g., Executive Bootcamp'
                                            : 'e.g., 10 Weeks'
                                }
                                style={inputStyle}
                            />
                        </div>

                        {quickModal.type === 'category' && (
                            <div>
                                <label style={labelStyle}>Short Description (Optional)</label>
                                <textarea
                                    rows={2}
                                    value={quickModal.description}
                                    onChange={e => setQuickModal(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Briefly describe courses under this category..."
                                    style={inputStyle}
                                />
                            </div>
                        )}

                        {quickModal.error && (
                            <p style={{ margin: 0, color: '#ef4444', fontSize: '0.8rem', fontWeight: 600 }}>{quickModal.error}</p>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem' }}>
                            <button
                                type="button"
                                disabled={quickModal.saving}
                                onClick={() => setQuickModal(null)}
                                style={{
                                    padding: '0.58rem 1rem', borderRadius: '8px',
                                    border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
                                    color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={quickModal.saving}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                                    padding: '0.58rem 1.1rem', borderRadius: '8px', border: 'none',
                                    background: 'var(--btn-primary-bg, var(--accent-gold))', color: 'var(--btn-primary-text, #ffffff)',
                                    fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                                }}
                            >
                                <Plus size={14} /> {quickModal.saving ? 'Saving...' : 'Create & Select'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
