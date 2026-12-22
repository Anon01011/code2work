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
            'menus' => $menus,
        ]);
    }

    /**
     * Update the specified menu items (supports nested dropdown children).
     */
    public function update(Request $request, $id)
    {
        $menu = Menu::findByRouteKeyOrFail((string) $id);

        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.label' => 'required|string|max:255',
            'items.*.url' => ['required', 'string', 'max:255', 'regex:/^(#|\/[^\s]*|https?:\/\/[^\s]+)$/i'],
            'items.*.children' => 'nullable|array',
            'items.*.children.*.label' => 'required|string|max:255',
            'items.*.children.*.url' => ['required', 'string', 'max:255', 'regex:/^(#|\/[^\s]*|https?:\/\/[^\s]+)$/i'],
            'items.*.children.*.description' => 'nullable|string|max:255',
        ]);

        $menu->update([
            'items' => $validated['items'],
        ]);

        cache()->forget('global_menus');

        \App\Services\AdminAuditService::log(
            'menu.updated',
            "Updated navigation menu for location '{$menu->location}'.",
            'menu',
            $menu->route_key,
            $menu->location
        );

        return back()->with('success', "Menu layout for location '{$menu->location}' updated successfully.");
    }
}
