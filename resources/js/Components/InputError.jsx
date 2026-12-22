import { AlertCircle } from 'lucide-react';

export default function InputError({ message, className = '', style = {}, ...props }) {
    return message ? (
        <p
            role="alert"
            {...props}
            className={className}
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.32rem',
                margin: '0.35rem 0 0',
                fontSize: '0.76rem',
                fontWeight: 600,
                lineHeight: 1.4,
                color: '#dc2626',
                ...style,
            }}
        >
            <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '0.14rem' }} aria-hidden="true" />
            <span>{message}</span>
        </p>
    ) : null;
}
