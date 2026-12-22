<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\CourseCartItem;
use App\Models\Enrollment;
use App\Models\Payment;
use App\Models\Setting;
use App\Services\CartTrackingService;
use App\Services\RazorpayService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StudentCartController extends Controller
{
    /**
     * Display the student's active course cart items.
     */
    public function index(Request $request, RazorpayService $razorpayService)
    {
        $user = $request->user();
        if ($user->is_admin) {
            return redirect()->route('admin.lms.cartCheckouts');
        }

        $enrolledCourseIds = Enrollment::where('user_id', $user->id)
            ->pluck('course_id')
            ->all();

        // Sync any cart entries where student is already enrolled
        if (! empty($enrolledCourseIds)) {
            CourseCartItem::where('user_id', $user->id)
                ->whereIn('course_id', $enrolledCourseIds)
                ->whereIn('status', CourseCartItem::INCOMPLETE_STATUSES)
                ->update([
                    'status' => CourseCartItem::STATUS_CONVERTED,
                    'converted_at' => now(),
                    'follow_up_status' => 'recovered',
                ]);
        }

        $cartItems = CourseCartItem::with([
            'course' => fn ($q) => $q->with('instructor:id,name,title')
                ->withCount(['lessons as published_lessons_count' => fn ($lq) => $lq->where('is_published', true)]),
            'payment:id,receipt_number,status,gateway,admin_notes',
        ])
            ->where('user_id', $user->id)
            ->whereIn('status', CourseCartItem::INCOMPLETE_STATUSES)
            ->whereHas('course', fn ($q) => $q->where('status', 'published'))
            ->orderByDesc('updated_at')
            ->get();

        $pendingOfflineCourses = Payment::where('user_id', $user->id)
            ->where('status', 'pending_verification')
            ->pluck('receipt_number', 'course_id')
            ->all();

        $config = $razorpayService->gatewayConfig();

        return Inertia::render('Student/Cart', [
            'cartItems' => $cartItems,
            'pendingOfflineCourses' => $pendingOfflineCourses,
            'currency' => $config['currency'],
            'gatewayEnabled' => $config['razorpay_enabled'] || $config['offline_payment_enabled'],
            'canSelfEnroll' => Setting::getValue('allow_student_self_enroll', '0') === '1',
        ]);
    }

    /**
     * Guest-aware entry point from public catalog/program pages.
     * Guests get redirected to /login (preserving intended /student/cart + session pending course).
     */
    public function addPublic(Request $request, string $courseId, CartTrackingService $cartService)
    {
        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $course = Course::where('status', 'published')->findOrFail($resolvedCourseId);
        $source = substr(trim((string) $request->input('source', 'public_catalog')), 0, 60) ?: 'public_catalog';

        $user = $request->user();
        if (! $user) {
            if ($request->hasSession()) {
                $request->session()->put('pending_cart_course_id', $course->id);
                $request->session()->put('pending_cart_source', $source);
                $request->session()->put('url.intended', route('student.cart', absolute: false));
            }

            return redirect()->route('login')
                ->with('status', "Sign in or register as a student to save \"{$course->title}\" in your cart.");
        }

        if ($user->is_admin) {
            return redirect()->route('admin.lms.courses.show', $course->route_key)
                ->with('error', 'Admin accounts cannot add student courses to a cart.');
        }

        return $this->storeForStudent($user, $course, $source, $cartService, redirectToCart: $request->boolean('go_to_cart'));
    }

    /**
     * Authenticated Student Portal Add to Cart action.
     */
    public function add(Request $request, string $courseId, CartTrackingService $cartService)
    {
        $user = $request->user();
        if ($user->is_admin) {
            abort(403, 'Administrator accounts cannot maintain a student course cart.');
        }

        $resolvedCourseId = Course::resolveOpaqueId($courseId);
        $course = Course::where('status', 'published')->findOrFail($resolvedCourseId);
        $source = substr(trim((string) $request->input('source', 'student_catalog')), 0, 60) ?: 'student_catalog';

        return $this->storeForStudent($user, $course, $source, $cartService, redirectToCart: $request->boolean('go_to_cart'));
    }

    /**
     * IDOR-protected remove from student cart.
     */
    public function destroy(Request $request, string $id, CartTrackingService $cartService)
    {
        $user = $request->user();
        if ($user->is_admin) {
            abort(403);
        }

        $resolvedId = CourseCartItem::resolveOpaqueId($id);
        $item = CourseCartItem::where('id', $resolvedId)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $cartService->removeFromCart($item);

        return back()->with('success', 'Course removed from your cart.');
    }

    private function storeForStudent($user, Course $course, string $source, CartTrackingService $cartService, bool $redirectToCart = false)
    {
        if (Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->exists()) {
            $cartService->markConverted($user->id, $course->id);

            return redirect()->route('student.courses.show', $course->route_key)
                ->with('success', 'You are already enrolled in this course.');
        }

        $cartService->addToCart($user, $course, $source);

        if ($redirectToCart) {
            return redirect()->route('student.cart')
                ->with('success', "\"{$course->title}\" added to your course cart.");
        }

        return back()->with('success', "\"{$course->title}\" added to your cart. Proceed to checkout whenever ready.");
    }
}
