<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CourseLesson extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'lesson';
    }
    protected $fillable = [
        'course_id',
        'module_name',
        'title',
        'lesson_type',
        'duration_minutes',
        'summary',
        'content',
        'video_url',
        'learning_material_id',
        'sort_order',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'course_id' => 'integer',
            'duration_minutes' => 'integer',
            'learning_material_id' => 'integer',
            'sort_order' => 'integer',
            'is_published' => 'boolean',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function learningMaterial(): BelongsTo
    {
        return $this->belongsTo(LearningMaterial::class, 'learning_material_id');
    }

    public function progressRecords(): HasMany
    {
        return $this->hasMany(LessonProgress::class, 'course_lesson_id');
    }
}
