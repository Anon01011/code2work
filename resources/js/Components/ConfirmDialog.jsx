import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, Trash2, X } from 'lucide-react';

const TONE_META = {
    danger: {
        icon: Trash2,
        badgeBg: 'rgba(220, 38, 38, 0.12)',
        badgeColor: '#dc2626',
        badgeBorder: 'rgba(220, 38, 38, 0.28)',
        btnBg: '#dc2626',
        btnText: '#ffffff',
    },
    warning: {
        icon: AlertTriangle,
        badgeBg: 'rgba(234, 88, 12, 0.12)',
        badgeColor: '#ea580c',
        badgeBorder: 'rgba(234, 88, 12, 0.28)',
        btnBg: '#ea580c',
        btnText: '#ffffff',
    },
    success: {
        icon: CheckCircle2,
        badgeBg: 'rgba(5, 150, 105, 0.12)',
        badgeColor: '#059669',
        badgeBorder: 'rgba(5, 150, 105, 0.28)',
        btnBg: '#059669',
        btnText: '#ffffff',
    },
    security: {
        icon: ShieldAlert,
        badgeBg: 'rgba(220, 38, 38, 0.12)',
        badgeColor: '#dc2626',
        badgeBorder: 'rgba(220, 38, 38, 0.28)',
        btnBg: '#dc2626',
        btnText: '#ffffff',
    },
    primary: {
        icon: Info,
        badgeBg: 'var(--accent-gold-subtle, rgba(255, 0, 0, 0.1))',
        badgeColor: 'var(--accent-gold, #ff0000)',
        badgeBorder: 'var(--accent-soft-border, rgba(255, 0, 0, 0.25))',
        btnBg: 'var(--btn-primary-bg, var(--accent-gold, #ff0000))',
        btnText: 'var(--btn-primary-text, #ffffff)',
    },
};

