<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Schema;

class Setting extends Model
{
    public const CACHE_KEY = 'settings_all_map';

    /**
     * Sensitive setting keys automatically encrypted at rest and decrypted on read.
     */
    public const SECRET_KEYS = [
        'smtp_password',
        'razorpay_key_secret',
        'razorpay_webhook_secret',
        'otp_webhook_secret',
        'admin_login_key',
    ];

    protected $fillable = ['key', 'value'];

    protected static function booted(): void
    {
        static::saving(function (self $setting): void {
            if (in_array((string) $setting->key, self::SECRET_KEYS, true)) {
                $val = (string) ($setting->value ?? '');
                if ($val !== '' && ! str_starts_with($val, 'enc:')) {
                    $setting->value = 'enc:' . Crypt::encryptString($val);
                }
            }
        });

        static::saved(static fn () => static::forgetSettingsCache());
        static::deleted(static fn () => static::forgetSettingsCache());
    }

    /**
     * Return raw key => value map from cache, falling back safely if schema is unavailable.
     *
     * @return array<string, mixed>
     */
    public static function allCached(): array
    {
        try {
            return cache()->remember(self::CACHE_KEY, 300, function () {
                if (! Schema::hasTable('settings')) {
                    return [];
                }

                return static::pluck('value', 'key')->all();
            });
        } catch (\Throwable $e) {
            return [];
        }
    }

    /**
     * Return key => value map with all encrypted SECRET_KEYS transparently decrypted.
     *
     * @return array<string, mixed>
     */
    public static function allDecrypted(): array
    {
        $raw = static::allCached();
        foreach (self::SECRET_KEYS as $secretKey) {
            if (array_key_exists($secretKey, $raw)) {
                $raw[$secretKey] = static::decryptSecret((string) ($raw[$secretKey] ?? ''));
            }
        }

        return $raw;
    }

    /**
     * Decrypt a stored secret if encrypted, preserving legacy plaintext rows gracefully.
     */
    public static function decryptSecret(?string $stored): string
    {
        $val = (string) ($stored ?? '');
        if ($val === '' || ! str_starts_with($val, 'enc:')) {
            return $val;
        }

        try {
            return Crypt::decryptString(substr($val, 4));
        } catch (\Throwable $e) {
            return '';
        }
    }

    /**
     * Flush cached settings maps safely.
     */
    public static function forgetSettingsCache(): void
    {
        try {
            cache()->forget(self::CACHE_KEY);
            cache()->forget('public_settings');
            cache()->forget('global_settings');
            cache()->forget('maintenance_mode_flag');
            cache()->forget('security_auth_settings');
        } catch (\Throwable $e) {
            // Ignore cache errors in early boot/CLI contexts
        }
    }

    /**
     * Get setting value by key safely (decrypting SECRET_KEYS transparently).
     */
    public static function getValue(string $key, mixed $default = null): mixed
    {
        try {
            $cached = static::allCached();
            if (! array_key_exists($key, $cached)) {
                return $default;
            }

            $val = $cached[$key];
            if (in_array($key, self::SECRET_KEYS, true)) {
                return static::decryptSecret((string) ($val ?? ''));
            }

            return $val;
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

    /**
     * Check whether public/storage is linked (handles Windows NTFS junctions cleanly).
     */
    public static function isStorageLinked(): bool
    {
        $path = public_path('storage');
        if (is_link($path) || is_dir($path)) {
            return true;
        }

        $resolved = @realpath($path);

        return is_string($resolved) && $resolved !== '' && is_dir($resolved);
    }

    /**
     * Return merged, deduplicated Course Learning Material topics.
     *
     * @return array<int, string>
     */
    public static function materialTopics(): array
    {
        $defaults = ['Python', 'JavaScript', 'React', 'Java', 'SQL', 'Data Science'];
        $saved = json_decode((string) static::getValue('lms_material_topics', '[]'), true);
        $dbTopics = [];
        try {
            if (Schema::hasTable('learning_materials')) {
                $dbTopics = LearningMaterial::whereNotNull('topic')->distinct()->pluck('topic')->all();
            }
        } catch (\Throwable $e) {
            $dbTopics = [];
        }

        $seen = [];
        $result = [];
        foreach (array_merge($defaults, is_array($saved) ? $saved : [], $dbTopics) as $raw) {
            $clean = trim((string) $raw);
            if ($clean === '') {
                continue;
            }
            $lower = mb_strtolower($clean);
            if (! isset($seen[$lower])) {
                $seen[$lower] = true;
                $result[] = $clean;
            }
        }

        return $result;
    }
}
