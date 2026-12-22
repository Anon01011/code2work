<?php

namespace App\Http\Controllers;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AdminBlogController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $categoryFilter = trim((string) $request->input('category', ''));
        $statusFilter = trim((string) $request->input('status', ''));

        $posts = BlogPost::with('blogCategory:id,name,slug')
            ->when($search !== '', function ($q) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $q->where(function ($sub) use ($like) {
                    $sub->where('title', 'like', "%{$like}%")
                        ->orWhere('excerpt', 'like', "%{$like}%")
                        ->orWhere('author_name', 'like', "%{$like}%")
                        ->orWhere('tags', 'like', "%{$like}%");
                });
            })
            ->when($categoryFilter !== '', fn ($q) => $q->where('category', $categoryFilter))
            ->when(in_array($statusFilter, ['published', 'draft'], true), fn ($q) => $q->where('status', $statusFilter))
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->orderByDesc('created_at')
            ->get();

        $categories = BlogCategory::orderBy('name')->get();

        $stats = [
            'total' => BlogPost::count(),
            'published' => BlogPost::where('status', 'published')->count(),
            'drafts' => BlogPost::where('status', 'draft')->count(),
            'featured' => BlogPost::where('is_featured', true)->count(),
            'categories' => $categories->count(),
        ];

        return Inertia::render('Admin/BlogList', [
            'posts' => $posts,
            'categories' => $categories,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'category' => $categoryFilter,
                'status' => $statusFilter,
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/BlogForm', [
            'post' => null,
            'isEdit' => false,
            'categories' => BlogCategory::where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePost($request);
        [$categoryId, $categoryName] = $this->resolveCategory($validated);

        $slug = $this->uniquePostSlug($validated['slug'] ?? $validated['title']);

        $coverPath = $this->resolveCoverImage(
            $request->file('cover_image_file'),
            $validated['cover_image'] ?? null
        );

        BlogPost::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'blog_category_id' => $categoryId,
            'category' => $categoryName,
            'tags' => $this->normalizeTags($validated['tags'] ?? null),
            'excerpt' => $validated['excerpt'],
            'content' => $validated['content'],
            'author_name' => $validated['author_name'],
            'author_role' => $validated['author_role'] ?? null,
            'cover_image' => $coverPath,
            'read_time' => $validated['read_time'],
            'is_featured' => $request->boolean('is_featured'),
            'status' => $validated['status'],
            'published_at' => $validated['status'] === 'published'
                ? ($validated['published_at'] ?? now())
                : null,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
        ]);

        return redirect()->route('admin.blog.index')->with('success', 'Blog post created successfully.');
    }

    public function edit(string $id)
    {
        $post = BlogPost::with('blogCategory:id,name,slug')->findOrFail(BlogPost::resolveOpaqueId($id));

        $categories = BlogCategory::where('is_active', true)
            ->when($post->blog_category_id, fn ($q) => $q->orWhere('id', $post->blog_category_id))
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/BlogForm', [
            'post' => $post,
            'isEdit' => true,
            'categories' => $categories,
        ]);
    }

    public function update(Request $request, string $id)
    {
        $post = BlogPost::findByRouteKeyOrFail($id);

        $validated = $this->validatePost($request, $post);
        [$categoryId, $categoryName] = $this->resolveCategory($validated, $post->blog_category_id);

        $slug = ! empty($validated['slug'])
            ? $this->uniquePostSlug($validated['slug'], $post->id)
            : $post->slug;

        $coverPath = $this->resolveCoverImage(
            $request->file('cover_image_file'),
            array_key_exists('cover_image', $validated) ? $validated['cover_image'] : $post->cover_image,
            $post->cover_image
        );

        $publishedAt = $post->published_at;
        if ($validated['status'] === 'published') {
            $publishedAt = $validated['published_at'] ?? $post->published_at ?? now();
        } elseif ($validated['status'] === 'draft' && array_key_exists('published_at', $validated) && empty($validated['published_at'])) {
            $publishedAt = null;
        }

        $post->update([
            'title' => $validated['title'],
            'slug' => $slug,
            'blog_category_id' => $categoryId,
            'category' => $categoryName,
            'tags' => $this->normalizeTags($validated['tags'] ?? null),
            'excerpt' => $validated['excerpt'],
            'content' => $validated['content'],
            'author_name' => $validated['author_name'],
            'author_role' => $validated['author_role'] ?? null,
            'cover_image' => $coverPath,
            'read_time' => $validated['read_time'],
            'is_featured' => $request->boolean('is_featured'),
            'status' => $validated['status'],
            'published_at' => $publishedAt,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
        ]);

        return redirect()->route('admin.blog.index')->with('success', 'Blog post updated successfully.');
    }

    public function destroy(string $id)
    {
        $post = BlogPost::findByRouteKeyOrFail($id);
        $title = $post->title;
        $this->deleteLocalBlogImage($post->cover_image);
        $post->delete();

        \App\Services\AdminAuditService::log(
            'blog.deleted',
            "Deleted blog post '{$title}'.",
            'blog_post',
            $id,
            $title
        );

        return redirect()->route('admin.blog.index')->with('success', 'Blog post deleted.');
    }

    // ── Blog Categories Management ─────────────────────────────────────────

    public function categories()
    {
        $categories = BlogCategory::withCount('posts')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/BlogCategories', [
            'categories' => $categories,
        ]);
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string|max:500',
            'is_active' => 'sometimes|boolean',
        ]);

        $name = trim($validated['name']);
        $exists = BlogCategory::whereRaw('LOWER(TRIM(name)) = ?', [Str::lower($name)])->exists();
        if ($exists) {
            throw ValidationException::withMessages([
                'name' => ['A blog category with this name already exists.'],
            ]);
        }

        $category = BlogCategory::create([
            'name' => $name,
            'slug' => $this->uniqueCategorySlug($name),
            'description' => trim((string) ($validated['description'] ?? '')) ?: null,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : true,
        ]);

        if ($request->expectsJson() || $request->wantsJson()) {
            return response()->json([
                'category' => $category,
                'message' => 'Blog category created successfully.',
            ], 201);
        }

        return redirect()->back()->with('success', 'Blog category created successfully.');
    }

    public function updateCategory(Request $request, string $id)
    {
        $category = BlogCategory::findByRouteKeyOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string|max:500',
            'is_active' => 'sometimes|boolean',
        ]);

        $name = trim($validated['name']);
        $exists = BlogCategory::whereRaw('LOWER(TRIM(name)) = ?', [Str::lower($name)])
            ->where('id', '!=', $category->id)
            ->exists();
        if ($exists) {
            throw ValidationException::withMessages([
                'name' => ['A blog category with this name already exists.'],
            ]);
        }

        $oldName = $category->name;

        $category->update([
            'name' => $name,
            'slug' => $oldName !== $name ? $this->uniqueCategorySlug($name, $category->id) : $category->slug,
            'description' => trim((string) ($validated['description'] ?? '')) ?: null,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : $category->is_active,
        ]);

        BlogPost::where('blog_category_id', $category->id)->update(['category' => $name]);

        return redirect()->back()->with('success', 'Blog category updated.');
    }

    public function destroyCategory(string $id)
    {
        $category = BlogCategory::findByRouteKeyOrFail($id);
        BlogPost::where('blog_category_id', $category->id)->update(['blog_category_id' => null]);
        $category->delete();

        return redirect()->back()->with('success', 'Blog category deleted.');
    }

    // ── Helpers ────────────────────────────────────────────────────────────

    private function validatePost(Request $request, ?BlogPost $existing = null): array
    {
        return $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
            'blog_category_id' => 'nullable|integer|exists:blog_categories,id',
            'category' => 'required_without:blog_category_id|nullable|string|max:100',
            'tags' => 'nullable|string|max:500',
            'excerpt' => 'required|string|max:1000',
            'content' => 'required|string|max:50000',
            'author_name' => 'required|string|max:150',
            'author_role' => 'nullable|string|max:150',
            'cover_image' => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/|https?:\/\/)/i'],
            'cover_image_file' => 'nullable|file|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            'read_time' => 'required|integer|min:1|max:60',
            'is_featured' => 'sometimes|boolean',
            'status' => 'required|in:published,draft',
            'published_at' => 'nullable|date',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
        ]);
    }

    private function resolveCategory(array $validated, ?int $fallbackId = null): array
    {
        if (! empty($validated['blog_category_id'])) {
            $category = BlogCategory::find($validated['blog_category_id']);
            if ($category) {
                return [$category->id, $category->name];
            }
        }

        $name = trim((string) ($validated['category'] ?? ''));
        if ($name !== '') {
            $existing = BlogCategory::whereRaw('LOWER(TRIM(name)) = ?', [Str::lower($name)])->first();
            if ($existing) {
                return [$existing->id, $existing->name];
            }

            $created = BlogCategory::create([
                'name' => $name,
                'slug' => $this->uniqueCategorySlug($name),
                'is_active' => true,
            ]);

            return [$created->id, $created->name];
        }

        return [$fallbackId, 'Engineering'];
    }

    private function resolveCoverImage(?UploadedFile $file, ?string $submittedUrl, ?string $previousUrl = null): ?string
    {
        if ($file) {
            $directory = public_path('uploads/blog');
            if (! File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            $extension = Str::lower($file->extension() ?: $file->getClientOriginalExtension() ?: 'jpg');
            if (! in_array($extension, ['jpeg', 'jpg', 'png', 'gif', 'webp'], true)) {
                $extension = 'jpg';
            }

            $filename = bin2hex(random_bytes(16)) . '.' . $extension;
            $file->move($directory, $filename);

            if ($previousUrl && $previousUrl !== '/uploads/blog/' . $filename) {
                $this->deleteLocalBlogImage($previousUrl);
            }

            return '/uploads/blog/' . $filename;
        }

        $cleanedUrl = trim((string) ($submittedUrl ?? ''));
        if ($cleanedUrl === '') {
            if ($previousUrl) {
                $this->deleteLocalBlogImage($previousUrl);
            }
            return null;
        }

        if ($previousUrl && $previousUrl !== $cleanedUrl) {
            $this->deleteLocalBlogImage($previousUrl);
        }

        return $cleanedUrl;
    }

    private function deleteLocalBlogImage(?string $url): void
    {
        if (! $url || ! Str::startsWith($url, '/uploads/blog/')) {
            return;
        }

        $filename = basename($url);
        if ($filename === '' || $filename === '.' || $filename === '..') {
            return;
        }

        $fullPath = public_path('uploads/blog/' . $filename);
        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }
    }

    private function uniquePostSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'blog-post';
        $slug = $base;
        $counter = 2;

        while (
            BlogPost::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function uniqueCategorySlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'category';
        $slug = $base;
        $counter = 2;

        while (
            BlogCategory::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function normalizeTags(?string $tags): ?string
    {
        if ($tags === null) {
            return null;
        }

        $parts = collect(explode(',', $tags))
            ->map(fn ($t) => trim($t))
            ->filter()
            ->unique(fn ($t) => Str::lower($t))
            ->values();

        return $parts->isEmpty() ? null : $parts->implode(', ');
    }
}
