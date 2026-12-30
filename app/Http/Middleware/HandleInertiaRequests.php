<?php

namespace App\Http\Middleware;

use App\Models\CourseCartItem;
use App\Models\Menu;
use App\Models\Page;
use App\Models\Setting;
use App\Support\LegalPages;
use App\Support\OpaqueId;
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
     * Explicit public settings allowlist safe to serialize into client Inertia props.
     */
    private const PUBLIC_SETTING_ALLOWLIST = [
        'site_name', 'site_tagline', 'site_url', 'contact_email', 'contact_phone',
        'address', 'working_hours', 'footer_text', 'footer_description',
        'header_logo', 'footer_logo', 'site_favicon',
        'site_theme', 'primary_color', 'global_text_color', 'global_heading_color',
        'global_button_bg', 'global_button_text', 'global_bg_color',
        'h1_size', 'h2_size', 'h3_size', 'h4_size', 'h5_size', 'h6_size',
        'default_meta_title', 'default_meta_description', 'default_meta_keywords',
        'og_image', 'og_type', 'twitter_card', 'twitter_site',
        'canonical_base_url', 'noindex_archives', 'noindex_admin',
        'google_analytics_id', 'google_search_console', 'bing_search_console',
        'facebook_link', 'instagram_link', 'linkedin_link', 'youtube_link', 'twitter_link',
        'show_footer_social', 'show_contact_social',
        'show_facebook_footer', 'show_facebook_contact',
        'show_instagram_footer', 'show_instagram_contact',
        'show_linkedin_footer', 'show_linkedin_contact',
        'show_youtube_footer', 'show_youtube_contact',
        'show_twitter_footer', 'show_twitter_contact',
        'items_per_page', 'maintenance_mode', 'registration_open', 'allow_student_self_enroll',
        'enable_mobile_otp_login', 'enable_email_otp_login', 'require_email_verification', 'otp_expiry_minutes',
        'enable_terms_page', 'enable_privacy_page', 'enable_refund_page', 'enable_cookie_page',
        'payment_currency', 'razorpay_enabled', 'razorpay_mode', 'razorpay_key_id',
        'offline_payment_enabled', 'offline_payment_title', 'offline_payment_instructions', 'offline_require_proof',
        'allow_installment_payments', 'installment_default_interval', 'installment_unlock_policy',
        'installment_grace_days', 'installment_certificate_policy', 'installment_suspend_overdue_access',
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

            return Setting::whereIn('key', self::PUBLIC_SETTING_ALLOWLIST)
                ->pluck('value', 'key')
                ->all();
        });

        // Defense in depth: ensure only allowlisted non-secret keys are exposed
        $publicSettings = collect($publicSettings)
            ->only(self::PUBLIC_SETTING_ALLOWLIST)
            ->all();
        $publicSettings['site_name'] = trim((string) ($publicSettings['site_name'] ?? '')) ?: 'Application';

        $brandTokens = [
            '{site_name}',
            '{contact_email}',
            '{year}',
        ];
        $brandValues = [
            $publicSettings['site_name'],
            trim((string) ($publicSettings['contact_email'] ?? '')) ?: 'admissions@example.com',
            date('Y'),
        ];

        foreach ($publicSettings as $sKey => $sVal) {
            if (is_string($sVal) && $sVal !== '') {
                $publicSettings[$sKey] = str_ireplace($brandTokens, $brandValues, $sVal);
            }
        }

        $menus = cache()->rememberForever('global_menus', function () {
            if (! Schema::hasTable('menus')) {
                return [];
            }

            return Menu::pluck('items', 'location')->all();
        });

        foreach ($menus as $loc => $menuItems) {
            if (is_array($menuItems)) {
                $menus[$loc] = LegalPages::filterMenuItems($menuItems);
            }
        }

        $hasPagesTable = Schema::hasTable('pages');
        $user = $request->user();
        $cartCount = ($user && ! $user->is_admin && Schema::hasTable('course_cart_items'))
            ? CourseCartItem::where('user_id', $user->id)
                ->whereIn('status', CourseCartItem::INCOMPLETE_STATUSES)
                ->count()
            : 0;

        $headerBlocks = $hasPagesTable ? cache()->remember('header_blocks', 300, function () {
            $p = Page::where('slug', 'header')->first();

            return $p ? ($p->blocks ?: []) : [];
        }) : [];

        $footerBlocks = $hasPagesTable ? cache()->remember('footer_blocks', 300, function () {
            $p = Page::where('slug', 'footer')->first();

            return $p ? ($p->blocks ?: []) : [];
        }) : [];

        $localizeBlocks = static function (mixed $val) use (&$localizeBlocks, $brandTokens, $brandValues): mixed {
            if (is_string($val)) {
                return str_ireplace($brandTokens, $brandValues, $val);
            }
            if (is_array($val)) {
                foreach ($val as $k => $v) {
                    $val[$k] = $localizeBlocks($v);
                }
            }

            return $val;
        };

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user?->only(['id', 'name', 'email', 'is_admin', 'cohort', 'target_role', 'phone']),
            ],
            'cartCount' => $cartCount,
            'settings' => $publicSettings,
            'menus' => $menus,
            'legalPages' => $localizeBlocks(LegalPages::enabledPublicList()),
            'headerPageId' => $hasPagesTable ? cache()->remember('header_page_route_key', 3600, function () {
                $p = Page::firstOrCreate(
                    ['slug' => 'header'],
                    [
                        'title' => 'Global Header Template',
                        'blocks' => [],
                        'status' => 'published',
                    ]
                );

                return $p->route_key;
            }) : null,
            'footerPageId' => $hasPagesTable ? cache()->remember('footer_page_route_key', 3600, function () {
                $p = Page::firstOrCreate(
                    ['slug' => 'footer'],
                    [
                        'title' => 'Global Footer Template',
                        'blocks' => [],
                        'status' => 'published',
                    ]
                );

                return $p->route_key;
            }) : null,
            'headerBlocks' => $localizeBlocks($headerBlocks),
            'headerWrapperStyles' => $hasPagesTable ? cache()->remember('header_wrapper_styles', 300, function () {
                $p = Page::where('slug', 'header')->first();

                return $p ? ($p->wrapper_styles ?: []) : [];
            }) : [],
            'footerBlocks' => $localizeBlocks($footerBlocks),
            'footerWrapperStyles' => $hasPagesTable ? cache()->remember('footer_wrapper_styles', 300, function () {
                $p = Page::where('slug', 'footer')->first();

                return $p ? ($p->wrapper_styles ?: []) : [];
            }) : [],
            'authThemes' => $hasPagesTable ? $localizeBlocks(cache()->remember('auth_themes_config', 300, function () {
                $loginPage = Page::firstOrCreate(
                    ['slug' => 'auth-login'],
                    [
                        'title' => 'Student Login UI',
                        'blocks' => [
                            [
                                'id' => 'auth-login-hero',
                                'type' => 'auth_appearance',
                                'data' => [
                                    'badge' => 'Student Portal',
                                    'headline' => 'Student Portal Login',
                                    'subtitle' => 'Access your courses, assignments, live projects, and certificates.',
                                    'portal_label' => 'Student Learning Portal',
                                ],
                            ],
                        ],
                        'wrapper_styles' => [
                            'bg_color' => '#f8fafc',
                            'bg_gradient' => 'radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--accent-gold) 10%, transparent) 0%, transparent 45%), linear-gradient(135deg, #ffffff 0%, #f8fafc 54%, #f1f5f9 100%)',
                            'bg_image' => '',
                            'bg_image_opacity' => 28,
                            'bg_overlay_color' => '#ffffff',
                            'bg_overlay_opacity' => 84,
                            'animation_preset' => 'floating_orbs',
                            'card_style' => 'elevated',
                        ],
                        'status' => 'published',
                    ]
                );

                $registerPage = Page::firstOrCreate(
                    ['slug' => 'auth-register'],
                    [
                        'title' => 'Student Registration UI',
                        'blocks' => [
                            [
                                'id' => 'auth-register-hero',
                                'type' => 'auth_appearance',
                                'data' => [
                                    'badge' => 'New Student Enrollment',
                                    'headline' => 'Join {site_name}',
                                    'subtitle' => 'Create your student account to access courses, labs, and career prep.',
                                    'portal_label' => 'Student & Academy Portal',
                                ],
                            ],
                        ],
                        'wrapper_styles' => [
                            'bg_color' => '#f8fafc',
                            'bg_gradient' => 'radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--accent-gold) 10%, transparent) 0%, transparent 45%), linear-gradient(135deg, #ffffff 0%, #f8fafc 54%, #f1f5f9 100%)',
                            'bg_image' => '',
                            'bg_image_opacity' => 28,
                            'bg_overlay_color' => '#ffffff',
                            'bg_overlay_opacity' => 84,
                            'animation_preset' => 'floating_orbs',
                            'card_style' => 'elevated',
                        ],
                        'status' => 'published',
                    ]
                );

                return [
                    'login' => [
                        'route_key' => OpaqueId::encode('page', (int) $loginPage->id),
                        'wrapper_styles' => $loginPage->wrapper_styles ?: [],
                        'content' => data_get($loginPage->blocks, '0.data', []),
                    ],
                    'register' => [
                        'route_key' => OpaqueId::encode('page', (int) $registerPage->id),
                        'wrapper_styles' => $registerPage->wrapper_styles ?: [],
                        'content' => data_get($registerPage->blocks, '0.data', []),
                    ],
                ];
            })) : [],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
            'adminNotifications' => ($request->user()?->is_admin ?? false)
                ? app(\App\Services\AdminNotificationService::class)->recentForHeader(8)
                : ['unread_count' => 0, 'items' => []],
        ];
    }
}
