import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export default forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, hasError = false, style = {}, ...props },
    ref,
) {
    const localRef = useRef(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            aria-invalid={hasError ? 'true' : undefined}
            className={'form-control ' + className}
            style={{
                ...(hasError
                    ? {
                        borderColor: '#dc2626',
                        boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.12)',
                    }
                    : {}),
                ...style,
            }}
            ref={localRef}
        />
    );
});
