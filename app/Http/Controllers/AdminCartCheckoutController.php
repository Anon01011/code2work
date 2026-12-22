<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Services\CartTrackingService;
use App\Services\StudentMailService;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminCartCheckoutController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $stage = trim((string) $request->input('stage', 'incomplete'));
        $followUp = trim((string) $request->input('follow_up', 'all'));

        $items = CourseCartItem::with([
            'user:id,name,email,phone,cohort,target_role',
            'course:id,slug,title,category,price,discount_price,is_free,status',
            'payment:id,receipt_number,gateway,status,amount,currency,admin_notes',
        ])
            ->when($stage === 'incomplete', fn ($q) => $q->whereIn('status', CourseCartItem::INCOMPLETE_STATUSES))
            ->when(
                $stage !== 'all' && $stage !== 'incomplete',
                fn ($q) => $q->where('status', $stage)
            )
            ->when($followUp !== 'all', fn ($q) => $q->where('follow_up_status', $followUp))
            ->when($search !== '', function ($q) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $q->where(function ($sub) use ($like) {
                    $sub->where('abandoned_reason', 'like', "%{$like}%")
                        ->orWhere('admin_notes', 'like', "%{$like}%")
                        ->orWhere('source', 'like', "%{$like}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$like}%")
                            ->orWhere('email', 'like', "%{$like}%")
                            ->orWhere('phone', 'like', "%{$like}%"))
                        ->orWhereHas('course', fn ($c) => $c->where('title', 'like', "%{$like}%"));
                });
            })
            ->orderByRaw("CASE
                WHEN status = 'payment_abandoned' THEN 0
                WHEN status = 'checkout_started' THEN 1
                WHEN status = 'in_cart' THEN 2
                WHEN status = 'removed' THEN 3
                ELSE 4
            END")
            ->orderByDesc('updated_at')
            ->get();

        $allItems = CourseCartItem::all(['id', 'status', 'amount', 'follow_up_status']);

        return Inertia::render('Admin/Lms/CartCheckouts', [
            'items' => $items,
            'stats' => [
                'inCartCount' => $allItems->where('status', CourseCartItem::STATUS_IN_CART)->count(),
                'checkoutStartedCount' => $allItems->where('status', CourseCartItem::STATUS_CHECKOUT_STARTED)->count(),
                'abandonedCount' => $allItems->where('status', CourseCartItem::STATUS_PAYMENT_ABANDONED)->count(),
                'convertedCount' => $allItems->where('status', CourseCartItem::STATUS_CONVERTED)->count(),
                'potentialRevenue' => round((float) $allItems->whereIn('status', CourseCartItem::INCOMPLETE_STATUSES)->sum('amount'), 2),
            ],
            'filters' => [
                'search' => $search,
                'stage' => $stage,
                'follow_up' => $followUp,
            ],
        ]);
    }

    public function update(Request $request, string $id)
    {
        $item = CourseCartItem::findByRouteKeyOrFail($id);

        $validated = $request->validate([
            'follow_up_status' => ['required', Rule::in(CourseCartItem::FOLLOW_UP_STATUSES)],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $item->update([
            'follow_up_status' => $validated['follow_up_status'],
            'admin_notes' => trim((string) ($validated['admin_notes'] ?? '')) ?: null,
            'followed_up_at' => $validated['follow_up_status'] !== 'pending' ? ($item->followed_up_at ?? now()) : null,
        ]);

        return back()->with('success', 'Follow-up status and notes updated.');
    }

    /**
     * Allow Admin to convert an incomplete/abandoned cart item directly into an active course enrollment.
     */
    public function convertEnroll(string $id, CartTrackingService $cartService)
    {
        $resolvedId = CourseCartItem::resolveOpaqueId($id);
        $item = CourseCartItem::with(['user:id,name,is_admin', 'course:id,title'])->findOrFail($resolvedId);
        if (! $item->user || $item->user->is_admin) {
            return back()->withErrors(['enroll' => 'Only student accounts can be enrolled from cart records.']);
        }

        $course = Course::findOrFail($item->course_id);

        DB::transaction(function () use ($item, $course, $cartService) {
            $firstLessonId = CourseLesson::where('course_id', $course->id)
                ->where('is_published', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->value('id');

            Enrollment::firstOrCreate(
                ['user_id' => $item->user_id, 'course_id' => $course->id],
                [
                    'progress_percent' => 0,
                    'completed_lessons' => 0,
                    'current_lesson_id' => $firstLessonId,
                    'status' => 'active',
                    'enrolled_at' => now(),
                ]
            );

            $cartService->markConverted($item->user_id, $course->id, $item->payment_id);
        });

        return back()->with('success', "{$item->user->name} enrolled into {$course->title} and cart record marked converted.");
    }

    /**
     * Admin sends an abandoned-checkout / cart reminder email to the student.
     */
    public function sendReminder(Request $request, string $id, StudentMailService $mailService)
    {
        $resolvedId = CourseCartItem::resolveOpaqueId($id);
        $item = CourseCartItem::with(['user:id,name,email', 'course:id,title,slug'])->findOrFail($resolvedId);
        if ($item->status === CourseCartItem::STATUS_CONVERTED) {
            return back()->with('error', 'This student has already completed enrollment for this course.');
        }

        $validated = $request->validate([
            'custom_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $note = trim((string) ($validated['custom_note'] ?? '')) ?: null;
        $sent = $mailService->sendCartReminder($item, $note);

        if (! $sent) {
            return back()->with('error', 'Unable to dispatch reminder email — verify student email and SMTP settings.');
        }

        $existingNotes = trim((string) ($item->admin_notes ?? ''));
        $logLine = '[Email Reminder ' . now()->format('M d H:i') . ']' . ($note ? " {$note}" : ' Sent checkout recovery email.');

        $item->update([
            'follow_up_status' => 'contacted',
            'followed_up_at' => now(),
            'admin_notes' => $existingNotes !== '' ? ($existingNotes . "\n" . $logLine) : $logLine,
        ]);

        return back()->with('success', "Checkout reminder email sent to {$item->user->email}.");
    }

    public function destroy(string $id)
    {
        $item = CourseCartItem::findByRouteKeyOrFail($id);
        $item->delete();

        return back()->with('success', 'Cart / checkout tracking record removed.');
    }
}
