<?php

namespace App\Http\Controllers;

use App\Models\Page;
use App\Models\Event;
use App\Models\ContactInquiry;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PublicController extends Controller
{
    /**
     * Display the home page.
     */
    public function home()
    {
        $page = Page::where('slug', 'home')->firstOrFail();
        
        // Fetch 3 upcoming published events for the homepage showcase
        $featuredEvents = Event::where('status', 'published')
            ->where('event_date', '>=', now())
            ->orderBy('event_date', 'asc')
            ->take(3)
            ->get();

        return Inertia::render('Public/Home', [
            'page' => $page,
            'featuredEvents' => $featuredEvents
        ]);
    }

    /**
     * Display the about us page.
     */
    public function about()
    {
        $page = Page::where('slug', 'about')->firstOrFail();

        return Inertia::render('Public/About', [
            'page' => $page
        ]);
    }

    /**
     * Display the contact page.
     */
    public function contact()
    {
        $page = Page::where('slug', 'contact')->firstOrFail();

        return Inertia::render('Public/Contact', [
            'page' => $page
        ]);
    }

    /**
     * Handle contact form submission.
     */
    public function submitInquiry(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        ContactInquiry::create($validated);

        return back()->with('success', 'Thank you for reaching out! We will contact you shortly.');
    }

    /**
     * Display the events list page.
     */
    public function events(Request $request)
    {
        $page = Page::where('slug', 'events')->firstOrFail();
        
        // Filter events by search query if present
        $search = $request->input('search');
        
        $events = Event::where('status', 'published')
            ->when($search, function ($query, $search) {
                $query->where(function($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%")
                      ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->orderBy('event_date', 'asc')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Public/Events', [
            'page' => $page,
            'events' => $events,
            'filters' => $request->only(['search'])
        ]);
    }

    /**
     * Display event detail page.
     */
    public function eventDetail($slug)
    {
        $event = Event::where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        return Inertia::render('Public/EventDetail', [
            'event' => $event
        ]);
    }

    /**
     * Display a dynamic page by its slug.
     * Only published pages are accessible publicly — drafts return 404.
     */
    public function dynamicPage($slug)
    {
        $page = Page::where('slug', $slug)
            ->where('status', 'published') // only published pages are public
            ->firstOrFail();

        return Inertia::render('Public/DynamicPage', [
            'page' => $page
        ]);
    }
}
