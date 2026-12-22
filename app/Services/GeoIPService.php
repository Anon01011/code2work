<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class GeoIPService
{
    /**
     * Get location details for an IP address.
     */
    public static function getLocation(?string $ip): array
    {
        $default = [
            'country'      => 'Unknown',
            'country_code' => 'XX',
            'region'       => 'Unknown',
            'city'         => 'Unknown',
            'latitude'     => null,
            'longitude'    => null,
            'isp'          => 'Unknown',
        ];

        if (
            ! $ip
            || ! filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)
        ) {
            $default['country'] = 'Local Network';
            $default['city']    = 'Localhost';
            return $default;
        }

        return Cache::remember('geoip_' . md5($ip), 86400 * 7, function () use ($ip, $default) {
            try {
                $response = Http::timeout(2)->get('https://ipwho.is/' . rawurlencode($ip));

                if ($response->successful() && $response->json('success') === true) {
                    $data = $response->json();
                    return [
                        'country'      => $data['country'] ?? 'Unknown',
                        'country_code' => $data['country_code'] ?? 'XX',
                        'region'       => $data['region'] ?? 'Unknown',
                        'city'         => $data['city'] ?? 'Unknown',
                        'latitude'     => $data['latitude'] ?? null,
                        'longitude'    => $data['longitude'] ?? null,
                        'isp'          => data_get($data, 'connection.isp') ?? 'Unknown',
                    ];
                }
            } catch (\Throwable $e) {
                Log::warning("GeoIP lookup failed for IP {$ip}: " . $e->getMessage());
            }

            return $default;
        });
    }
}
