<?php

namespace App\Support;

use App\Models\Page;
use App\Models\Setting;
use Illuminate\Support\Facades\Schema;

class LegalPages
{
    public const CACHE_KEY = 'legal_pages_config';

    public const DEFINITIONS = [
        'terms' => [
            'key' => 'terms',
            'slug' => 'terms-and-conditions',
            'setting_key' => 'enable_terms_page',
            'default_title' => 'Terms & Conditions',
            'url' => '/terms-and-conditions',
            'required_on_register' => true,
        ],
        'privacy' => [
            'key' => 'privacy',
            'slug' => 'privacy-policy',
            'setting_key' => 'enable_privacy_page',
            'default_title' => 'Privacy Policy',
            'url' => '/privacy-policy',
            'required_on_register' => true,
        ],
        'refund' => [
            'key' => 'refund',
            'slug' => 'refund-policy',
            'setting_key' => 'enable_refund_page',
            'default_title' => 'Refund & Return Policy',
            'url' => '/refund-policy',
            'required_on_register' => true,
        ],
        'cookie' => [
            'key' => 'cookie',
            'slug' => 'cookie-policy',
            'setting_key' => 'enable_cookie_page',
            'default_title' => 'Cookie Policy',
            'url' => '/cookie-policy',
            'required_on_register' => false,
        ],
    ];

    public const SLUG_ALIASES = [
        'terms' => 'terms-and-conditions',
        'terms-of-service' => 'terms-and-conditions',
        'privacy' => 'privacy-policy',
        'refund-and-return-policy' => 'refund-policy',
        'refund-and-return' => 'refund-policy',
        'cookies' => 'cookie-policy',
    ];

    public static function canonicalSlug(string $slug): string
    {
        $clean = strtolower(trim($slug, '/ '));

        return self::SLUG_ALIASES[$clean] ?? $clean;
    }

    public static function definitionForSlug(string $slug): ?array
    {
        $canonical = self::canonicalSlug($slug);
        foreach (self::DEFINITIONS as $def) {
            if ($def['slug'] === $canonical) {
                return $def;
            }
        }

        return null;
    }

    public static function isLegalSlug(string $slug): bool
    {
        return self::definitionForSlug($slug) !== null;
    }

    public static function isEnabled(string $slug): bool
    {
        $def = self::definitionForSlug($slug);
        if (! $def) {
            return true;
        }

        if (Schema::hasTable('settings') && Setting::getValue($def['setting_key'], '1') === '0') {
            return false;
        }

        if (! Schema::hasTable('pages')) {
            return false;
        }

        return Page::where('slug', $def['slug'])
            ->where('status', 'published')
            ->exists();
    }

    public static function enabledPublicList(): array
    {
        if (! Schema::hasTable('pages') || ! Schema::hasTable('settings')) {
            return [];
        }

        return cache()->remember(self::CACHE_KEY, 3600, function () {
            $slugs = array_column(self::DEFINITIONS, 'slug');
            $pagesBySlug = Page::whereIn('slug', $slugs)
                ->where('status', 'published')
                ->get(['id', 'slug', 'title'])
                ->keyBy('slug');

            $settingKeys = array_column(self::DEFINITIONS, 'setting_key');
            $settings = Setting::whereIn('key', $settingKeys)->pluck('value', 'key');

            $list = [];
            foreach (self::DEFINITIONS as $key => $def) {
                $isSettingEnabled = ($settings[$def['setting_key']] ?? '1') !== '0';
                $page = $pagesBySlug->get($def['slug']);
                if (! $isSettingEnabled || ! $page) {
                    continue;
                }

                $list[] = [
                    'key' => $key,
                    'slug' => $def['slug'],
                    'url' => $def['url'],
                    'title' => $page->title ?: $def['default_title'],
                    'route_key' => OpaqueId::encode('page', (int) $page->id),
                    'required_on_register' => $def['required_on_register'],
                ];
            }

            return $list;
        });
    }

    public static function registerRequiredPolicies(): array
    {
        return array_values(array_filter(
            self::enabledPublicList(),
            fn (array $item) => ! empty($item['required_on_register'])
        ));
    }

    public static function hasRequiredRegisterPolicies(): bool
    {
        return count(self::registerRequiredPolicies()) > 0;
    }

    public static function disabledUrls(): array
    {
        $enabledSlugs = array_column(self::enabledPublicList(), 'slug');
        $disabled = [];

        foreach (self::DEFINITIONS as $def) {
            if (! in_array($def['slug'], $enabledSlugs, true)) {
                $disabled[] = '/' . $def['slug'];
            }
        }
        foreach (self::SLUG_ALIASES as $alias => $canonical) {
            if (! in_array($canonical, $enabledSlugs, true)) {
                $disabled[] = '/' . $alias;
            }
        }

        return $disabled;
    }

    public static function filterMenuItems(array $items): array
    {
        $disabledUrls = self::disabledUrls();
        if (empty($disabledUrls)) {
            return $items;
        }

        $filter = function (array $nodes) use (&$filter, $disabledUrls): array {
            $filtered = [];
            foreach ($nodes as $node) {
                if (! is_array($node)) {
                    continue;
                }
                $url = '/' . ltrim(strtolower((string) ($node['url'] ?? '')), '/');
                if (in_array(rtrim($url, '/'), $disabledUrls, true)) {
                    continue;
                }
                if (! empty($node['children']) && is_array($node['children'])) {
                    $node['children'] = $filter($node['children']);
                }
                $filtered[] = $node;
            }

            return $filtered;
        };

        return $filter($items);
    }

    public static function adminSummary(): array
    {
        if (! Schema::hasTable('pages')) {
            return [];
        }

        $slugs = array_column(self::DEFINITIONS, 'slug');
        $pagesBySlug = Page::whereIn('slug', $slugs)->get(['id', 'slug', 'title', 'status'])->keyBy('slug');
        $settingKeys = array_column(self::DEFINITIONS, 'setting_key');
        $settings = Schema::hasTable('settings')
            ? Setting::whereIn('key', $settingKeys)->pluck('value', 'key')
            : collect();

        $summary = [];
        foreach (self::DEFINITIONS as $key => $def) {
            $page = $pagesBySlug->get($def['slug']);
            $summary[] = [
                'key' => $key,
                'slug' => $def['slug'],
                'url' => $def['url'],
                'setting_key' => $def['setting_key'],
                'enabled' => ($settings[$def['setting_key']] ?? '1') !== '0',
                'title' => $page?->title ?: $def['default_title'],
                'page_status' => $page?->status ?? 'missing',
                'route_key' => $page ? OpaqueId::encode('page', (int) $page->id) : null,
                'required_on_register' => $def['required_on_register'],
            ];
        }

        return $summary;
    }

    public static function forgetCache(): void
    {
        cache()->forget(self::CACHE_KEY);
    }
}
