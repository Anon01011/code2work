        @php
            $settings = $page['props']['settings'] ?? [];
            $siteUrl  = rtrim($settings['site_url'] ?? config('app.url', url('/')), '/');
            $sanitizeHex = static function (?string $val, string $fallback): string {
                return $val && preg_match('/^#[0-9a-fA-F]{3,8}$/', trim($val)) ? trim($val) : $fallback;
            };
            $siteTheme    = ($settings['site_theme'] ?? 'light') === 'dark' ? 'dark' : 'light';
            $primaryColor = $sanitizeHex($settings['primary_color'] ?? null, '#ff0000');
            $btnBgColor   = $sanitizeHex($settings['global_button_bg'] ?? null, '#ff0000');
            $btnTextColor = $sanitizeHex($settings['global_button_text'] ?? null, '#ffffff');
            $bgPrimary    = $siteTheme === 'dark' ? '#0b1120' : $sanitizeHex($settings['global_bg_color'] ?? null, '#ffffff');
            $textPrimary  = $siteTheme === 'dark' ? '#f8fafc' : $sanitizeHex($settings['global_text_color'] ?? null, '#000000');
        @endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme="{{ $siteTheme }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <style>
            :root {
                --accent-gold: {{ $primaryColor }};
                --accent-gold-hover: color-mix(in srgb, {{ $primaryColor }} 82%, #000000);
                --accent-gold-bright: color-mix(in srgb, {{ $primaryColor }} 65%, #ffffff);
                --accent-gold-subtle: color-mix(in srgb, {{ $primaryColor }} 12%, transparent);
                --btn-primary-bg: {{ $btnBgColor }};
                --btn-primary-text: {{ $btnTextColor }};
                --bg-primary: {{ $bgPrimary }};
                --text-primary: {{ $textPrimary }};
            }
        </style>

        @php
            $siteName = trim((string) ($settings['site_name'] ?? '')) ?: 'Application';
            $resolveBrand = static fn (?string $text): string => str_ireplace(
                ['{site_name}', '{year}'],
                [$siteName, date('Y')],
                (string) ($text ?? '')
            );

            // Resolve page/event meta
            $metaTitle = $resolveBrand(
                $page['props']['page']['meta_title']
                    ?? ($page['props']['event']['meta_title']
                    ?? ($page['props']['event']['title'] ?? ($settings['default_meta_title'] ?? $siteName)))
            );

            $metaDescription = $resolveBrand(
                $page['props']['page']['meta_description']
                    ?? ($page['props']['event']['meta_description']
                    ?? ($settings['default_meta_description'] ?? ''))
            );

            $metaKeywords = $resolveBrand(
                $page['props']['page']['meta_keywords']
                    ?? ($page['props']['event']['meta_keywords']
                    ?? ($settings['default_meta_keywords'] ?? ''))
            );

            // Open Graph & Social
            $ogImage = $page['props']['event']['image_path']
                ?? ($settings['og_image'] ?? ($settings['header_logo'] ?? ''));
            if ($ogImage && !str_starts_with($ogImage, 'http')) {
                $ogImage = $siteUrl . $ogImage;
            }

            $ogType      = $settings['og_type'] ?? 'website';
            $twitterCard = $settings['twitter_card'] ?? 'summary_large_image';
            $twitterSite = $settings['twitter_site'] ?? '';

            // Canonical URL
            $canonicalBase = rtrim($settings['canonical_base_url'] ?? $siteUrl, '/');
            $currentPath   = request()->getPathInfo();
            $canonicalUrl  = $canonicalBase . ($currentPath === '/' ? '' : $currentPath);

            // Noindex logic for admin (including custom slug), student, and auth routes
            $customAdminSlug = strtolower(trim((string) \App\Models\Setting::getValue('custom_admin_slug', ''), "/ \t\n\r\0\x0B"));
            $pathLower = strtolower(trim(request()->path(), '/'));
            $isCustomAdminRoute = $customAdminSlug !== '' && $customAdminSlug !== 'admin'
                && ($pathLower === $customAdminSlug || str_starts_with($pathLower, $customAdminSlug . '/'));
            $isAdminRoute = request()->is('admin*') || $isCustomAdminRoute || request()->is('student*') || request()->is('login') || request()->is('register') || request()->is('checkout/*');
            $shouldNoindex = $isAdminRoute && (($settings['noindex_admin'] ?? '1') !== '0');
        @endphp

        <title inertia>{{ $metaTitle }}</title>
        <meta name="description" content="{{ $metaDescription }}">
        @if(!empty($metaKeywords))
            <meta name="keywords" content="{{ $metaKeywords }}">
        @endif

        @if($shouldNoindex)
            <meta name="robots" content="noindex, nofollow">
        @endif

        <!-- Canonical URL -->
        <link rel="canonical" href="{{ $canonicalUrl }}">

        <!-- Open Graph Meta Tags -->
        <meta property="og:title" content="{{ $metaTitle }}">
        <meta property="og:description" content="{{ $metaDescription }}">
        <meta property="og:type" content="{{ $ogType }}">
        <meta property="og:url" content="{{ $canonicalUrl }}">
        <meta property="og:site_name" content="{{ $siteName }}">
        @if(!empty($ogImage))
            <meta property="og:image" content="{{ $ogImage }}">
        @endif

        <!-- Twitter Card Meta Tags -->
        <meta name="twitter:card" content="{{ $twitterCard }}">
        <meta name="twitter:title" content="{{ $metaTitle }}">
        <meta name="twitter:description" content="{{ $metaDescription }}">
        @if(!empty($twitterSite))
            <meta name="twitter:site" content="{{ $twitterSite }}">
        @endif
        @if(!empty($ogImage))
            <meta name="twitter:image" content="{{ $ogImage }}">
        @endif

        <!-- Search Console Verifications -->
        @if(!empty($settings['google_search_console']))
            <meta name="google-site-verification" content="{{ $settings['google_search_console'] }}">
        @endif
        @if(!empty($settings['bing_search_console']))
            <meta name="msvalidate.01" content="{{ $settings['bing_search_console'] }}">
        @endif

        <!-- Favicon -->
        @if(!empty($settings['site_favicon']))
            <link rel="icon" href="{{ $settings['site_favicon'] }}">
        @else
            <link rel="icon" href="/favicon.ico">
        @endif

        @php
            $gaId = $settings['google_analytics_id'] ?? '';
            $isValidGa = preg_match('/^(G-[A-Z0-9]+|UA-\d+-\d+)$/i', $gaId) === 1;
        @endphp
        <!-- Google Analytics 4 -->
        @if($isValidGa)
            <script async src="https://www.googletagmanager.com/gtag/js?id={{ $gaId }}"></script>
            <script>
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', @json($gaId));
            </script>
        @endif

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body>
        @inertia
    </body>
</html>
