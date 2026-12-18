<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AdminEventController extends Controller
{
    /**
     * Display a listing of events.
     */
    public function index()
    {
        $events = Event::orderBy('event_date', 'desc')->get();

        return Inertia::render('Admin/EventsList', [
            'events' => $events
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
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:10000',
            'event_date' => 'required|date',
            'location' => 'required|string|max:255',
            'status' => 'required|in:draft,published',
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:5120'],
            'image_path' => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/|https?:\/\/)/i'],
            'gallery' => 'nullable|array',
            'gallery.*' => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/|https?:\/\/)/i'],
            'custom_fields' => 'nullable|array',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
            'meta_keywords' => 'nullable|string|max:500',
        ]);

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

        Event::create($validated);

        return redirect()->route('admin.events.index')
            ->with('success', 'Event created successfully.');
    }

    /**
     * Show the form for editing the specified event.
     */
    public function edit($id)
    {
        $event = Event::findOrFail($id);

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
        $event = Event::findOrFail($id);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:10000',
            'event_date' => 'required|date',
            'location' => 'required|string|max:255',
            'status' => 'required|in:draft,published',
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:5120'],
            'image_path' => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/|https?:\/\/)/i'],
            'gallery' => 'nullable|array',
            'gallery.*' => ['nullable', 'string', 'max:1000', 'regex:/^(\/(storage|uploads)\/|https?:\/\/)/i'],
            'custom_fields' => 'nullable|array',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:1000',
            'meta_keywords' => 'nullable|string|max:500',
        ]);

        // Regeneate slug if title changes
        if ($event->title !== $validated['title']) {
            $slug = Str::slug($validated['title']);
            $count = Event::where('slug', 'like', $slug . '%')->where('id', '!=', $id)->count();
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

        return redirect()->route('admin.events.index')
            ->with('success', 'Event updated successfully.');
    }

    /**
     * Remove the specified event from storage.
     */
    public function destroy($id)
    {
        $event = Event::findOrFail($id);

        // Delete image file only if safely stored in local public storage
        if ($event->image_path && str_starts_with($event->image_path, '/storage/')) {
            $oldPath = str_replace('/storage/', '', $event->image_path);
            Storage::disk('public')->delete($oldPath);
        }

        $event->delete();

        return redirect()->route('admin.events.index')
            ->with('success', 'Event deleted successfully.');
    }
}
