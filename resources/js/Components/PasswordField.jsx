import React, { useState } from 'react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordField({
    id,
    name,
    label,
    value,
    onChange,
    error,
    autoComplete = 'current-password',
    placeholder = '',
    required = false,
    isFocused = false,
    style = {},
    children,
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="form-group" style={style}>
            {label && <InputLabel htmlFor={id} value={label} />}
            <div style={{ position: 'relative', marginTop: label ? '0.25rem' : 0 }}>
                <TextInput
                    id={id}
                    type={visible ? 'text' : 'password'}
                    name={name}
                    value={value}
                    className="block w-full"
                    autoComplete={autoComplete}
                    isFocused={isFocused}
                    hasError={Boolean(error)}
                    placeholder={placeholder}
                    onChange={onChange}
                    required={required}
                    style={{ paddingRight: '2.75rem' }}
                />
                <button
                    type="button"
                    onClick={() => setVisible((prev) => !prev)}
                    aria-label={visible ? `Hide ${label || 'password'}` : `Show ${label || 'password'}`}
                    aria-pressed={visible}
                    title={visible ? 'Hide password' : 'Show password'}
                    style={{
                        position: 'absolute',
                        right: '0.6rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'transparent',
                        border: 'none',
                        padding: '0.3rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        color: 'var(--text-secondary, #64748b)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1,
                    }}
                >
                    {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
            </div>
            <InputError message={error} className="mt-2" />
            {children}
        </div>
    );
}