export function ConfirmDialog({
    open = false,
    title = 'Confirm Action',
    message = '',
    details = null,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    tone = 'primary',
    noticeOnly = false,
    withInput = false,
    inputLabel = '',
    inputPlaceholder = '',
    inputValue = '',
    onInputChange = null,
    inputRequired = false,
    processing = false,
    onConfirm = () => {},
    onCancel = () => {},
}) {
    const [validationError, setValidationError] = useState('');
    const confirmBtnRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (!open) {
            setValidationError('');
            return undefined;
        }
        const timer = setTimeout(() => {
            if (withInput && inputRef.current) {
                inputRef.current.focus();
                inputRef.current.select();
            } else if (confirmBtnRef.current) {
                confirmBtnRef.current.focus();
            }
        }, 20);

        const onKeyDown = (e) => {
            if (e.key === 'Escape' && !processing) {
                e.preventDefault();
                onCancel();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, withInput, processing, onCancel]);

    if (!open) return null;

    const meta = TONE_META[tone] || TONE_META.primary;
    const Icon = meta.icon;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (withInput && inputRequired && !String(inputValue || '').trim()) {
            setValidationError('Please enter a value before continuing.');
            return;
        }
        setValidationError('');
        onConfirm(withInput ? String(inputValue || '') : true);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="c2w-confirm-dialog-title"
            onClick={() => {
                if (!processing) onCancel();
            }}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 10050,
                background: 'rgba(15, 23, 42, 0.62)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
            }}
        >
            <form
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '460px',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-primary, #0f172a)',
                    borderRadius: '16px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)',
                    padding: '1.45rem',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.85rem', marginBottom: '0.95rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '11px',
                            background: meta.badgeBg,
                            color: meta.badgeColor,
                            border: `1px solid ${meta.badgeBorder}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}>
                            <Icon size={19} />
                        </div>
                        <h3
                            id="c2w-confirm-dialog-title"
                            style={{ margin: 0, fontSize: '1.04rem', fontWeight: 800, color: 'var(--text-primary, #0f172a)', lineHeight: 1.3 }}
                        >
                            {title}
                        </h3>
                    </div>
                    {!processing && (
                        <button
                            type="button"
                            onClick={onCancel}
                            aria-label="Close confirmation dialog"
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--text-secondary, #64748b)',
                                cursor: 'pointer',
                                padding: '0.2rem',
                                display: 'inline-flex',
                            }}
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                {message && (
                    <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-secondary, #475569)' }}>
                        {message}
                    </p>
                )}

                {details && (
                    <div style={{
                        marginBottom: '1rem',
                        padding: '0.75rem 0.9rem',
                        borderRadius: '10px',
                        background: 'var(--bg-secondary, #f8fafc)',
                        border: '1px solid var(--border-color, #e2e8f0)',
                        fontSize: '0.82rem',
                        color: 'var(--text-primary, #0f172a)',
                        lineHeight: 1.5,
                    }}>
                        {details}
                    </div>
                )}

                {withInput && (
                    <div style={{ marginBottom: '1rem' }}>
                        {inputLabel && (
                            <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary, #64748b)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                                {inputLabel}
                            </label>
                        )}
                        <input
                            ref={inputRef}
                            type="text"
                            className="form-control"
                            value={inputValue}
                            placeholder={inputPlaceholder}
                            onChange={(e) => {
                                setValidationError('');
                                if (onInputChange) onInputChange(e.target.value);
                            }}
                            style={{ width: '100%', boxSizing: 'border-box' }}
                        />
                        {validationError && (
                            <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', fontWeight: 600, color: '#dc2626' }}>
                                {validationError}
                            </p>
                        )}
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', paddingTop: '0.25rem' }}>
                    {!noticeOnly && (
                        <button
                            type="button"
                            disabled={processing}
                            onClick={onCancel}
                            style={{
                                padding: '0.52rem 0.98rem',
                                borderRadius: '9px',
                                border: '1px solid var(--border-color, #cbd5e1)',
                                background: 'var(--bg-secondary, #f8fafc)',
                                color: 'var(--text-primary, #0f172a)',
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                cursor: processing ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {cancelLabel}
                        </button>
                    )}
                    <button
                        ref={confirmBtnRef}
                        type="submit"
                        disabled={processing}
                        style={{
                            padding: '0.52rem 1.05rem',
                            borderRadius: '9px',
                            border: 'none',
                            background: meta.btnBg,
                            color: meta.btnText,
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: processing ? 'wait' : 'pointer',
                            opacity: processing ? 0.7 : 1,
                        }}
                    >
                        {processing ? 'Processing...' : confirmLabel}
                    </button>
                </div>
            </form>
        </div>
    );
}

/**
 * Ergonomic hook returning `{ askConfirm, askPrompt, showNotice, ConfirmModal }`.
 * Replaces native `window.confirm()`, `window.alert()`, and `window.prompt()` with themed modals.
 */
export function useConfirmDialog() {
    const [dialogState, setDialogState] = useState(null);
    const resolverRef = useRef(null);
    const onConfirmRef = useRef(null);

    const closeWith = useCallback((result) => {
        const resolve = resolverRef.current;
        resolverRef.current = null;
        onConfirmRef.current = null;
        setDialogState(null);
        if (typeof resolve === 'function') {
            resolve(result);
        }
    }, []);

    const askConfirm = useCallback((options = {}) => {
        onConfirmRef.current = typeof options.onConfirm === 'function' ? options.onConfirm : null;
        setDialogState({
            title: options.title || 'Confirm Action',
            message: options.message || '',
            details: options.details || null,
            confirmLabel: options.confirmLabel || 'Confirm',
            cancelLabel: options.cancelLabel || 'Cancel',
            tone: options.tone || 'primary',
            noticeOnly: false,
            withInput: false,
            inputValue: '',
        });

        return new Promise((resolve) => {
            resolverRef.current = resolve;
        });
    }, []);

    const askPrompt = useCallback((options = {}) => {
        onConfirmRef.current = typeof options.onConfirm === 'function' ? options.onConfirm : null;
        setDialogState({
            title: options.title || 'Enter Value',
            message: options.message || '',
            details: options.details || null,
            confirmLabel: options.confirmLabel || 'Save',
            cancelLabel: options.cancelLabel || 'Cancel',
            tone: options.tone || 'primary',
            noticeOnly: false,
            withInput: true,
            inputLabel: options.inputLabel || '',
            inputPlaceholder: options.inputPlaceholder || '',
            inputValue: options.defaultValue ?? '',
            inputRequired: options.required ?? true,
        });

        return new Promise((resolve) => {
            resolverRef.current = resolve;
        });
    }, []);

    const showNotice = useCallback((options = {}) => {
        onConfirmRef.current = null;
        setDialogState({
            title: options.title || 'Notice',
            message: options.message || '',
            details: options.details || null,
            confirmLabel: options.confirmLabel || 'OK',
            tone: options.tone || 'primary',
            noticeOnly: true,
            withInput: false,
            inputValue: '',
        });

        return new Promise((resolve) => {
            resolverRef.current = resolve;
        });
    }, []);

    const handleConfirm = useCallback((val) => {
        const cb = onConfirmRef.current;
        const valueToReturn = dialogState?.withInput ? val : true;
        closeWith(valueToReturn);
        if (typeof cb === 'function') {
            cb(valueToReturn);
        }
    }, [closeWith, dialogState]);

    const handleCancel = useCallback(() => {
        closeWith(dialogState?.withInput ? null : false);
    }, [closeWith, dialogState]);

    const confirmModal = (
        <ConfirmDialog
            open={Boolean(dialogState)}
            title={dialogState?.title}
            message={dialogState?.message}
            details={dialogState?.details}
            confirmLabel={dialogState?.confirmLabel}
            cancelLabel={dialogState?.cancelLabel}
            tone={dialogState?.tone}
            noticeOnly={Boolean(dialogState?.noticeOnly)}
            withInput={Boolean(dialogState?.withInput)}
            inputLabel={dialogState?.inputLabel}
            inputPlaceholder={dialogState?.inputPlaceholder}
            inputValue={dialogState?.inputValue ?? ''}
            inputRequired={Boolean(dialogState?.inputRequired)}
            onInputChange={(nextVal) => setDialogState(prev => prev ? { ...prev, inputValue: nextVal } : prev)}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
        />
    );

    return { askConfirm, askPrompt, showNotice, confirmModal };
}

export default ConfirmDialog;
