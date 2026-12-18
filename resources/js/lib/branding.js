export function getSiteName(settings, fallback = 'Application') {
    const raw = typeof settings?.site_name === 'string' ? settings.site_name.trim() : '';
    return raw !== '' ? raw : fallback;
}

export function getSiteTagline(settings, fallback = '') {
    const raw = typeof settings?.site_tagline === 'string' ? settings.site_tagline.trim() : '';
    return raw !== '' ? raw : fallback;
}

export function getContactEmail(settings, fallback = 'admissions@example.com') {
    const raw = typeof settings?.contact_email === 'string' ? settings.contact_email.trim() : '';
    return raw !== '' ? raw : fallback;
}

export function getBrandInitials(siteName) {
    const clean = String(siteName || 'Application').trim();
    if (!clean) return 'AP';
    const words = clean.split(/[\s\-_]+/).filter(Boolean);
    if (words.length >= 2) {
        return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    const alphanumeric = clean.replace(/[^A-Za-z0-9]/g, '');
    return (alphanumeric.slice(0, 3) || 'AP').toUpperCase();
}

export function resolveBrandTokens(text, settings) {
    if (typeof text !== 'string') return '';
    const siteName = getSiteName(settings);
    const year = String(new Date().getFullYear());
    return text
        .replace(/\{site_name\}/gi, siteName)
        .replace(/\{year\}/gi, year);
}

export function pageTitle(sectionTitle, settings) {
    const siteName = getSiteName(settings);
    const clean = String(sectionTitle || '').trim();
    if (!clean) return siteName;
    if (clean.toLowerCase().includes(siteName.toLowerCase())) {
        return clean;
    }
    return `${clean} | ${siteName}`;
}

export function resolveCertificateLabel(rawValue, settings, suffix = '') {
    const siteName = getSiteName(settings);
    const clean = typeof rawValue === 'string' ? rawValue.trim() : '';
    if (
        clean === '' ||
        clean === 'CODE2WORK ACADEMY' ||
        clean === 'CODE2WORK VERIFIED'
    ) {
        return suffix ? `${siteName.toUpperCase()} ${suffix}` : siteName.toUpperCase();
    }
    return resolveBrandTokens(clean, settings);
}
