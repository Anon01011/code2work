<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Event;
use App\Models\Instructor;
use App\Models\LearningMaterial;
use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminPageController extends Controller
{
    /**
     * Display a listing of editable pages and trashed pages.
     */
    public function index()
    {
        $pages = Page::select('id', 'title', 'slug', 'status', 'blocks', 'meta_title', 'meta_description', 'meta_keywords', 'updated_at')
            ->orderBy('id')
            ->get()
            ->map(function ($p) {
                return [
                    'id' => $p->id,
                    'title' => $p->title,
                    'slug' => $p->slug,
                    'status' => $p->status ?? 'published',
                    'blocks_count' => is_array($p->blocks) ? count($p->blocks) : 0,
                    'meta_title' => $p->meta_title,
                    'meta_description' => $p->meta_description,
                    'meta_keywords' => $p->meta_keywords,
                    'updated_at' => $p->updated_at,
                ];
            });

        $trashedPages = Page::onlyTrashed()->select('id', 'title', 'slug', 'deleted_at')->get();

        return Inertia::render('Admin/PagesList', [
            'pages' => $pages,
            'trashedPages' => $trashedPages
        ]);
    }

    /**
     * Show the form for creating a new page.
     */
    public function create()
    {
        return Inertia::render('Admin/PageCreate');
    }

    /**
     * Store a newly created page in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => ['required', 'string', 'max:255', 'unique:pages,slug', 'regex:/^[a-z0-9\-\/]+$/i'],
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
            'meta_keywords' => 'nullable|string|max:500',
        ]);

        // Format each segment of the slug (supports nested routes like programs/full-stack-development)
        $segments = array_filter(array_map(fn ($seg) => Str::slug($seg), explode('/', $validated['slug'])));
        $validated['slug'] = implode('/', $segments);

        $reservedPrefixes = ['admin', 'student', 'login', 'logout', 'register', 'api', 'blog', 'events', 'password', 'verify-email', 'confirm-password'];
        if (empty($validated['slug']) || in_array(explode('/', $validated['slug'])[0], $reservedPrefixes, true)) {
            return back()->withErrors(['slug' => 'This slug uses a reserved system path or is invalid.']);
        }
        
        // Check uniqueness again after slugifying
        $exists = Page::where('slug', $validated['slug'])->exists();
        if ($exists) {
            return back()->withErrors(['slug' => 'The slug has already been taken after formatting.']);
        }

        // Initialize with default empty blocks layout
        $validated['blocks'] = [];

        $page = Page::create($validated);

        return redirect()->route('admin.pages.edit', $page->id)
            ->with('success', 'Page created successfully! Build your custom layouts using the Elementor builder.');
    }

    /**
     * Show the form for editing the specified page.
     */
    public function edit($id)
    {
        $page = Page::findOrFail($id);
        $headerPage = Page::where('slug', 'header')->first();
        $footerPage = Page::where('slug', 'footer')->first();
        $selectedCourse = str_starts_with($page->slug, 'programs/')
            ? Course::with('instructor:id,name,title,company,specialties,bio,avatar_url,linkedin_url,github_url')
                ->where('slug', basename($page->slug))
                ->first()
            : null;

        $publishedCourses = Course::with('instructor:id,name,title,company,avatar_url')->where('status', 'published')->orderBy('id')->get();
        $activeInstructors = Instructor::where('is_active', true)->orderBy('id')->get(['id', 'name', 'title', 'company', 'specialties', 'bio', 'avatar_url', 'linkedin_url', 'github_url']);

        return Inertia::render('Admin/PageEdit', [
            'page' => $page,
            'headerPageId' => $headerPage ? $headerPage->id : null,
            'footerPageId' => $footerPage ? $footerPage->id : null,
            'courses' => $publishedCourses,
            'instructors' => $activeInstructors,
            'latestPosts' => BlogPost::where('status', 'published')->orderByDesc('published_at')->take(6)->get(),
            'featuredEvents' => Event::where('status', 'published')->orderBy('event_date')->take(6)->get(),
            'materials' => LearningMaterial::with('course')->orderBy('id')->get(),
            'selectedCourse' => $selectedCourse,
            'lmsStats' => [
                'courses_count' => $publishedCourses->count(),
                'lessons_count' => CourseLesson::where('is_published', true)->count(),
                'instructors_count' => $activeInstructors->count(),
                'materials_count' => LearningMaterial::count(),
                'certificates_count' => Certificate::count(),
            ],
        ]);
    }

    /**
     * Update the specified page in storage.
     */
    public function update(Request $request, $id)
    {
        $page = Page::findOrFail($id);

        $rules = [
            'title' => 'required|string|max:255',
            'status' => 'nullable|string|in:published,draft',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
            'meta_keywords' => 'nullable|string|max:500',
            'hide_header' => 'nullable|boolean',
            'hide_footer' => 'nullable|boolean',
            'layout_mode' => 'nullable|string|max:100',
            'theme_accent' => 'nullable|string|max:50',
            'theme_text_color' => 'nullable|string|max:50',
            'wrapper_styles' => 'nullable|array',
            'blocks' => 'required|array',
        ];

        // Do not allow slug modification for core pages
        $coreSlugs = ['home', 'about', 'blog', 'contact', 'events', 'pricing-scholarships', 'programs', 'learning-experience', 'career-support', 'learning-resources', 'header', 'footer'];
        if (!in_array($page->slug, $coreSlugs)) {
            $rules['slug'] = ['required', 'string', 'max:255', 'regex:/^[a-z0-9\-\/]+$/i', 'unique:pages,slug,' . $id];
        }

        $validated = $request->validate($rules);

        if (isset($validated['slug'])) {
            $segments = array_filter(array_map(fn ($seg) => Str::slug($seg), explode('/', $validated['slug'])));
            $validated['slug'] = implode('/', $segments);
        }

        if (isset($validated['blocks'])) {
            $validated['blocks'] = $this->sanitizeBlocksPayload($validated['blocks']);
        }

        if ($request->boolean('is_draft')) {
            // Preserve live published blocks & status when saving a draft on an already-published page
            $validated['draft_blocks'] = $validated['blocks'];
            if ($page->status === 'published') {
                unset($validated['blocks'], $validated['status']);
            } else {
                $validated['status'] = 'draft';
            }
            $msg = "Draft saved successfully for '{$page->title}'!";
        } else {
            $validated['status'] = 'published';
            $validated['draft_blocks'] = null;
            $msg = "Page '{$page->title}' published live successfully!";
        }

        $page->update($validated);

        cache()->forget('header_blocks');
        cache()->forget('footer_blocks');
        cache()->forget('header_wrapper_styles');
        cache()->forget('footer_wrapper_styles');

        return back()->with('success', $msg);
    }

    /**
     * Recursively strip dangerous URI schemes (javascript:, vbscript:, data:text/html)
     * and CSS injection tokens from saved page builder blocks.
     */
    private function sanitizeBlocksPayload(array $blocks): array
    {
        $urlKeys = ['url', 'cta_url', 'secondary_cta_url', 'cta2_url', 'link', 'link_url', 'primary_cta_url', 'embed_url', 'upload_url', 'bg_video', 'image', 'image_url', 'bg_image', 'bg_overlay_image', 'logo_link'];

        $walker = function ($node) use (&$walker, $urlKeys) {
            if (! is_array($node)) {
                return $node;
            }
            foreach ($node as $key => $val) {
                if (is_array($val)) {
                    $node[$key] = $walker($val);
                } elseif (is_string($val) && in_array((string) $key, $urlKeys, true)) {
                    $trimmed = trim($val);
                    if (preg_match('/^\s*(javascript|vbscript)\s*:/i', $trimmed) || preg_match('/^\s*data\s*:\s*text\/html/i', $trimmed)) {
                        $node[$key] = '#';
                    } elseif (in_array((string) $key, ['bg_image', 'bg_overlay_image'], true)) {
                        $node[$key] = preg_replace('/[;"<>`]/', '', $trimmed);
                    }
                }
            }

            return $node;
        };

        return $walker($blocks);
    }



    /**
     * Remove the specified page from storage (soft delete).
     */
    public function destroy($id)
    {
        $page = Page::findOrFail($id);

        // Protect core system pages
        if (in_array($page->slug, ['home', 'about', 'blog', 'contact', 'events', 'pricing-scholarships', 'programs', 'learning-experience', 'career-support', 'learning-resources', 'header', 'footer'])) {
            return back()->with('error', 'Core system pages cannot be trashed.');
        }

        $page->delete();

        return redirect()->route('admin.pages.index')
            ->with('success', "Page '{$page->title}' moved to trash successfully.");
    }

    /**
     * Restore the specified soft-deleted page.
     */
    public function restore($id)
    {
        $page = Page::onlyTrashed()->findOrFail($id);
        $page->restore();

        return redirect()->route('admin.pages.index')
            ->with('success', "Page '{$page->title}' restored successfully.");
    }

    /**
     * Permanently delete the specified soft-deleted page.
     */
    public function forceDelete($id)
    {
        $page = Page::onlyTrashed()->findOrFail($id);
        $page->forceDelete();

        return redirect()->route('admin.pages.index')
            ->with('success', "Page '{$page->title}' permanently deleted.");
    }

    /**
     * Update only SEO meta fields for a page (lightweight, no block changes).
     */
    public function updateSeo(Request $request, $id)
    {
        $page = Page::findOrFail($id);

        $validated = $request->validate([
            'meta_title'       => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
            'meta_keywords'    => 'nullable|string|max:500',
        ]);

        $page->update($validated);

        return back()->with('success', "SEO settings for '{$page->title}' updated successfully.");
    }
}
