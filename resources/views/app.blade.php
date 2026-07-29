<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php
            $settings = $page['props']['settings'] ?? [];
            $siteUrl  = rtrim($settings['site_url'] ?? config('app.url', url('/')), '/');
            $siteName = $settings['site_name'] ?? 'Lumira Media';

            // Resolve page/event meta
            $metaTitle = $page['props']['page']['meta_title'] 
                ?? ($page['props']['event']['meta_title'] 
                ?? ($page['props']['event']['title'] ?? ($settings['default_meta_title'] ?? $siteName)));

            $metaDescription = $page['props']['page']['meta_description'] 
                ?? ($page['props']['event']['meta_description'] 
                ?? ($settings['default_meta_description'] ?? ''));

            $metaKeywords = $page['props']['page']['meta_keywords'] 
                ?? ($page['props']['event']['meta_keywords'] 
                ?? ($settings['default_meta_keywords'] ?? ''));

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

            // Noindex logic for admin routes or when configured
            $isAdminRoute = request()->is('admin*') || request()->is('login') || request()->is('register');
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

        <!-- Google Analytics 4 -->
        @if(!empty($settings['google_analytics_id']))
            <script async src="https://www.googletagmanager.com/gtag/js?id={{ $settings['google_analytics_id'] }}"></script>
            <script>
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '{{ $settings['google_analytics_id'] }}');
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
