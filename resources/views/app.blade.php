<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php
            $metaTitle = $page['props']['page']['meta_title'] 
                ?? ($page['props']['event']['meta_title'] 
                ?? ($page['props']['event']['title'] ?? ($page['props']['settings']['default_meta_title'] ?? 'Lumira Media')));
            
            $metaDescription = $page['props']['page']['meta_description'] 
                ?? ($page['props']['event']['meta_description'] 
                ?? ($page['props']['settings']['default_meta_description'] ?? ''));

            $metaKeywords = $page['props']['page']['meta_keywords'] 
                ?? ($page['props']['event']['meta_keywords'] 
                ?? ($page['props']['settings']['default_meta_keywords'] ?? ''));
        @endphp

        <title inertia>{{ $metaTitle }}</title>
        <meta name="description" content="{{ $metaDescription }}">
        <meta name="keywords" content="{{ $metaKeywords }}">

        @if(!empty($page['props']['settings']['site_favicon']))
            <link rel="icon" href="{{ $page['props']['settings']['site_favicon'] }}">
        @else
            <link rel="icon" href="/favicon.ico">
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
