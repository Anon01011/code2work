<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Instructor;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminInstructorController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $statusFilter = (string) $request->input('status', 'all');

        $instructors = Instructor::with(['courses:id,instructor_id,title,slug,status'])
            ->withCount('courses')
            ->when($search !== '', function ($query) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $query->where(function ($sub) use ($like) {
                    $sub->where('name', 'like', "%{$like}%")
                        ->orWhere('email', 'like', "%{$like}%")
                        ->orWhere('title', 'like', "%{$like}%")
                        ->orWhere('specialties', 'like', "%{$like}%")
                        ->orWhere('company', 'like', "%{$like}%");
                });
            })
            ->when($statusFilter === 'active', fn ($q) => $q->where('is_active', true))
            ->when($statusFilter === 'inactive', fn ($q) => $q->where('is_active', false))
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->get();

        $allInstructors = Instructor::withCount('courses')->get(['id', 'is_active']);

        return Inertia::render('Admin/Lms/Instructors', [
            'instructors' => $instructors,
            'filters' => [
                'search' => $search,
                'status' => $statusFilter,
            ],
            'stats' => [
                'total' => $allInstructors->count(),
                'active' => $allInstructors->where('is_active', true)->count(),
                'assignedCourses' => $allInstructors->sum('courses_count'),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Lms/InstructorForm', [
            'instructor' => null,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateInstructor($request);
        $instructor = Instructor::create($validated);

        return redirect()
            ->route('admin.lms.instructors')
            ->with('success', "Instructor {$instructor->name} added successfully.");
    }

    public function edit(string $id)
    {
        $resolvedId = Instructor::resolveOpaqueId($id);
        $instructor = Instructor::with(['courses:id,instructor_id,title,slug,status,category,level'])
            ->findOrFail($resolvedId);

        return Inertia::render('Admin/Lms/InstructorForm', [
            'instructor' => $instructor,
        ]);
    }

    public function update(Request $request, string $id)
    {
        $instructor = Instructor::findByRouteKeyOrFail($id);
        $validated = $this->validateInstructor($request, $instructor->id);

        $instructor->update($validated);

        // Keep legacy instructor_name column synchronized across all assigned courses
        Course::where('instructor_id', $instructor->id)
            ->update(['instructor_name' => $instructor->name]);

        return redirect()
            ->route('admin.lms.instructors')
            ->with('success', "Instructor {$instructor->name} updated successfully.");
    }

    public function destroy(string $id)
    {
        $instructor = Instructor::findByRouteKeyOrFail($id);
        $name = $instructor->name;

        Course::where('instructor_id', $instructor->id)
            ->update(['instructor_id' => null]);

        $instructor->delete();

        return redirect()
            ->route('admin.lms.instructors')
            ->with('success', "Instructor {$name} removed.");
    }

    private function validateInstructor(Request $request, ?int $ignoreId = null): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['nullable', 'email', 'max:160', Rule::unique('instructors', 'email')->ignore($ignoreId)],
            'phone' => ['nullable', 'string', 'max:40'],
            'title' => ['required', 'string', 'max:160'],
            'company' => ['nullable', 'string', 'max:160'],
            'specialties' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:5000'],
            'avatar_url' => ['nullable', 'string', 'max:500', 'regex:/^(\/(storage|uploads)\/.*|https?:\/\/[^\s]+)$/i'],
            'linkedin_url' => ['nullable', 'string', 'max:500', 'regex:/^https?:\/\/[^\s]+$/i'],
            'github_url' => ['nullable', 'string', 'max:500', 'regex:/^https?:\/\/[^\s]+$/i'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $validated['is_active'] = $request->boolean('is_active', true);

        return $validated;
    }
}
