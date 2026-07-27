<?php

namespace App\Http\Controllers;

use App\Models\ContactInquiry;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminInquiryController extends Controller
{
    /**
     * Display a listing of contact inquiries.
     */
    public function index()
    {
        $inquiries = ContactInquiry::orderBy('created_at', 'desc')->get();

        return Inertia::render('Admin/InquiriesList', [
            'inquiries' => $inquiries
        ]);
    }

    /**
     * Mark the specified inquiry as read.
     */
    public function markAsRead($id)
    {
        $inquiry = ContactInquiry::findOrFail($id);
        $inquiry->update(['status' => 'read']);

        return back()->with('success', 'Inquiry marked as read.');
    }

    /**
     * Remove the specified inquiry from storage.
     */
    public function destroy($id)
    {
        $inquiry = ContactInquiry::findOrFail($id);
        $inquiry->delete();

        return redirect()->route('admin.inquiries.index')
            ->with('success', 'Inquiry deleted successfully.');
    }
}
