<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasOpaqueRouteKey;

    public static function opaqueDomain(): string
    {
        return 'event';
    }
    protected $fillable = [
        'title', 'slug', 'event_type', 'mode', 'description', 'event_date', 'event_time',
        'location', 'price', 'capacity', 'speaker_name', 'speaker_role',
        'status', 'is_featured', 'registration_enabled',
        'image_path', 'gallery', 'custom_fields',
        'meta_title', 'meta_description', 'meta_keywords',
    ];

    protected function casts(): array
    {
        return [
            'custom_fields'        => 'array',
            'gallery'              => 'array',
            'price'                => 'float',
            'capacity'             => 'integer',
            'is_featured'          => 'boolean',
            'registration_enabled' => 'boolean',
        ];
    }
}
