<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'course';
    }
    protected $fillable = [
        'slug', 'course_category_id', 'title', 'category', 'level', 'duration',
        'description', 'instructor_id', 'instructor_name', 'total_lessons',
        'price', 'discount_price', 'is_free',
        'allow_installments', 'installment_count', 'installment_frequency',
        'installment_interval_days', 'installment_plan_json',
        'thumbnail', 'modules', 'status', 'certificate_template_id',
    ];

    protected $appends = [
        'effective_price',
    ];

    protected function casts(): array
    {
        return [
            'modules' => 'array',
            'course_category_id' => 'integer',
            'instructor_id' => 'integer',
            'total_lessons' => 'integer',
            'price' => 'float',
            'discount_price' => 'float',
            'is_free' => 'boolean',
            'allow_installments' => 'boolean',
            'installment_count' => 'integer',
            'installment_interval_days' => 'integer',
            'installment_plan_json' => 'array',
            'certificate_template_id' => 'integer',
        ];
    }

    public function getEffectivePriceAttribute(): float
    {
        if ($this->is_free || (float) $this->price <= 0) {
            return 0.0;
        }

        if ($this->discount_price !== null && (float) $this->discount_price >= 0 && (float) $this->discount_price < (float) $this->price) {
            return round((float) $this->discount_price, 2);
        }

        return round((float) $this->price, 2);
    }

    public function courseCategory(): BelongsTo
    {
        return $this->belongsTo(CourseCategory::class, 'course_category_id');
    }

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(Instructor::class, 'instructor_id');
    }

    public function certificateTemplate(): BelongsTo
    {
        return $this->belongsTo(CertificateTemplate::class, 'certificate_template_id');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(Assignment::class);
    }

    public function learningMaterials(): HasMany
    {
        return $this->hasMany(LearningMaterial::class);
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(CourseLesson::class)->orderBy('sort_order')->orderBy('id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
