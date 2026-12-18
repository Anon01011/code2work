import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { getSiteName } from './lib/branding';

let activeSiteName = 'Application';

function syncSiteNameFromPage(page) {
    const candidate = getSiteName(page?.props?.settings, '');
    if (candidate) {
        activeSiteName = candidate;
    }
}

router.on('navigate', (event) => {
    syncSiteNameFromPage(event?.detail?.page);
});

createInertiaApp({
    title: (title) => {
        const clean = String(title || '').trim();
        if (!clean) return activeSiteName;
        if (clean.toLowerCase().includes(activeSiteName.toLowerCase())) {
            return clean;
        }
        return `${clean} | ${activeSiteName}`;
    },
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        syncSiteNameFromPage(props?.initialPage);
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});
