<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\Event;
use App\Models\Page;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class AdminSeoController extends Controller
{
    /**
     * Display the SEO Manager dashboard.
     */
    public function index()
    {
        $seoKeys = [
            'site_name', 'site_url', 'header_logo',
            'default_meta_title', 'default_meta_description', 'default_meta_keywords',
            'og_image', 'og_type', 'twitter_card', 'twitter_site',
            'google_analytics_id', 'google_search_console', 'bing_search_console',
            'canonical_base_url', 'noindex_archives', 'noindex_admin',
        ];
        $settings = Setting::whereIn('key', $seoKeys)->pluck('value', 'key')->all();

        // Sitemap stored in storage/app/sitemap.xml (always writable by Laravel)
        $sitemapPath    = storage_path('app/sitemap.xml');
        $sitemapExists  = file_exists($sitemapPath);
        $sitemapLastMod = $sitemapExists ? date('Y-m-d H:i:s', filemtime($sitemapPath)) : null;
        $sitemapSize    = $sitemapExists ? round(filesize($sitemapPath) / 1024, 2) : 0;

        // Count sitemap entries
        $pageCount  = Page::whereNotIn('slug', ['header', 'footer'])
                          ->where('status', 'published')
                          ->count();
        $eventCount = Event::where('status', 'published')->count();

        // Robots.txt stored in storage/app/robots.txt
        $robotsPath    = storage_path('app/robots.txt');
        $robotsContent = file_exists($robotsPath)
            ? file_get_contents($robotsPath)
            : "User-agent: *\nDisallow: /admin/\nDisallow: /student/\nDisallow: /login\nDisallow: /register\nAllow: /\n\nSitemap: " . rtrim(Setting::getValue('site_url', config('app.url', url('/'))), '/') . '/sitemap.xml';

        // Sitemap entries preview
        $sitemapEntries = $this->buildSitemapEntries();

        return Inertia::render('Admin/SeoManager', [
            'seoSettings'    => $settings,
            'sitemapExists'  => $sitemapExists,
            'sitemapLastMod' => $sitemapLastMod,
            'sitemapSize'    => $sitemapSize,
            'sitemapEntries' => $sitemapEntries,
            'pageCount'      => $pageCount,
            'eventCount'     => $eventCount,
            'robotsContent'  => $robotsContent,
        ]);
    }

    /**
     * Generate and write sitemap.xml to storage/app/ (always writable).
     * Served publicly via the GET /sitemap.xml route.
     */
    public function generateSitemap(Request $request)
    {
        $baseUrl = rtrim(Setting::getValue('site_url', config('app.url', url('/'))), '/');
        $entries = $this->buildSitemapEntries($baseUrl);

        $xml  = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' . "\n";
        $xml .= '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"' . "\n";
        $xml .= '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9' . "\n";
        $xml .= '          http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">' . "\n";

        foreach ($entries as $entry) {
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($entry['loc'], ENT_XML1) . "</loc>\n";
            $xml .= "    <lastmod>" . $entry['lastmod'] . "</lastmod>\n";
            $xml .= "    <changefreq>" . $entry['changefreq'] . "</changefreq>\n";
            $xml .= "    <priority>" . $entry['priority'] . "</priority>\n";
            $xml .= "  </url>\n";
        }

        $xml .= '</urlset>';

        // Write to storage/app/ — Laravel process always has write access here
        file_put_contents(storage_path('app/sitemap.xml'), $xml);

        return back()->with('success', 'Sitemap generated successfully with ' . count($entries) . ' URLs.');
    }

    /**
     * Serve sitemap.xml publicly from storage/app/.
     * Reads from storage (writable) and streams with correct XML headers.
     */
    public function serveSitemap()
    {
        $sitemapPath = storage_path('app/sitemap.xml');

        // Build XML on-the-fly (from storage cache or freshly generated)
        if (file_exists($sitemapPath)) {
            $xml = file_get_contents($sitemapPath);
            return response($xml, 200)
                ->header('Content-Type', 'application/xml; charset=UTF-8')
                ->header('Cache-Control', 'public, max-age=3600');
        }

        // Generate on-the-fly if not yet produced
        $baseUrl = rtrim(Setting::getValue('site_url', config('app.url', url('/'))), '/');
        $entries = $this->buildSitemapEntries($baseUrl);

        $xml  = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

        foreach ($entries as $entry) {
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($entry['loc'], ENT_XML1) . "</loc>\n";
            $xml .= "    <lastmod>" . $entry['lastmod'] . "</lastmod>\n";
            $xml .= "    <changefreq>" . $entry['changefreq'] . "</changefreq>\n";
            $xml .= "    <priority>" . $entry['priority'] . "</priority>\n";
            $xml .= "  </url>\n";
        }

        $xml .= '</urlset>';

        return response($xml, 200)
            ->header('Content-Type', 'application/xml; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=3600');
    }

    /**
     * Serve robots.txt publicly from storage/app/.
     */
    public function getRobots()
    {
        $robotsPath = storage_path('app/robots.txt');

        if (file_exists($robotsPath)) {
            $content = file_get_contents($robotsPath);
        } else {
            $baseUrl = rtrim(Setting::getValue('site_url', config('app.url', url('/'))), '/');
            $content = "User-agent: *\nDisallow: /admin/\nDisallow: /student/\nDisallow: /login\nDisallow: /register\nAllow: /\n\nSitemap: {$baseUrl}/sitemap.xml";
        }

        return response($content, 200)
            ->header('Content-Type', 'text/plain; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=3600');
    }

    /**
     * Update robots.txt content.
     */
    public function updateRobots(Request $request)
    {
        $validated = $request->validate([
            'robots_content' => 'required|string|max:10000',
        ]);

        // Write to storage/app/ — always writable by Laravel process
        file_put_contents(storage_path('app/robots.txt'), $validated['robots_content']);

        return back()->with('success', 'robots.txt updated successfully.');
    }

    /**
     * Update global SEO settings (stored in settings table).
     */
    public function updateGlobalSeo(Request $request)
    {
        $validated = $request->validate([
            'site_url'                 => 'nullable|url|max:255',
            'default_meta_title'       => 'required|string|max:255',
            'default_meta_description' => 'required|string|max:1000',
            'default_meta_keywords'    => 'nullable|string|max:500',
            'og_image'                 => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/.*|https?:\/\/.*)$/i'],
            'og_type'                  => 'nullable|string|max:50',
            'twitter_card'             => 'nullable|string|in:summary,summary_large_image,app,player',
            'twitter_site'             => 'nullable|string|max:100',
            'google_analytics_id'      => ['nullable', 'string', 'max:50', 'regex:/^(G-[A-Z0-9]+|UA-\d+-\d+)$/i'],
            'google_search_console'    => 'nullable|string|max:200',
            'bing_search_console'      => 'nullable|string|max:200',
            'canonical_base_url'       => 'nullable|url|max:255',
            'noindex_archives'         => 'nullable',
            'noindex_admin'            => 'nullable',
        ]);

        $validated['noindex_archives'] = !empty($validated['noindex_archives']) && $validated['noindex_archives'] !== '0' ? '1' : '0';
        $validated['noindex_admin']    = !empty($validated['noindex_admin']) && $validated['noindex_admin'] !== '0' ? '1' : '0';

        foreach ($validated as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => (string) ($value ?? '')]
            );
        }

        cache()->forget('public_settings');
        cache()->forget('global_settings');

        \App\Services\AdminAuditService::log(
            'seo.settings_updated',
            'Updated Global SEO & Analytics settings.',
            'setting',
            null,
            'Global SEO'
        );

        return back()->with('success', 'Global SEO settings saved successfully.');
    }

    /**
     * Notify search engines via IndexNow protocol and inform user regarding deprecated legacy ping endpoints.
     */
    public function pingSitemap(Request $request)
    {
        $sitemapPath = storage_path('app/sitemap.xml');

        if (!file_exists($sitemapPath)) {
            return back()->withErrors(['ping' => 'Please generate the sitemap first before notifying search engines.']);
        }

        $baseUrl    = rtrim(Setting::getValue('site_url', config('app.url', url('/'))), '/');
        $sitemapUrl = $baseUrl . '/sitemap.xml';
        $indexNowKey = trim((string) Setting::getValue('indexnow_key', ''));

        // IndexNow Protocol Ping (only when a valid IndexNow key verification endpoint is configured)
        $indexNowSuccess = false;
        if ($indexNowKey !== '') {
            try {
                $response = Http::timeout(10)->get('https://api.indexnow.org/indexnow', [
                    'url'     => $sitemapUrl,
                    'key'     => $indexNowKey,
                    'keyLocation' => $baseUrl . '/' . $indexNowKey . '.txt',
                ]);
                $indexNowSuccess = $response->successful() || $response->status() === 202;
            } catch (\Exception $e) {
                $indexNowSuccess = false;
            }
        }

        $statusMsg = $indexNowKey === ''
            ? "Sitemap is live at {$sitemapUrl}. Automatic discovery is configured via robots.txt; submit directly in Google Search Console or Bing Webmaster Tools (legacy unauthenticated GET /ping endpoints were retired by Google & Bing in 2023)."
            : ($indexNowSuccess
                ? "Sitemap pinged to IndexNow successfully ({$sitemapUrl})."
                : "Sitemap is live at {$sitemapUrl}, but IndexNow rejected or could not reach the verification key URL.");

        return back()->with('success', $statusMsg);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Private Helpers
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Build array of sitemap entries from DB content.
     */
    private function buildSitemapEntries(string $baseUrl = ''): array
    {
        if ($baseUrl === '') {
            $baseUrl = rtrim(Setting::getValue('site_url', config('app.url', url('/'))), '/');
        }

        $entries = [];

        // ── Core CODE2WORK Sitemap Routes ─────────────────────────────────────
        $coreRoutes = [
            ['path' => '/',                                         'priority' => '1.0', 'changefreq' => 'weekly'],
            ['path' => '/programs',                                 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['path' => '/programs/full-stack-development',          'priority' => '0.9', 'changefreq' => 'weekly'],
            ['path' => '/programs/data-science',                    'priority' => '0.9', 'changefreq' => 'weekly'],
            ['path' => '/learning-experience',                      'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-experience/how-it-works',         'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-experience/live-projects',        'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-experience/hybrid-learning',      'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-experience/mentors',              'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/career-support',                           'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/career-support/career-preparation',        'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/career-support/resume-building',           'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/career-support/student-success-stories',   'priority' => '0.8', 'changefreq' => 'weekly'],
            ['path' => '/learning-resources',                       'priority' => '0.8', 'changefreq' => 'weekly'],
            ['path' => '/learning-resources/python',                'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-resources/javascript',            'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-resources/react',                 'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-resources/java',                  'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-resources/sql',                   'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/learning-resources/data-science',          'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/pricing-scholarships',                     'priority' => '0.9', 'changefreq' => 'monthly'],
            ['path' => '/about',                                    'priority' => '0.8', 'changefreq' => 'monthly'],
            ['path' => '/blog',                                     'priority' => '0.9', 'changefreq' => 'daily'],
            ['path' => '/events',                                   'priority' => '0.7', 'changefreq' => 'weekly'],
            ['path' => '/contact',                                  'priority' => '0.7', 'changefreq' => 'yearly'],
        ];

        $corePaths = array_map(fn ($r) => ltrim($r['path'], '/'), $coreRoutes);

        foreach ($coreRoutes as $route) {
            $entries[] = [
                'loc'        => $baseUrl . $route['path'],
                'lastmod'    => now()->toDateString(),
                'changefreq' => $route['changefreq'],
                'priority'   => $route['priority'],
                'type'       => 'page',
            ];
        }

        // ── Custom dynamic pages ──────────────────────────────────────────────
        $excludedSlugs = array_unique(array_merge(['home', 'about', 'contact', 'events', 'header', 'footer'], $corePaths));
        $pages = Page::whereNotIn('slug', $excludedSlugs)
                     ->where('status', 'published')
                     ->select('slug', 'updated_at')
                     ->get();

        foreach ($pages as $page) {
            $entries[] = [
                'loc'        => $baseUrl . '/' . $page->slug,
                'lastmod'    => $page->updated_at->toDateString(),
                'changefreq' => 'monthly',
                'priority'   => '0.8',
                'type'       => 'page',
            ];
        }

        // ── Published blog posts ──────────────────────────────────────────────
        $posts = BlogPost::where('status', 'published')
                         ->select('slug', 'updated_at')
                         ->orderBy('updated_at', 'desc')
                         ->get();

        foreach ($posts as $post) {
            $entries[] = [
                'loc'        => $baseUrl . '/blog/' . $post->slug,
                'lastmod'    => $post->updated_at->toDateString(),
                'changefreq' => 'weekly',
                'priority'   => '0.7',
                'type'       => 'blog',
            ];
        }

        // ── Published events ──────────────────────────────────────────────────
        $events = Event::where('status', 'published')
                       ->select('slug', 'updated_at')
                       ->orderBy('updated_at', 'desc')
                       ->get();

        foreach ($events as $event) {
            $entries[] = [
                'loc'        => $baseUrl . '/events/' . $event->slug,
                'lastmod'    => $event->updated_at->toDateString(),
                'changefreq' => 'weekly',
                'priority'   => '0.7',
                'type'       => 'event',
            ];
        }

        return $entries;
    }
}
