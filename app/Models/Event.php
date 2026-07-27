<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'title', 'slug', 'description', 'event_date', 'location', 'status',
        'image_path', 'gallery', 'custom_fields',
        'meta_title', 'meta_description', 'meta_keywords',
    ];

    protected function casts(): array
    {
        return [
            'custom_fields' => 'array',
            'gallery'       => 'array',
        ];
    }
}
