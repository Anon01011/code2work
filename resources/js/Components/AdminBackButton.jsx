import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';

/**
 * Standard Admin Back navigation button with automatic unsaved-changes confirmation modal
 * whenever `isDirty` is true (covers Back button click, sidebar GET navigation, and browser tab close).
 */
export default function AdminBackButton({
    href = '/admin',
    label = 'Back',
    isDirty = false,
    onConfirmBack = null,
    style = {},
    confirmMessage,
}) {
    const { requestNavigation, UnsavedChangesDialog } = useUnsavedChangesGuard({
        isDirty,
        message: confirmMessage || 'You have unsaved changes. Are you sure you want to go back and discard them?',
    });

    const handleClick = (e) => {
        e.preventDefault();
        if (onConfirmBack) {
            requestNavigation(onConfirmBack);
        } else {
            requestNavigation(href);
        }
    };

    return (
        <>
            <UnsavedChangesDialog />
            <button
                type="button"
                onClick={handleClick}
                className="admin-back-btn"
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.38rem 0.8rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--accent-gold, #ff0000)',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textDecoration: 'none',
                    marginBottom: '0.5rem',
                    transition: 'all 0.16s ease',
                    ...style,
                }}
            >
                <ArrowLeft size={14} />
                <span>{label}</span>
            </button>
        </>
    );
}
