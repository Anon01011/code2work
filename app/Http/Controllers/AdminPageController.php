<?php

namespace App\Http\Controllers;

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
        $pages = Page::select('id', 'title', 'slug', 'meta_title', 'meta_description', 'meta_keywords', 'updated_at')->get();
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
            'slug' => 'required|string|max:255|unique:pages,slug',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
            'meta_keywords' => 'nullable|string|max:500',
        ]);

        // Auto format slug to URL friendly format
        $validated['slug'] = Str::slug($validated['slug']);
        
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

        return Inertia::render('Admin/PageEdit', [
            'page' => $page,
            'headerPageId' => $headerPage ? $headerPage->id : null,
            'footerPageId' => $footerPage ? $footerPage->id : null,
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
        if (!in_array($page->slug, ['home', 'about', 'contact', 'events', 'header', 'footer'])) {
            $rules['slug'] = 'required|string|max:255|unique:pages,slug,' . $id;
        }

        $validated = $request->validate($rules);

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        if ($request->boolean('is_draft')) {
            $validated['status'] = 'draft';
            $validated['draft_blocks'] = $validated['blocks'];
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
     * Remove the specified page from storage (soft delete).
     */
    public function destroy($id)
    {
        $page = Page::findOrFail($id);

        // Protect core system pages
        if (in_array($page->slug, ['home', 'about', 'contact', 'events', 'header', 'footer'])) {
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
