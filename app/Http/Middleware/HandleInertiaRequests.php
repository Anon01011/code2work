<?php

namespace App\Http\Middleware;

use App\Models\Menu;
use App\Models\Page;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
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
     * Sensitive settings keys that must never be serialized to the client.
     */
    private const SENSITIVE_SETTING_KEYS = [
        'smtp_password',
        'smtp_username',
        'smtp_host',
        'smtp_port',
        'smtp_encryption',
        'smtp_from_email',
        'smtp_from_name',
        'mail_password',
        'mail_username',
        'mail_host',
        'mail_port',
        'mail_encryption',
        'mail_from_address',
        'admin_login_key',
        'custom_admin_slug',
        'razorpay_key_secret',
        'razorpay_webhook_secret',
    ];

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
        $publicSettings = cache()->rememberForever('public_settings', function () {
            if (! Schema::hasTable('settings')) {
                return [];
            }

            return Setting::pluck('value', 'key')
                ->except(self::SENSITIVE_SETTING_KEYS)
                ->all();
        });

        // Defense in depth: ensure sensitive keys are never exposed even if cache was altered
        $publicSettings = collect($publicSettings)
            ->except(self::SENSITIVE_SETTING_KEYS)
            ->all();

        $menus = cache()->rememberForever('global_menus', function () {
            if (! Schema::hasTable('menus')) {
                return [];
            }

            return Menu::pluck('items', 'location')->all();
        });

        $hasPagesTable = Schema::hasTable('pages');

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'settings' => $publicSettings,
            'menus' => $menus,
            'headerPageId' => $hasPagesTable ? cache()->remember('header_page_id', 3600, function () {
                $p = Page::firstOrCreate(
                    ['slug' => 'header'],
                    [
                        'title' => 'Global Header Template',
                        'blocks' => [],
                        'status' => 'published',
                    ]
                );

                return $p->id;
            }) : null,
            'footerPageId' => $hasPagesTable ? cache()->remember('footer_page_id', 3600, function () {
                $p = Page::firstOrCreate(
                    ['slug' => 'footer'],
                    [
                        'title' => 'Global Footer Template',
                        'blocks' => [],
                        'status' => 'published',
                    ]
                );

                return $p->id;
            }) : null,
            'headerBlocks' => $hasPagesTable ? cache()->remember('header_blocks', 300, function () {
                $p = Page::where('slug', 'header')->first();

                return $p ? ($p->blocks ?: []) : [];
            }) : [],
            'headerWrapperStyles' => $hasPagesTable ? cache()->remember('header_wrapper_styles', 300, function () {
                $p = Page::where('slug', 'header')->first();

                return $p ? ($p->wrapper_styles ?: []) : [];
            }) : [],
            'footerBlocks' => $hasPagesTable ? cache()->remember('footer_blocks', 300, function () {
                $p = Page::where('slug', 'footer')->first();

                return $p ? ($p->blocks ?: []) : [];
            }) : [],
            'footerWrapperStyles' => $hasPagesTable ? cache()->remember('footer_wrapper_styles', 300, function () {
                $p = Page::where('slug', 'footer')->first();

                return $p ? ($p->wrapper_styles ?: []) : [];
            }) : [],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ];
    }
}
