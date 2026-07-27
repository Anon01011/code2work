<?php

namespace App\Http\Controllers;

use App\Models\Menu;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminMenuController extends Controller
{
    /**
     * Display a listing of menus.
     */
    public function index()
    {
        $menus = Menu::all();

        return Inertia::render('Admin/MenusList', [
            'menus' => $menus
        ]);
    }

    /**
     * Update the specified menu items.
     */
    public function update(Request $request, $id)
    {
        $menu = Menu::findOrFail($id);

        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.label' => 'required|string|max:255',
            'items.*.url' => 'required|string|max:255',
        ]);

        $menu->update([
            'items' => $validated['items']
        ]);

        // Clear the global menus cache
        cache()->forget('global_menus');

        return back()->with('success', "Menu layout for location '{$menu->location}' updated successfully.");
    }
}
