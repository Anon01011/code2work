<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            // Exclude sensitive SMTP credentials from frontend props
            'settings' => cache()->rememberForever('global_settings', function () {
                $sensitiveKeys = ['smtp_password', 'smtp_username', 'smtp_host', 'smtp_port', 'smtp_encryption'];
                return Setting::pluck('value', 'key')
                    ->except($sensitiveKeys)
                    ->all();
            }),

            'menus' => cache()->rememberForever('global_menus', function () {
                return \App\Models\Menu::pluck('items', 'location')->all();
            }),
            'headerPageId' => cache()->remember('header_page_id', 3600, function () {
                $p = \App\Models\Page::firstOrCreate(
                    ['slug' => 'header'],
                    [
                        'title' => 'Global Header Template',
                        'blocks' => [],
                        'status' => 'published',
                    ]
                );
                return $p->id;
            }),
            'footerPageId' => cache()->remember('footer_page_id', 3600, function () {
                $p = \App\Models\Page::firstOrCreate(
                    ['slug' => 'footer'],
                    [
                        'title' => 'Global Footer Template',
                        'blocks' => [],
                        'status' => 'published',
                    ]
                );
                return $p->id;
            }),
            'headerBlocks' => cache()->remember('header_blocks', 300, function () {
                $p = \App\Models\Page::where('slug', 'header')->first();
                return $p ? ($p->blocks ?: []) : [];
            }),
            'headerWrapperStyles' => cache()->remember('header_wrapper_styles', 300, function () {
                $p = \App\Models\Page::where('slug', 'header')->first();
                return $p ? ($p->wrapper_styles ?: []) : [];
            }),
            'footerBlocks' => cache()->remember('footer_blocks', 300, function () {
                $p = \App\Models\Page::where('slug', 'footer')->first();
                return $p ? ($p->blocks ?: []) : [];
            }),
            'footerWrapperStyles' => cache()->remember('footer_wrapper_styles', 300, function () {
                $p = \App\Models\Page::where('slug', 'footer')->first();
                return $p ? ($p->wrapper_styles ?: []) : [];
            }),
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ];
    }
}
