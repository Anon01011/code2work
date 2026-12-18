<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    /**
     * Get setting value by key safely.
     */
    public static function getValue(string $key, mixed $default = null): mixed
    {
        try {
            $setting = static::where('key', $key)->first();
            return $setting ? $setting->value : $default;
        } catch (\Throwable $e) {
            return $default;
        }
    }

    /**
     * Persist setting value by key safely.
     */
    public static function setValue(string $key, mixed $value): void
    {
        static::updateOrCreate(
            ['key' => $key],
            ['value' => is_null($value) ? '' : (string) $value]
        );
    }

    /**
     * Resolve the configured dynamic site name with a neutral fallback.
     */
    public static function siteName(string $fallback = 'Application'): string
    {
        $configured = trim((string) static::getValue('site_name', ''));

        return $configured !== '' ? $configured : $fallback;
    }
}
