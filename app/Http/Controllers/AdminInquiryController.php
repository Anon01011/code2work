<?php

namespace App\Http\Controllers;

use App\Models\ContactInquiry;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminInquiryController extends Controller
{
    /**
     * Display a listing of contact inquiries.
     */
    public function index()
    {
        $inquiries = ContactInquiry::with(['course:id,title', 'convertedUser:id,name,email'])
            ->orderBy('created_at', 'desc')
            ->get();

        $emails = $inquiries->pluck('email')
            ->filter()
            ->map(fn ($e) => strtolower(trim($e)))
            ->unique()
            ->values()
            ->all();

        $existingStudentsByEmail = empty($emails)
            ? []
            : User::where('is_admin', false)
                ->whereIn('email', $emails)
                ->get(['id', 'name', 'email'])
                ->keyBy(fn ($u) => strtolower($u->email))
                ->all();

        return Inertia::render('Admin/InquiriesList', [
            'inquiries' => $inquiries,
            'existingStudentsByEmail' => $existingStudentsByEmail,
        ]);
    }

    /**
     * Mark the specified inquiry as read.
     */
    public function markAsRead($id)
    {
        $inquiry = ContactInquiry::findByRouteKeyOrFail((string) $id);
        if ($inquiry->status === 'unread') {
            $inquiry->update(['status' => 'read']);
        }

        return back()->with('success', 'Inquiry marked as read.');
    }

    /**
     * Remove the specified inquiry from storage.
     */
    public function destroy($id)
    {
        $inquiry = ContactInquiry::findByRouteKeyOrFail((string) $id);
        $email = $inquiry->email;
        $inquiry->delete();

        \App\Services\AdminAuditService::log(
            'inquiry.deleted',
            "Deleted inquiry from '{$email}'.",
            'inquiry',
            (string) $id,
            $email
        );

        return redirect()->route('admin.inquiries.index')
            ->with('success', 'Inquiry deleted successfully.');
    }
}
