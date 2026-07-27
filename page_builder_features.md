# Elementor Page Builder Architecture & Feature Documentation

## Overview
The Lumira SaaS Page Builder is a visual drag-and-drop page creation engine modelled after WordPress Elementor. It allows administrators to build, style, preview, and publish responsive landing pages with full layout control, video backgrounds, section containers, custom saved widgets, and granular CSS properties.

---

## Key Features Matrix

### 1. Elementor Section & Column Containers
- **Multi-Column Grid Layouts**: 1 Column (100%), 2 Columns (50/50), 3 Columns (33/33/33), 4 Columns (25/25/25/25).
- **On-Canvas Layout Selector**: 1-click **"+ Add New Container / Section Layout"** toolbar directly on the builder canvas.
- **Section Sizing & Sizing Modes**:
  - `Content Container Width`: Boxed (`1200px`), Full Width (`100%`), Custom Width (`600px` - `1800px` slider).
  - `Minimum Section Height`: Default (Auto content height + padding), Fit to Screen (`100vh`), Custom Min Height (`200px` - `1200px` slider).
  - `Vertical Content Alignment`: Top (`flex-start`), Middle (`center`), Bottom (`flex-end`).

### 2. Full Widget Sizing & Decoration Controls
Every block section supports comprehensive styling via the **Style** and **Advanced** editor tabs:
- **Typography & Font Family**: Inherit, Modern Sans-Serif (Inter), Luxury Serif (Playfair Display), Technical Monospace (JetBrains Mono).
- **Background Styling**: Solid Background Colors, Background Image Picker dialog, Video Overlay (`.mp4`, `.webm`, YouTube), and Linear Gradient Presets (Dark Onyx, Gold Shimmer, Midnight Fade).
- **Borders & Radii**:
  - `Border Radius`: `0px` to `60px` interactive slider.
  - `Border Style`: `None`, `Solid`, `Dashed`, `Dotted`, `Double`.
  - `Border Width`: `1px` to `10px` slider + color picker.
- **Box Shadows**: `None`, `Subtle Soft Shadow`, `Deep Ambient Shadow`, `Glassmorphism Blur Shadow`, `Gold Glow Effect`.
- **Spacings**: `Top Padding`, `Bottom Padding`, `Top Margin`, `Bottom Margin` (`-50px` to `250px`).
- **Layer & Advanced Properties**:
  - `Z-Index Priority`: Granular layer ordering control (`0` - `9999`).
  - `Entrance Animation`: Fade In, Slide Up, Zoom In, Static.
  - `Responsive Visibility`: Hide on Desktop, Hide on Tablet, Hide on Mobile.
  - `Custom CSS ID & Classes`: Direct custom styling target hooks.

### 3. Elementor Right-Click Context Menu
Right-clicking any section on the canvas or navigator opens an instant context menu:
- 📄 **Duplicate**: 1-click section cloning.
- 📋 **Copy Block**: Copies block structure and data.
- 📥 **Paste Block**: Pastes copied block right below target block.
- 🎨 **Copy Style**: Copies only section background, typography, borders, and margins.
- 🖌️ **Paste Style**: Applies copied style parameters to another block.
- ⭐ **Save as Custom Widget**: Saves customized block template into persistent memory.
- 🗑️ **Delete Section**: Triggers custom glassmorphism delete confirmation modal.

### 4. Custom Saved Widgets Catalog
- Users can save any customized section layout into **⭐ Saved Custom Widgets**.
- Saved custom widgets are listed under the **Custom Saved Widgets** category in the Elements sidebar and can be inserted into any page with 1 click.

### 5. In-Place Publishing & Save as Draft
- **Save Draft**: Saves draft layout into `draft_blocks` without publishing live to front-end visitors.
- **Publish Changes**: Updates live `blocks` and renders live green toast notifications without page redirects.
- **Frontend Admin Bar**: Logged-in admins see a sticky WordPress-style top bar on public pages with direct "Edit Page in Elementor" shortcuts.

---

## Technical Stack & File Locations
- **Editor Canvas & Sidebar**: `resources/js/Pages/Admin/PageEdit.jsx`
- **Render Engine**: `resources/js/Components/BlockRenderer.jsx`
- **Media Library Dialog**: `resources/js/Components/MediaPickerModal.jsx`
- **Backend Controller**: `app/Http/Controllers/AdminPageController.php`
- **Media Upload Controller**: `app/Http/Controllers/AdminMediaController.php`
