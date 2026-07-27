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
                    'url'        => asset('uploads/media/' . $filename),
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

        // Default stock gallery images if library is fresh
        $stockImages = [
            ['url' => 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Stage Projection Mapping', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Festival Stage Lights', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Concert Light Rig', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200&auto=format&fit=crop', 'filename' => 'DJ Visual Console', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Gala Hall Atmosphere', 'size' => 'Stock'],
            ['url' => 'https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=1200&auto=format&fit=crop', 'filename' => 'Laser Visual Show', 'size' => 'Stock'],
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
        $ext  = strtolower($file->getClientOriginalExtension());

        // Generate cryptographically safe random filename
        // Never use getClientOriginalName() — can contain path separators or null bytes
        $filename = bin2hex(random_bytes(16)) . '.' . $ext;
        $file->move($uploadDir, $filename);

        $url = asset('uploads/media/' . $filename);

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
