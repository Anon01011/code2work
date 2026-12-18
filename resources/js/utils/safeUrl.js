/**
 * Validates that a URL uses an explicit http(s) protocol or root-relative / path.
 * Blocks javascript:, data:, vbscript:, and malformed schemes.
 */
export function safeHttpUrl(url, fallback = null, allowRelative = true) {
    if (!url || typeof url !== 'string') return fallback;
    const trimmed = url.trim();
    if (!trimmed) return fallback;
    if (trimmed === '#') return allowRelative ? '#' : fallback;
    if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('#')) && !trimmed.startsWith('//')) {
        return trimmed;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return trimmed;
        }
    } catch {
        return fallback;
    }
    return fallback;
}

/**
 * Strictly parses YouTube or Vimeo embed URLs by validating the parsed URL hostname.
 */
export function safeVideoEmbedUrl(url) {
    const safe = safeHttpUrl(url, null, false);
    if (!safe) return null;

    try {
        const parsed = new URL(safe);
        const host = parsed.hostname.toLowerCase();

        if (host === 'youtube.com' || host === 'www.youtube.com') {
            if (parsed.pathname.startsWith('/embed/')) {
                const id = parsed.pathname.split('/embed/')[1]?.split('/')[0];
                return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
            }
            const v = parsed.searchParams.get('v');
            return v ? `https://www.youtube.com/embed/${encodeURIComponent(v)}` : null;
        }

        if (host === 'youtu.be') {
            const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
            return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
        }

        if (host === 'vimeo.com' || host === 'player.vimeo.com') {
            const seg = parsed.pathname.replace(/^\/+/, '').split('/').filter(Boolean).pop();
            return seg && /^\d+$/.test(seg) ? `https://player.vimeo.com/video/${seg}` : null;
        }
    } catch {
        return null;
    }

    return null;
}
