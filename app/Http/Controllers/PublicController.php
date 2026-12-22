<?php

namespace App\Http\Controllers;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\Certificate;
use App\Models\ContactInquiry;
use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Event;
use App\Models\Instructor;
use App\Models\LearningMaterial;
use App\Models\NewsletterSubscriber;
use App\Models\Page;
use App\Models\Setting;
use App\Services\InquiryNotificationService;
use App\Support\LegalPages;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PublicController extends Controller
{
    /**
     * Display the CODE2WORK home page.
     */
    public function home()
    {
        $page = $this->localizePage(
            Page::where('slug', 'home')->where('status', 'published')->first()
                ?? Page::where('slug', 'home')->firstOrFail()
        );

        $featuredEvents = Event::where('status', 'published')
            ->where('event_date', '>=', now()->toDateString())
            ->orderBy('event_date', 'asc')
            ->take(3)
            ->get();

        $latestPosts = BlogPost::where('status', 'published')
            ->orderByDesc('published_at')
            ->take(3)
            ->get();

        $courses = Course::with('instructor:id,name,title,company,specialties,bio,avatar_url,linkedin_url,github_url')
            ->where('status', 'published')
            ->orderBy('id')
            ->get();

        $instructors = Instructor::where('is_active', true)
            ->orderBy('id')
            ->get(['id', 'name', 'title', 'company', 'specialties', 'bio', 'avatar_url', 'linkedin_url', 'github_url']);

        $lmsStats = [
            'courses_count' => $courses->count(),
            'lessons_count' => CourseLesson::where('is_published', true)->count(),
            'instructors_count' => $instructors->count(),
            'materials_count' => LearningMaterial::count(),
            'certificates_count' => Certificate::count(),
        ];

        return Inertia::render('Public/Home', [
            'page' => $page,
            'featuredEvents' => $featuredEvents,
            'latestPosts' => $latestPosts,
            'courses' => $courses,
            'instructors' => $instructors,
            'materials' => LearningMaterial::with('course:id,title,slug')->orderBy('id')->get([
                'id', 'course_id', 'title', 'topic', 'type', 'delivery_mode', 'duration_minutes', 'description',
            ]),
            'lmsStats' => $lmsStats,
        ]);
    }

    /**
     * Programs overview and individual program pages.
     * Supports both seeded CMS program pages and dynamically created published Courses.
     */
    public function programs(?string $slug = null)
    {
        $courses = Course::with('instructor:id,name,title,company,specialties,bio,avatar_url,linkedin_url,github_url')
            ->where('status', 'published')
            ->orderBy('id')
            ->get();

        $selectedCourse = $slug ? $courses->firstWhere('slug', $slug) : null;
        $pageSlug = $slug ? "programs/{$slug}" : 'programs';
        $page = $this->localizePage(Page::where('slug', $pageSlug)->where('status', 'published')->first());

        if (! $page && $slug && $selectedCourse) {
            $siteName = Setting::siteName();
            $page = [
                'title' => $selectedCourse->title,
                'slug' => $pageSlug,
                'meta_title' => "{$selectedCourse->title} | {$siteName}",
                'meta_description' => $selectedCourse->description,
                'meta_keywords' => "{$siteName}, {$selectedCourse->category}, {$selectedCourse->title}",
                'blocks' => [
                    [
                        'id' => "dyn-prog-hero-{$selectedCourse->id}",
                        'type' => 'hero',
                        'data' => [
                            'badge' => strtoupper($selectedCourse->category ?: 'CAREER TRACK'),
                            'title' => $selectedCourse->title,
                            'subtitle' => $selectedCourse->description,
                            'cta_text' => 'Enroll & Pay Tuition',
                            'cta_url' => "/checkout/course/{$selectedCourse->slug}",
                            'secondary_cta_text' => 'Request Syllabus Details',
                            'secondary_cta_url' => '/contact',
                            'styles' => [
                                'bg_color' => '#ffffff',
                                'bg_image' => $selectedCourse->thumbnail ?: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1400&q=80',
                                'bg_image_opacity' => 24,
                                'bg_overlay_color' => '#ffffff',
                                'bg_overlay_opacity' => 84,
                                'text_color' => '#0f172a',
                                'padding_top' => 96,
                                'padding_bottom' => 96,
                                'align' => 'center',
                            ],
                        ],
                    ],
                    [
                        'id' => "dyn-prog-spotlight-{$selectedCourse->id}",
                        'type' => 'program_spotlight',
                        'data' => [
                            'course_slug' => $selectedCourse->slug,
                            'badge' => 'COURSE CURRICULUM & COHORT DETAILS',
                            'styles' => ['bg_color' => 'transparent', 'padding_top' => 70, 'padding_bottom' => 70],
                        ],
                    ],
                ],
            ];
        } elseif (! $page) {
            abort(404);
        }

        return Inertia::render('Public/Programs', [
            'page' => $page,
            'courses' => $courses,
            'selectedCourse' => $selectedCourse,
            'sectionSlug' => $slug,
            ...$this->sharedContentProps(includeCourses: false),
        ]);
    }

    /**
     * Learning Experience pages (overview, how-it-works, live-projects, hybrid-learning, mentors).
     */
    public function learningExperience(?string $slug = null)
    {
        $pageSlug = $slug ? "learning-experience/{$slug}" : 'learning-experience';
        $page = $this->localizePage(Page::where('slug', $pageSlug)->where('status', 'published')->firstOrFail());

        return Inertia::render('Public/DynamicPage', [
            'page' => $page,
            'section' => 'learning-experience',
            'sectionSlug' => $slug,
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Career Support pages (overview, career-preparation, resume-building, student-success-stories).
     */
    public function careerSupport(?string $slug = null)
    {
        $pageSlug = $slug ? "career-support/{$slug}" : 'career-support';
        $page = $this->localizePage(Page::where('slug', $pageSlug)->where('status', 'published')->firstOrFail());

        return Inertia::render('Public/DynamicPage', [
            'page' => $page,
            'section' => 'career-support',
            'sectionSlug' => $slug,
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Learning Resources hub & language/track guides (python, javascript, react, java, sql, data-science).
     */
    public function learningResources(?string $slug = null)
    {
        $pageSlug = $slug ? "learning-resources/{$slug}" : 'learning-resources';
        $page = $this->localizePage(Page::where('slug', $pageSlug)->where('status', 'published')->firstOrFail());

        $topicMap = [
            'python' => 'Python',
            'javascript' => 'JavaScript',
            'react' => 'React',
            'java' => 'Java',
            'sql' => 'SQL',
            'data-science' => 'Data Science',
        ];

        $topic = $slug ? ($topicMap[$slug] ?? null) : null;
        if ($slug && $topic === null) {
            $topic = collect(Setting::materialTopics())
                ->first(fn ($t) => Str::slug($t) === $slug);
        }
        $materials = LearningMaterial::when($topic, fn ($q) => $q->where('topic', $topic))
            ->orderBy('id')
            ->get(['id', 'course_id', 'title', 'topic', 'type', 'delivery_mode', 'duration_minutes', 'description']);

        return Inertia::render('Public/LearningResources', [
            'page' => $page,
            'materials' => $materials,
            'activeTopic' => $topic,
            'sectionSlug' => $slug,
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Pricing & Scholarships page.
     */
    public function pricingScholarships()
    {
        $page = $this->localizePage(Page::where('slug', 'pricing-scholarships')->where('status', 'published')->firstOrFail());

        return Inertia::render('Public/DynamicPage', [
            'page' => $page,
            'section' => 'pricing-scholarships',
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Display the about us page.
     */
    public function about()
    {
        $page = $this->localizePage(Page::where('slug', 'about')->where('status', 'published')->firstOrFail());

        return Inertia::render('Public/About', [
            'page' => $page,
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Blog listing page with search & category filtering.
     */
    public function blog(Request $request)
    {
        $page = $this->localizePage(Page::where('slug', 'blog')->where('status', 'published')->first());
        $search = trim((string) $request->input('search', ''));
        $category = trim((string) $request->input('category', ''));

        $perPage = max(3, min(50, (int) Setting::getValue('items_per_page', '9')));

        $posts = BlogPost::with('blogCategory:id,name,slug')
            ->where('status', 'published')
            ->when($search !== '', function ($query) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $query->where(function ($q) use ($like) {
                    $q->where('title', 'like', "%{$like}%")
                      ->orWhere('excerpt', 'like', "%{$like}%")
                      ->orWhere('tags', 'like', "%{$like}%")
                      ->orWhere('content', 'like', "%{$like}%");
                });
            })
            ->when($category !== '', fn ($query) => $query->where('category', $category))
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->paginate($perPage)
            ->withQueryString();

        $featuredPost = ($search === '' && $category === '' && $posts->currentPage() === 1)
            ? BlogPost::with('blogCategory:id,name,slug')
                ->where('status', 'published')
                ->orderByDesc('is_featured')
                ->orderByDesc('published_at')
                ->first()
            : null;

        $categoryNames = BlogCategory::where('is_active', true)->orderBy('name')->pluck('name');
        $postCategoryNames = BlogPost::where('status', 'published')
            ->whereNotNull('category')
            ->where('category', '!=', '')
            ->distinct()
            ->pluck('category');

        $categories = $categoryNames->merge($postCategoryNames)
            ->map(fn ($name) => trim((string) $name))
            ->filter()
            ->unique()
            ->values();

        return Inertia::render('Public/Blog', [
            'page' => $page,
            'posts' => $posts,
            'featuredPost' => $featuredPost,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category' => $category,
            ],
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Single blog post view.
     */
    public function blogDetail(string $slug)
    {
        $post = BlogPost::with('blogCategory:id,name,slug')
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        $relatedPosts = BlogPost::where('status', 'published')
            ->where('id', '!=', $post->id)
            ->orderByRaw('CASE WHEN category = ? THEN 0 ELSE 1 END', [$post->category])
            ->orderByDesc('published_at')
            ->take(3)
            ->get();

        return Inertia::render('Public/BlogDetail', [
            'post' => $post,
            'relatedPosts' => $relatedPosts,
        ]);
    }

    /**
     * Display the contact page.
     */
    public function contact()
    {
        $page = $this->localizePage(Page::where('slug', 'contact')->where('status', 'published')->firstOrFail());

        return Inertia::render('Public/Contact', [
            'page' => $page,
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Handle contact form submission.
     */
    public function submitInquiry(Request $request, InquiryNotificationService $notifier)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:40',
            'course_id' => ['nullable', 'integer', Rule::exists('courses', 'id')->where('status', 'published')],
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        $inquiry = ContactInquiry::create([
            'name' => $validated['name'],
            'email' => strtolower(trim($validated['email'])),
            'phone' => $validated['phone'] ?? null,
            'course_id' => $validated['course_id'] ?? null,
            'subject' => $validated['subject'],
            'message' => $validated['message'],
        ]);

        $notifier->notifyAdmin($inquiry);

        return back()->with('success', 'Thank you for submitting your course inquiry! Our admissions team has received your email notification and will assist with your enrollment.');
    }

    /**
     * Handle newsletter subscription.
     */
    public function subscribeNewsletter(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|max:255',
        ]);

        NewsletterSubscriber::firstOrCreate(
            ['email' => strtolower($validated['email'])],
            ['subscribed_at' => now()]
        );

        $siteName = Setting::siteName();

        return back()->with('success', "Subscribed! You will receive {$siteName} cohort updates and free tech guides.");
    }

    /**
     * Display workshops & community events list page.
     */
    public function events(Request $request)
    {
        $page = $this->localizePage(Page::where('slug', 'events')->where('status', 'published')->firstOrFail());

        $search = trim((string) $request->input('search', ''));
        $eventType = trim((string) $request->input('event_type', 'all'));
        $mode = trim((string) $request->input('mode', 'all'));
        $timeframe = trim((string) $request->input('timeframe', 'all'));
        $today = now()->toDateString();

        $perPage = max(3, min(50, (int) Setting::getValue('items_per_page', '9')));

        $events = Event::where('status', 'published')
            ->when($search !== '', function ($query) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $query->where(function ($q) use ($like) {
                    $q->where('title', 'like', "%{$like}%")
                        ->orWhere('description', 'like', "%{$like}%")
                        ->orWhere('location', 'like', "%{$like}%")
                        ->orWhere('speaker_name', 'like', "%{$like}%");
                });
            })
            ->when($eventType !== '' && $eventType !== 'all', fn ($q) => $q->where('event_type', $eventType))
            ->when($mode !== '' && $mode !== 'all', fn ($q) => $q->where('mode', $mode))
            ->when($timeframe === 'upcoming', fn ($q) => $q->where('event_date', '>=', $today))
            ->when($timeframe === 'past', fn ($q) => $q->where('event_date', '<', $today))
            ->orderByRaw('CASE WHEN event_date >= ? THEN 0 ELSE 1 END', [$today])
            ->orderBy('event_date', 'asc')
            ->paginate($perPage)
            ->withQueryString();

        $isUnfilteredFirstPage = $search === '' && $eventType === 'all' && $mode === 'all' && $timeframe === 'all' && $events->currentPage() === 1;
        $featuredEvent = $isUnfilteredFirstPage
            ? Event::where('status', 'published')
                ->where('event_date', '>=', $today)
                ->orderByDesc('is_featured')
                ->orderBy('event_date', 'asc')
                ->first()
            : null;

        return Inertia::render('Public/Events', [
            'page' => $page,
            'events' => $events,
            'featuredEvent' => $featuredEvent,
            'eventStats' => [
                'total' => Event::where('status', 'published')->count(),
                'upcoming' => Event::where('status', 'published')->where('event_date', '>=', $today)->count(),
                'freeCount' => Event::where('status', 'published')->where('price', '<=', 0)->count(),
            ],
            'filters' => [
                'search' => $search,
                'event_type' => $eventType,
                'mode' => $mode,
                'timeframe' => $timeframe,
            ],
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Display workshop/event detail page.
     */
    public function eventDetail($slug)
    {
        $event = Event::where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        $rsvpCount = ContactInquiry::where('subject', "[Workshop RSVP] {$event->title}")->count();
        $relatedEvents = Event::where('status', 'published')
            ->where('id', '!=', $event->id)
            ->orderBy('event_date', 'asc')
            ->take(3)
            ->get();

        return Inertia::render('Public/EventDetail', [
            'event' => $event,
            'rsvpCount' => $rsvpCount,
            'relatedEvents' => $relatedEvents,
        ]);
    }

    /**
     * Persist workshop/event seat reservation into ContactInquiry.
     */
    public function registerEvent(Request $request, string $slug)
    {
        $event = Event::where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        if (! ($event->registration_enabled ?? true)) {
            return back()->withErrors([
                'name' => 'Registration for this workshop is currently closed.',
            ]);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:50',
            'tickets' => 'required|integer|min:1|max:10',
            'notes' => 'nullable|string|max:2000',
        ]);

        $messageBody = "Event/Workshop RSVP: {$event->title}\n"
            . "Seats Requested: {$validated['tickets']}\n"
            . 'Phone: ' . ($validated['phone'] ?: 'Not provided') . "\n"
            . 'Notes: ' . ($validated['notes'] ?: 'None');

        ContactInquiry::create([
            'name' => $validated['name'],
            'email' => strtolower(trim($validated['email'])),
            'subject' => "[Workshop RSVP] {$event->title}",
            'message' => $messageBody,
        ]);

        return back()->with('success', "Your seat reservation for \"{$event->title}\" has been confirmed!");
    }

    /**
     * Display a dynamic page by its slug (supports single or nested slugs).
     * Only published pages are accessible publicly — drafts return 404.
     */
    public function dynamicPage($slug)
    {
        $cleanSlug = trim((string) $slug, '/');
        $customAdminSlug = trim((string) Setting::getValue('custom_admin_slug', ''), '/');
        if ($customAdminSlug !== '' && $customAdminSlug !== 'admin' && hash_equals($customAdminSlug, $cleanSlug)) {
            return Auth::check() && Auth::user()?->is_admin
                ? redirect()->route('admin.dashboard')
                : redirect("/{$customAdminSlug}/login");
        }

        if (LegalPages::isLegalSlug($cleanSlug)) {
            if (! LegalPages::isEnabled($cleanSlug)) {
                abort(404);
            }
            $cleanSlug = LegalPages::canonicalSlug($cleanSlug);
        }

        $page = $this->localizePage(
            Page::where('slug', $cleanSlug)
                ->where('status', 'published')
                ->firstOrFail()
        );

        return Inertia::render('Public/DynamicPage', [
            'page' => $page,
            ...$this->sharedContentProps(),
        ]);
    }

    /**
     * Shared published LMS courses, blog posts, and workshops so CMS blocks render live DB items on any page.
     */
    private function sharedContentProps(bool $includeCourses = true): array
    {
        $props = [
            'latestPosts' => BlogPost::where('status', 'published')
                ->orderByDesc('published_at')
                ->take(6)
                ->get(),
            'featuredEvents' => Event::where('status', 'published')
                ->where('event_date', '>=', now()->toDateString())
                ->orderBy('event_date', 'asc')
                ->take(3)
                ->get(),
        ];

        if ($includeCourses) {
            $props['courses'] = Course::with('instructor:id,name,title,company,specialties,bio,avatar_url,linkedin_url,github_url')
                ->where('status', 'published')
                ->orderBy('id')
                ->get();
        }
        $props['instructors'] = Instructor::where('is_active', true)
            ->orderBy('id')
            ->get(['id', 'name', 'title', 'company', 'specialties', 'bio', 'avatar_url', 'linkedin_url', 'github_url']);
        $props['materials'] = LearningMaterial::with('course:id,title,slug')
            ->orderBy('id')
            ->get(['id', 'course_id', 'title', 'topic', 'type', 'delivery_mode', 'duration_minutes', 'description']);

        return $props;
    }

    /**
     * Resolve dynamic {site_name}, {contact_email}, and {year} tokens on CMS page copies in memory.
     */
    private function localizePage(?Page $page): ?Page
    {
        if (! $page) {
            return null;
        }

        $siteName = Setting::siteName();
        $contactEmail = trim((string) Setting::getValue('contact_email', 'admissions@example.com')) ?: 'admissions@example.com';
        $year = date('Y');

        $replaceTokens = static function (mixed $val) use (&$replaceTokens, $siteName, $contactEmail, $year): mixed {
            if (is_string($val)) {
                return str_ireplace(
                    ['{site_name}', '{contact_email}', '{year}'],
                    [$siteName, $contactEmail, $year],
                    $val
                );
            }
            if (is_array($val)) {
                foreach ($val as $k => $v) {
                    $val[$k] = $replaceTokens($v);
                }
            }

            return $val;
        };

        $clone = $page->replicate(['id']);
        $clone->id = $page->id;
        $clone->title = $replaceTokens($page->title);
        $clone->meta_title = $replaceTokens($page->meta_title);
        $clone->meta_description = $replaceTokens($page->meta_description);
        $clone->meta_keywords = $replaceTokens($page->meta_keywords);
        $clone->blocks = $replaceTokens($page->blocks ?: []);
        $clone->exists = true;

        return $clone;
    }
}
