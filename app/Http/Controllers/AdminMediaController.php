<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class AdminMediaController extends Controller
{
    /**
     * List all uploaded media files for the Media Library Picker.
     */
    public function index()
    {
        $uploadDir = public_path('uploads/media');
        if (!File::exists($uploadDir)) {
            File::makeDirectory($uploadDir, 0755, true);
        }

        $files = File::files($uploadDir);
        $media = [];

        foreach ($files as $file) {
            $ext = strtolower($file->getExtension());
            // SVG excluded — can contain embedded JavaScript
            if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp'])) {
                $filename = $file->getFilename();
                $media[] = [
                    'url'        => '/uploads/media/' . $filename,
                    'filename'   => $filename,
                    'size'       => round($file->getSize() / 1024, 1) . ' KB',
                    'updated_at' => date('Y-m-d H:i:s', $file->getMTime()),
                ];
            }
        }

        // Sort latest first
        usort($media, function ($a, $b) {
            return strtotime($b['updated_at']) - strtotime($a['updated_at']);
        });

        // Default stock gallery images for CODE2WORK tech academy
        $stockImages = [
            ['url' => 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Software Engineering Workspace', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Hybrid Cohort Collaboration', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Data Science Analytics Lab', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Live Mentor Code Review', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Full Stack Code Session', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Career Prep Workshop', 'size' => 'Stock'],
        ];

        return response()->json([
            'media' => array_merge($media, $stockImages)
        ]);
    }

    /**
     * Upload an image file using a cryptographically safe random filename.
     * SVG excluded from allowed types (can contain embedded JS).
     * Max 5MB.
     */
    public function upload(Request $request)
    {
        $request->validate([
            'file' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120', // max 5MB, no SVG
        ]);

        $uploadDir = public_path('uploads/media');
        if (!File::exists($uploadDir)) {
            File::makeDirectory($uploadDir, 0755, true);
        }

        $file = $request->file('file');
        // Derive extension from server-validated MIME content, never trusting client extension alone
        $ext = strtolower($file->extension() ?: $file->getClientOriginalExtension());
        if (! in_array($ext, ['jpeg', 'jpg', 'png', 'gif', 'webp'], true)) {
            $ext = 'png';
        }

        // Generate cryptographically safe random filename
        $filename = bin2hex(random_bytes(16)) . '.' . $ext;
        $file->move($uploadDir, $filename);

        $url = '/uploads/media/' . $filename;

        return response()->json([
            'success'  => true,
            'url'      => $url,
            'filename' => $filename,
            'message'  => 'Image uploaded successfully!',
        ]);
    }

    /**
     * Delete an uploaded media file safely.
     * Validates filename to prevent path traversal attacks.
     */
    public function destroy(string $filename)
    {
        // Security: strip any path separators to prevent directory traversal
        $safeFilename = basename($filename);

        // Only allow alphanumeric, hyphens, underscores, and dots
        if (!preg_match('/^[a-zA-Z0-9_\-\.]+$/', $safeFilename)) {
            return response()->json(['error' => 'Invalid filename.'], 422);
        }

        $filePath = public_path('uploads/media/' . $safeFilename);

        if (!File::exists($filePath)) {
            return response()->json(['error' => 'File not found.'], 404);
        }

        File::delete($filePath);

        return response()->json([
            'success' => true,
            'message' => 'File deleted successfully.',
        ]);
    }
}
