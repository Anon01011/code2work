<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Enrollment extends Model
{
    protected $fillable = [
        'user_id', 'course_id', 'progress_percent',
        'completed_lessons', 'current_lesson_id', 'status',
        'enrolled_at', 'completed_at', 'last_accessed_at',
    ];

    protected function casts(): array
    {
        return [
            'progress_percent' => 'integer',
            'completed_lessons' => 'integer',
            'current_lesson_id' => 'integer',
            'enrolled_at' => 'datetime',
            'completed_at' => 'datetime',
            'last_accessed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function currentLesson(): BelongsTo
    {
        return $this->belongsTo(CourseLesson::class, 'current_lesson_id');
    }
}
