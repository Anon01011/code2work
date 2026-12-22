import React, { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';

/**
 * Guards an Admin page or editor against accidental data loss when navigating away
 * while form/editor state has unsaved changes.
 */
export function useUnsavedChangesGuard({
    isDirty = false,
    title = 'Unsaved Changes',
    message = 'You have unsaved edits on this page. Leaving now will discard your changes.',
} = {}) {
    const [pendingAction, setPendingAction] = useState(null);
    const bypassRef = useRef(false);

    useEffect(() => {
        if (!isDirty) return undefined;

        const handleBeforeUnload = (e) => {
            if (bypassRef.current) return undefined;
            e.preventDefault();
            e.returnValue = message;
            return message;
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty, message]);

    useEffect(() => {
        if (!isDirty) return undefined;

        const removeListener = router.on('before', (event) => {
            if (bypassRef.current) return true;
            const method = (event?.detail?.visit?.method || 'get').toLowerCase();
            if (method !== 'get') {
                return true;
            }
            const targetUrl = event?.detail?.visit?.url?.toString() || '';
            if (!targetUrl) return true;

            event.preventDefault();
            setPendingAction(() => () => {
                bypassRef.current = true;
                router.visit(targetUrl);
            });
            return false;
        });

        return () => {
            if (typeof removeListener === 'function') {
                removeListener();
            }
        };
    }, [isDirty]);

    const requestNavigation = (hrefOrCallback) => {
        const execute = () => {
            bypassRef.current = true;
            if (typeof hrefOrCallback === 'function') {
                hrefOrCallback();
            } else if (typeof hrefOrCallback === 'string') {
                router.visit(hrefOrCallback);
            }
        };

        if (!isDirty) {
            execute();
            return;
        }

        setPendingAction(() => execute);
    };

    const confirmLeave = () => {
        const fn = pendingAction;
        setPendingAction(null);
        if (typeof fn === 'function') {
            fn();
        }
    };

    const cancelLeave = () => {
        setPendingAction(null);
    };

    const UnsavedChangesDialog = () => {
        if (!pendingAction) return null;

        return (
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="unsaved-changes-title"
                style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 9999,
                    background: 'rgba(2, 6, 23, 0.72)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem',
                }}
                onClick={cancelLeave}
            >
                <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        width: '100%',
                        maxWidth: '420px',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-primary, #0f172a)',
                        borderRadius: '14px',
                        border: '1px solid var(--border-color, #e2e8f0)',
                        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
                        padding: '1.5rem',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
                        <div style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '10px',
                            background: 'rgba(245, 158, 11, 0.14)',
                            color: '#f59e0b',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}>
                            <AlertTriangle size={20} />
                        </div>
                        <h3 id="unsaved-changes-title" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>
                            {title}
                        </h3>
                    </div>

                    <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-secondary, #475569)' }}>
                        {message}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={cancelLeave}
                            className="btn btn-secondary"
                            style={{ padding: '0.5rem 0.95rem', fontSize: '0.84rem', fontWeight: 600 }}
                        >
                            Stay &amp; Keep Editing
                        </button>
                        <button
                            type="button"
                            onClick={confirmLeave}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '8px',
                                border: 'none',
                                background: '#ef4444',
                                color: '#ffffff',
                                fontSize: '0.84rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                            }}
                        >
                            Discard &amp; Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return {
        requestNavigation,
        UnsavedChangesDialog,
        hasPendingLeave: Boolean(pendingAction),
    };
}
