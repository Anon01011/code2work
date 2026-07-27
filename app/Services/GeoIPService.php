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

        if (!$ip || $ip === '127.0.0.1' || $ip === '::1' || str_starts_with($ip, '192.168.') || str_starts_with($ip, '10.')) {
            $default['country'] = 'Local Network';
            $default['city']    = 'Localhost';
            return $default;
        }

        return Cache::remember('geoip_' . $ip, 86400 * 7, function () use ($ip, $default) {
            try {
                $response = Http::timeout(2)->get("http://ip-api.com/json/{$ip}?fields=status,country,countryCode,regionName,city,lat,lon,isp");

                if ($response->successful() && $response->json('status') === 'success') {
                    $data = $response->json();
                    return [
                        'country'      => $data['country'] ?? 'Unknown',
                        'country_code' => $data['countryCode'] ?? 'XX',
                        'region'       => $data['regionName'] ?? 'Unknown',
                        'city'         => $data['city'] ?? 'Unknown',
                        'latitude'     => $data['lat'] ?? null,
                        'longitude'    => $data['lon'] ?? null,
                        'isp'          => $data['isp'] ?? 'Unknown',
                    ];
                }
            } catch (\Throwable $e) {
                Log::warning("GeoIP lookup failed for IP {$ip}: " . $e->getMessage());
            }

            return $default;
        });
    }
}
