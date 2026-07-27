<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LoginAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'user_name',
        'ip_address',
        'user_agent',
        'status',
        'failure_reason',
        'is_bot_suspected',
        'country',
        'country_code',
        'region',
        'city',
        'latitude',
        'longitude',
        'isp',
    ];

    protected function casts(): array
    {
        return [
            'is_bot_suspected' => 'boolean',
            'latitude'         => 'float',
            'longitude'        => 'float',
        ];
    }

    public function scopeFailed($query)
    {
        return $query->whereIn('status', ['failed', 'locked']);
    }

    public function scopeBots($query)
    {
        return $query->where('is_bot_suspected', true)->orWhere('status', 'bot');
    }
}
