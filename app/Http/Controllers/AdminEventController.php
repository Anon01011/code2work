<?php

namespace App\Http\Controllers;

use App\Models\ContactInquiry;
use App\Models\Event;
use App\Services\AdminAuditService;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AdminEventController extends Controller
{
    /**
     * Display a listing of events.
     */
    public function index(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $status = trim((string) $request->input('status', 'all'));
        $eventType = trim((string) $request->input('event_type', 'all'));
        $timeframe = trim((string) $request->input('timeframe', 'all'));
        $today = now()->toDateString();

        $events = Event::query()
            ->when($search !== '', function ($q) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $q->where(function ($sub) use ($like) {
                    $sub->where('title', 'like', "%{$like}%")
                        ->orWhere('location', 'like', "%{$like}%")
                        ->orWhere('speaker_name', 'like', "%{$like}%")
                        ->orWhere('description', 'like', "%{$like}%");
                });
            })
            ->when(in_array($status, ['published', 'draft'], true), fn ($q) => $q->where('status', $status))
            ->when($eventType !== '' && $eventType !== 'all', fn ($q) => $q->where('event_type', $eventType))
            ->when($timeframe === 'upcoming', fn ($q) => $q->where('event_date', '>=', $today))
            ->when($timeframe === 'past', fn ($q) => $q->where('event_date', '<', $today))
            ->orderByDesc('is_featured')
            ->orderBy('event_date', 'desc')
            ->get();

        $rsvpCounts = ContactInquiry::where('subject', 'like', '[Workshop RSVP]%')
            ->pluck('subject')
            ->countBy(fn ($sub) => trim(Str::after((string) $sub, '[Workshop RSVP]')))
            ->all();

        $events->transform(function ($event) use ($rsvpCounts) {
            $event->rsvps_count = $rsvpCounts[$event->title] ?? 0;

            return $event;
        });

        $stats = [
            'total' => Event::count(),
            'published' => Event::where('status', 'published')->count(),
            'upcoming' => Event::where('event_date', '>=', $today)->count(),
            'featured' => Event::where('is_featured', true)->count(),
            'rsvps' => ContactInquiry::where('subject', 'like', '[Workshop RSVP]%')->count(),
        ];

        return Inertia::render('Admin/EventsList', [
            'events' => $events,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'event_type' => $eventType,
                'timeframe' => $timeframe,
            ],
        ]);
    }

    /**
     * Show the form for creating a new event.
     */
    public function create()
    {
        return Inertia::render('Admin/EventForm', [
            'event' => null,
            'isEdit' => false
        ]);
    }

    /**
     * Store a newly created event in storage.
     */
    public function store(Request $request)
    {
        $validated = $this->validateEventPayload($request);

        // Generate unique slug
        $slug = Str::slug($validated['title']);
        $count = Event::where('slug', 'like', $slug . '%')->count();
        $validated['slug'] = $count ? "{$slug}-" . ($count + 1) : $slug;

        // Handle Image Upload
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('events', 'public');
            $validated['image_path'] = '/storage/' . $path;
        }

        // Remove the temporary file field from model array
        unset($validated['image']);

        $event = Event::create($validated);

        AdminAuditService::log(
            'event.created',
            "Created event '{$event->title}' ({$event->status}).",
            'event',
            $event->route_key,
            $event->title
        );

        return redirect()->route('admin.events.index')
            ->with('success', 'Event created successfully.');
    }

    /**
     * Show the form for editing the specified event.
     */
    public function edit($id)
    {
        $event = Event::findByRouteKeyOrFail((string) $id);

        return Inertia::render('Admin/EventForm', [
            'event' => $event,
            'isEdit' => true
        ]);
    }

    /**
     * Update the specified event in storage.
     */
    public function update(Request $request, $id)
    {
        $event = Event::findByRouteKeyOrFail((string) $id);

        $validated = $this->validateEventPayload($request);

        // Regeneate slug if title changes
        if ($event->title !== $validated['title']) {
            $slug = Str::slug($validated['title']);
            $count = Event::where('slug', 'like', $slug . '%')->where('id', '!=', $event->id)->count();
            $validated['slug'] = $count ? "{$slug}-" . ($count + 1) : $slug;
        }

        // Handle Image Upload
        if ($request->hasFile('image')) {
            // Delete old image only if safely inside local public storage
            if ($event->image_path && str_starts_with($event->image_path, '/storage/')) {
                $oldPath = str_replace('/storage/', '', $event->image_path);
                Storage::disk('public')->delete($oldPath);
            }

            $path = $request->file('image')->store('events', 'public');
            $validated['image_path'] = '/storage/' . $path;
        }

        unset($validated['image']);

        $event->update($validated);

        AdminAuditService::log(
            'event.updated',
            "Updated event '{$event->title}' ({$event->status}).",
            'event',
            $event->route_key,
            $event->title
        );

        return redirect()->route('admin.events.index')
            ->with('success', 'Event updated successfully.');
    }

    /**
     * Toggle an event between published and draft status.
     */
    public function toggleStatus(string $id)
    {
        $event = Event::findByRouteKeyOrFail($id);
        $nextStatus = $event->status === 'published' ? 'draft' : 'published';
        $event->update(['status' => $nextStatus]);

        AdminAuditService::log(
            'event.status_toggled',
            "Changed event '{$event->title}' status to {$nextStatus}.",
            'event',
            $event->route_key,
            $event->title
        );

        return back()->with('success', "Event \"{$event->title}\" marked as {$nextStatus}.");
    }

    /**
     * Clone an event into a fresh draft so admins can reuse templates quickly.
     */
    public function duplicate(string $id)
    {
        $source = Event::findByRouteKeyOrFail($id);
        $copy = $source->replicate(['slug']);
        $copy->title = $source->title . ' (Copy)';
        $baseSlug = Str::slug($copy->title);
        $count = Event::where('slug', 'like', $baseSlug . '%')->count();
        $copy->slug = $count ? "{$baseSlug}-" . ($count + 1) : $baseSlug;
        $copy->status = 'draft';
        $copy->is_featured = false;
        $copy->save();

        return redirect()->route('admin.events.edit', $copy->route_key)
            ->with('success', "Cloned \"{$source->title}\" as a draft.");
    }

    /**
     * Shared validation helper for event creation & updates.
     */
    private function validateEventPayload(Request $request): array
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'event_type' => 'nullable|in:workshop,demo_day,career_clinic,webinar,hackathon',
            'mode' => 'nullable|in:hybrid,online,in_person',
            'description' => 'required|string|max:10000',
            'event_date' => 'required|date',
            'event_time' => 'nullable|string|max:120',
            'location' => 'required|string|max:255',
            'price' => 'nullable|numeric|min:0|max:999999',
            'capacity' => 'nullable|integer|min:1|max:50000',
            'speaker_name' => 'nullable|string|max:120',
            'speaker_role' => 'nullable|string|max:150',
            'status' => 'required|in:draft,published',
            'is_featured' => 'nullable|boolean',
            'registration_enabled' => 'nullable|boolean',
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:5120'],
            'image_path' => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/|https?:\/\/)/i'],
            'gallery' => 'nullable|array',
            'gallery.*' => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/|https?:\/\/)/i'],
            'custom_fields' => 'nullable|array',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
            'meta_keywords' => 'nullable|string|max:500',
        ]);

        $validated['event_type'] = $validated['event_type'] ?? 'workshop';
        $validated['mode'] = $validated['mode'] ?? 'hybrid';
        $validated['price'] = $validated['price'] ?? 0;
        $validated['is_featured'] = $request->boolean('is_featured');
        $validated['registration_enabled'] = $request->has('registration_enabled') ? $request->boolean('registration_enabled') : true;

        return $validated;
    }

    /**
     * Remove the specified event from storage.
     */
    public function destroy($id)
    {
        $event = Event::findByRouteKeyOrFail((string) $id);

        // Delete image file only if safely stored in local public storage
        if ($event->image_path && str_starts_with($event->image_path, '/storage/')) {
            $oldPath = str_replace('/storage/', '', $event->image_path);
            Storage::disk('public')->delete($oldPath);
        }

        $title = $event->title;
        $routeKey = $event->route_key;
        $event->delete();

        AdminAuditService::log(
            'event.deleted',
            "Deleted event '{$title}'.",
            'event',
            $routeKey,
            $title
        );

        return redirect()->route('admin.events.index')
            ->with('success', 'Event deleted successfully.');
    }
}
