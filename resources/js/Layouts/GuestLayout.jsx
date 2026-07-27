import React from 'react';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="auth-wrapper">
            <div>
                <Link href="/">
                    <div className="auth-logo-icon">L</div>
                </Link>
            </div>

            <div className="auth-card card">
                {children}
            </div>
        </div>
    );
}
