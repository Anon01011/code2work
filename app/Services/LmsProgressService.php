<?php

namespace App\Services;

use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Models\CourseLesson;
use App\Models\Enrollment;
use App\Models\LessonProgress;
use Illuminate\Support\Str;

class LmsProgressService
{
    /**
     * Recalculate an enrollment's completed_lessons, progress_percent, current_lesson_id,
     * and issue a verified completion certificate when 100% is reached.
     */
    public function syncEnrollment(Enrollment $enrollment): Enrollment
    {
        $enrollment->loadMissing('course');
        $course = $enrollment->course;
        if (! $course) {
            return $enrollment;
        }

        $publishedLessons = CourseLesson::where('course_id', $course->id)
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id']);

        $totalUnits = $publishedLessons->count();
        if ($totalUnits === 0) {
            return $enrollment;
        }

        $publishedIds = $publishedLessons->pluck('id')->all();

        $completedIds = LessonProgress::where('user_id', $enrollment->user_id)
            ->where('is_completed', true)
            ->whereIn('course_lesson_id', $publishedIds)
            ->pluck('course_lesson_id')
            ->all();

        $completedCount = count($completedIds);
        $percent = (int) min(100, round(($completedCount / $totalUnits) * 100));
        $isDone = $percent >= 100;

        $nextIncompleteId = collect($publishedIds)->first(fn ($id) => ! in_array($id, $completedIds, true));

        $enrollment->update([
            'completed_lessons' => $completedCount,
            'progress_percent' => $percent,
            'current_lesson_id' => $nextIncompleteId ?: ($publishedIds[0] ?? null),
            'status' => $isDone ? 'completed' : 'active',
            'completed_at' => $isDone ? ($enrollment->completed_at ?? now()) : null,
            'last_accessed_at' => now(),
        ]);

        if ($isDone) {
            $certAllowed = true;
            $certPolicy = (string) \App\Models\Setting::getValue('installment_certificate_policy', 'require_full_payment');
            if ($certPolicy === 'require_full_payment' && $course->effective_price > 0) {
                $paySummary = app(InstallmentPlanService::class)->studentCoursePaymentSummary($enrollment->user_id, $course, null, $enrollment);
                if (($paySummary['is_installment_enrollment'] || $paySummary['has_started_payments']) && ! ($paySummary['is_fully_paid'] ?? false)) {
                    $certAllowed = false;
                }
            }

            if ($certAllowed) {
                $tpl = CertificateTemplate::resolveForCourse($course);
                $cert = Certificate::firstOrCreate(
                    ['user_id' => $enrollment->user_id, 'course_id' => $course->id],
                    [
                        'certificate_template_id' => $tpl?->id,
                        'certificate_code' => 'C2W-' . strtoupper(Str::random(8)),
                        'title' => $course->title . ' — Verified Completion',
                        'issued_at' => now(),
                    ]
                );

                if ($cert->wasRecentlyCreated) {
                    app(StudentMailService::class)->sendCourseCompletionCertificate($cert);
                }
            }
        }

        return $enrollment->fresh();
    }

    /**
     * Synchronize course total_lessons count from published structured lessons when lessons exist.
     */
    public function syncCourseTotalLessons(Course $course): void
    {
        $publishedCount = CourseLesson::where('course_id', $course->id)
            ->where('is_published', true)
            ->count();

        if ($publishedCount > 0) {
            $course->update(['total_lessons' => $publishedCount]);

            Enrollment::where('course_id', $course->id)->each(function (Enrollment $enrollment) {
                $this->syncEnrollment($enrollment);
            });
        }
    }
}
