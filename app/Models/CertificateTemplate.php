<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CertificateTemplate extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'certificate_template';
    }
    public const LAYOUT_STYLES = [
        'classic_gold',
        'parchment_scroll',
        'tech_matrix',
        'sidebar_ribbon',
        'neural_mesh',
        'academic_crest',
        'blueprint_grid',
        'geometric_corner',
        'swiss_minimal',
        'gradient_ribbon',
        'laurel_frame',
        'monochrome_seal',
    ];

    protected $fillable = [
        'name',
        'slug',
        'course_type',
        'layout_style',
        'description',
        'settings',
        'is_default',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'settings' => 'array',
            'is_default' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class, 'certificate_template_id');
    }

    public function certificates(): HasMany
    {
        return $this->hasMany(Certificate::class, 'certificate_template_id');
    }

    /**
     * Resolve the most appropriate active certificate template for a course or explicit ID.
     */
    public static function resolveForCourse(?Course $course = null, ?int $explicitTemplateId = null): ?self
    {
        if ($explicitTemplateId) {
            $explicit = self::where('id', $explicitTemplateId)->first();
            if ($explicit) {
                return $explicit;
            }
        }

        if ($course?->certificate_template_id) {
            $courseTemplate = self::where('id', $course->certificate_template_id)->first();
            if ($courseTemplate) {
                return $courseTemplate;
            }
        }

        if ($course && ! empty($course->category)) {
            $categoryMatch = self::where('is_active', true)
                ->whereRaw('LOWER(course_type) = ?', [strtolower(trim($course->category))])
                ->orderByDesc('is_default')
                ->first();
            if ($categoryMatch) {
                return $categoryMatch;
            }
        }

        return self::where('is_active', true)->where('is_default', true)->first()
            ?? self::where('is_active', true)->orderBy('id')->first()
            ?? self::orderBy('id')->first();
    }
}
