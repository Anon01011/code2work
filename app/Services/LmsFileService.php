<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Handles secure private storage and authorized streaming of LMS course & submission files.
 * Files live outside the web root on the private `local` disk and are served solely with
 * nosniff + attachment headers after controller-level authorization.
 */
class LmsFileService
{
    public const ALLOWED_EXTENSIONS = [
        'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx',
        'csv', 'txt', 'md', 'zip', 'json', 'ipynb',
    ];

    public const PROOF_ALLOWED_EXTENSIONS = [
        'jpg', 'jpeg', 'png', 'webp', 'pdf',
    ];

    /**
     * Persist an uploaded file inside storage/app/private/lms/{folder} using a UUID filename.
     *
     * @return array{file_path: string, file_name: string, file_size: int, mime_type: string}
     */
    public function storePrivateFile(UploadedFile $file, string $folder, ?array $allowedExtensions = null): array
    {
        $cleanFolder = trim(preg_replace('/[^a-zA-Z0-9_\-]/', '', $folder), '/') ?: 'misc';
        $rawOriginal = basename($file->getClientOriginalName());
        $ext = strtolower($file->getClientOriginalExtension());
        $mimeExt = strtolower((string) $file->extension());
        $allowList = $allowedExtensions ?? self::ALLOWED_EXTENSIONS;

        if (! in_array($ext, $allowList, true)) {
            abort(422, 'Unsupported file type.');
        }

        // Enforce real image MIME consistency when storing image proofs
        $imageExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        if (in_array($ext, $imageExts, true) && $mimeExt !== '' && ! in_array($mimeExt, $imageExts, true)) {
            abort(422, 'Uploaded image content does not match its file extension.');
        }

        // Strip unsafe characters while preserving clean display filename
        $safeBase = preg_replace('/[^A-Za-z0-9_\-\.\s]/', '_', pathinfo($rawOriginal, PATHINFO_FILENAME));
        $safeBase = trim($safeBase) ?: 'resource';
        $safeName = Str::limit($safeBase, 120, '') . '.' . $ext;

        $storedName = Str::uuid()->toString() . '.' . $ext;
        $storedPath = $file->storeAs("lms/{$cleanFolder}", $storedName, 'local');

        return [
            'file_path' => $storedPath,
            'file_name' => $safeName,
            'file_size' => (int) ($file->getSize() ?: 0),
            'mime_type' => substr((string) ($file->getMimeType() ?: 'application/octet-stream'), 0, 120),
        ];
    }

    /**
     * Delete a previously stored private LMS file if it resides safely inside the lms/ vault.
     */
    public function deletePrivateFile(?string $path): void
    {
        if (! $path || ! $this->isSafeVaultPath($path)) {
            return;
        }

        if (Storage::disk('local')->exists($path)) {
            Storage::disk('local')->delete($path);
        }
    }

    /**
     * Stream a private LMS file with forced attachment disposition and nosniff protection.
     */
    public function downloadPrivateFile(?string $path, ?string $displayName): StreamedResponse
    {
        if (! $path || ! $this->isSafeVaultPath($path) || ! Storage::disk('local')->exists($path)) {
            abort(404, 'Requested file is unavailable.');
        }

        $safeDownloadName = basename($displayName ?: 'download');
        $safeDownloadName = preg_replace('/[^A-Za-z0-9_\-\.\s]/', '_', $safeDownloadName) ?: 'download';

        return Storage::disk('local')->download($path, $safeDownloadName, [
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }

    private function isSafeVaultPath(string $path): bool
    {
        $normalized = str_replace('\\', '/', $path);

        return str_starts_with($normalized, 'lms/')
            && ! str_contains($normalized, '..')
            && ! str_contains($normalized, "\0");
    }
}
