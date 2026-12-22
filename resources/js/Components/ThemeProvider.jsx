import React, { useEffect } from 'react';
import { usePage } from '@inertiajs/react';

/**
 * Injects live Admin-configured CSS custom properties across Public, Student, Admin, and Auth views.
 * Replaces hardcoded blue hexes with runtime variables controlled in Admin -> Settings -> Appearance.
 */
const contrastTextFor = (hex, fallback = '#ffffff') => {
    if (!hex || typeof hex !== 'string') return fallback;
    const clean = hex.trim().replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    if (full.length !== 6) return fallback;
    const r = parseInt(full.slice(0, 2), 16) / 255;
    const g = parseInt(full.slice(2, 4), 16) / 255;
    const b = parseInt(full.slice(4, 6), 16) / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 0.58 ? '#000000' : '#ffffff';
};

export default function ThemeProvider() {
    const { settings } = usePage().props;
    const siteTheme = settings?.site_theme === 'dark' ? 'dark' : 'light';
    const primary = settings?.primary_color || '#ff0000';
    const accentContrast = contrastTextFor(primary, '#ffffff');
    const buttonBg = settings?.global_button_bg || primary;
    const buttonText = settings?.global_button_text || contrastTextFor(buttonBg, '#ffffff');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', siteTheme);
    }, [siteTheme]);

    const isDark = siteTheme === 'dark';
    const bgPrimary = isDark ? '#0b1120' : (settings?.global_bg_color || '#ffffff');
    const bgSecondary = isDark ? '#0f172a' : '#f4f4f5';
    const bgCard = isDark ? '#162033' : '#ffffff';
    const textPrimary = isDark ? '#f8fafc' : (settings?.global_text_color || '#000000');
    const textSecondary = isDark ? '#94a3b8' : '#333333';
    const headingColor = isDark ? '#f8fafc' : (settings?.global_heading_color || '#000000');
    const borderColor = isDark ? '#293548' : '#e4e4e7';

    const css = `
        :root {
            --accent-gold: ${primary};
            --accent-gold-hover: color-mix(in srgb, ${primary} 82%, #000000);
            --accent-gold-bright: color-mix(in srgb, ${primary} 65%, #ffffff);
            --accent-gold-subtle: color-mix(in srgb, ${primary} 12%, transparent);
            --accent-soft-bg: color-mix(in srgb, ${primary} 12%, transparent);
            --accent-soft-border: color-mix(in srgb, ${primary} 30%, transparent);
            --brand-gradient: linear-gradient(135deg, ${primary} 0%, color-mix(in srgb, ${primary} 75%, #0f172a) 100%);
            --hero-surface: linear-gradient(135deg, #0f172a 0%, color-mix(in srgb, ${primary} 32%, #0f172a) 100%);
            --color-primary: ${primary};
            --accent-contrast: ${accentContrast};
            --btn-primary-bg: ${buttonBg};
            --btn-primary-text: ${buttonText};
            --border-focus: ${primary};
            --focus-ring: color-mix(in srgb, ${primary} 22%, transparent);
            --bg-primary: ${bgPrimary};
            --bg-secondary: ${bgSecondary};
            --bg-card: ${bgCard};
            --text-primary: ${textPrimary};
            --text-secondary: ${textSecondary};
            --font-title-color: ${headingColor};
            --border-color: ${borderColor};
            ${settings?.h1_size ? `--h1-font-size: ${settings.h1_size};` : ''}
            ${settings?.h2_size ? `--h2-font-size: ${settings.h2_size};` : ''}
            ${settings?.h3_size ? `--h3-font-size: ${settings.h3_size};` : ''}
            ${settings?.h4_size ? `--h4-font-size: ${settings.h4_size};` : ''}
            ${settings?.h5_size ? `--h5-font-size: ${settings.h5_size};` : ''}
            ${settings?.h6_size ? `--h6-font-size: ${settings.h6_size};` : ''}
        }
        h1, .h1 { font-size: var(--h1-font-size, 2.75rem); color: var(--font-title-color, var(--text-primary)); }
        h2, .h2, .section-title { font-size: var(--h2-font-size, 2rem); color: var(--font-title-color, var(--text-primary)); }
        h3, .h3 { font-size: var(--h3-font-size, 1.45rem); color: var(--font-title-color, var(--text-primary)); }
        h4, .h4 { font-size: var(--h4-font-size, 1.2rem); color: var(--font-title-color, var(--text-primary)); }
        .btn-primary {
            background: var(--btn-primary-bg, var(--accent-gold)) !important;
            color: var(--btn-primary-text, #ffffff) !important;
        }
        .btn-primary:hover {
            background: var(--accent-gold-hover) !important;
        }
    `;

    return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
