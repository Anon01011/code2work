# CODE2WORK — UI/UX & Product Quality Audit

**Audit Date:** 2026-12-22  
**Finding ID Convention:** `UX-001` through `UX-008`

---

## 1. Visual & Interaction Evaluation Across Portals

| Area | Strengths | Identified Gaps |
|---|---|---|
| **Admin Dashboard (`Admin/Dashboard.jsx`)** | Clean KPI cards with trend pills (`TrendPill`), SVG time-series switcher (`registrations`, `enrollments`, `inquiries`, `revenue`), date window selector + custom range inputs, clickable recent activity feeds using `route_key`. | Date filter only updates time-series & period KPIs, NOT course popularity or payment distribution (`UX-006`); no mobile table overflow indicator on small screens (`UX-008`). |
| **Admin Sidebar & Settings (`AdminLayout.jsx`, `Settings.jsx`)** | Collapsible sidebar with persistent `localStorage` state and hover tooltips; categorized 9-tab Settings UI with unsaved-changes badge (`isDirty`), error counts per tab, secret masking + explicit clear checkboxes, and `AdminBackButton` guard. | `--accent-soft-bg` undefined (`BUG-005`) breaks active tab tint; `AdminLayout` sidebar theme state (`c2w_admin_theme`) defaults to `'dark'` without a toggle button (`UX-001`); error `403`/`503` hardcoded strings/colors. |
| **Student Dashboard & Portal (`Student/Dashboard.jsx`, `CoursePlayer.jsx`, `Materials.jsx`, `Profile.jsx`)** | Structured 3-tab `CoursePlayer` (Lessons, Materials, Assignments), YouTube/Vimeo embed framing, `Mark Lesson Complete & Next Lesson`, landscape print-safe certificates. | `Student/Profile.jsx` password fields lack `PasswordField` toggle/strength meter (`UX-002`); Reading Guide modal mark-complete returns `404` (`BUG-002`); course/assignment reading briefs render raw Markdown as `pre-wrap` (`UX-005`); `--accent-soft-bg` undefined (`BUG-005`). |
| **Auth Pages (`Login.jsx`, `AdminLogin.jsx`, `Register.jsx`, `GuestLayout.jsx`)** | Light-mode visual consistency (`#f8fafc` default), 2-column responsive registration layout, compact real-time 5-rule password strength checklist, live confirmation match, accessible show/hide toggles via `PasswordField`. | `Errors/403.jsx` uses dark/generic fallback gradient (`var(--text-primary)`) & fixed `#f87171`; `GuestLayout` still references undefined `var(--accent-soft-bg)` (`BUG-005`). |
| **Public Site (`PublicLayout.jsx`, `Blog.jsx`, `Events.jsx`, `EventDetail.jsx`)** | Sticky responsive header with contextual sub-nav pill strip, compact footer + legal sub-footer, dynamic `{year}` & `{site_name}` token resolution, safe Markdown parser in `BlogDetail.jsx`. | `Public/Blog.jsx:56-97` & `EventDetail.jsx:80-100` retain dark hero styling inconsistent with the white frosted hero style enforced on `Public/Events.jsx:89-100` (`UX-004`). |

---

## 2. Detailed UI/UX Findings

### UX-001 — Orphaned Admin Dark-Mode State & Theme Contrast Inconsistencies
- **Severity:** Low | **Priority:** P3
- **Files & Lines:** `resources/js/Layouts/AdminLayout.jsx:24-46`
- **Description:** `AdminLayout` reads `localStorage.getItem('c2w_admin_theme')` defaulting to `'dark'`, writes `data-admin-theme` to `<html>`, and declares `const [adminTheme] = useState(initialTheme);` with **no setter and no UI switch**. Meanwhile the Admin sidebar is permanently dark slate while main content cards follow global light/dark `ThemeProvider`.
- **Recommendation:** Either expose a clean Admin topbar/sidebar theme toggle or remove the dead `adminTheme` localStorage boilerplate and align sidebar tokens explicitly.

### UX-002 — Student Profile Password Form Lacks `PasswordField` & Live Strength Feedback
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:** `resources/js/Pages/Student/Profile.jsx:95-115` (vs `resources/js/Components/PasswordField.jsx`, `resources/js/Pages/Auth/Register.jsx`)
- **Description:** Students registering (`Register.jsx`), resetting (`ResetPassword.jsx`), or logging in (`Login.jsx`) get accessible eye-icon visibility toggles, live confirmation match (`Passwords match`), and the 5-rule `evaluatePasswordStrength()` meter—whereas `Student/Profile.jsx` falls back to bare `<input type="password">` inputs and hides validation errors on `phone`, `cohort`, `target_role`, `bio`, `github_url`, and `linkedin_url` (`BUG-012`).
- **Recommendation:** Reuse `PasswordField` and `evaluatePasswordStrength()` in `Student/Profile.jsx` and render `InputError` beneath every profile field.

### UX-003 — Settings Unsaved Changes Guard Only Prompts on `AdminBackButton`, Not Browser Navigation
- **Severity:** Medium | **Priority:** P2
- **Files & Lines:** `resources/js/Pages/Admin/Settings.jsx:223`, `resources/js/Pages/Admin/AdminProfile.jsx:4`
- **Description:** While `Settings.jsx` passes `isDirty` to `<AdminBackButton />` (which registers Inertia `router.on('before')` + `beforeunload` via `useUnsavedChangesGuard`), switching between tabs works smoothly, EXCEPT in `Admin/Settings.jsx` there is no sticky bottom/top "Save All Settings" action bar — on long tabs (`General & Brand`, `Security & OTP`, `Payment Gateways`), the primary Submit button sits at the bottom of the panel, forcing heavy scrolling to save small edits.
- **Recommendation:** Pin a compact sticky save bar at the bottom of `Settings.jsx` whenever `isDirty` is true.

### UX-004 — Visual Inconsistency Between Frosted Light Hero Pages & Legacy Dark Hero Sections
- **Severity:** Low | **Priority:** P3
- **Files & Lines:** `resources/js/Pages/Public/Blog.jsx:56-97` & `EventDetail.jsx:80-99` vs `resources/js/Pages/Public/Events.jsx:89-100`
- **Description:** `Public/Events.jsx` implements the white frosted background-image hero aesthetic (`#ffffff` base + translucent overlay), while `Blog.jsx` uses `var(--hero-surface)` dark gradient with `#ffffff` text and `EventDetail.jsx` uses `#0c0a07` dark background.
- **Recommendation:** Standardize `Blog.jsx` hero styling with the site's light hero theme tokens (or respect `heroBlock?.data?.styles` consistently).

### UX-005 — Raw Markdown Characters Displayed Literally in Lesson Player, Materials & Assignments
- **Severity:** Medium | **Priority:** P3
- **Files & Lines:**
  - `resources/js/Pages/Student/CoursePlayer.jsx:201-203`
  - `resources/js/Pages/Student/Materials.jsx:60-62`
  - `resources/js/Pages/Public/BlogDetail.jsx:35-100` (already has a safe zero-HTML React Markdown parser!)
- **Description:** Seeded lesson bodies and reading guides contain `##` headings, bullet lists, and code blocks, which render literally inside `whiteSpace: 'pre-wrap'` blocks—even though `BlogDetail.jsx` already includes a safe `RichArticleContent` React parser.
- **Recommendation:** Extract `RichArticleContent` from `BlogDetail.jsx` into `resources/js/Components/RichArticleContent.jsx` and reuse it across `CoursePlayer.jsx`, `Materials.jsx`, and `Assignments.jsx`.

### UX-006 — Admin Dashboard Date Window Filter Does Not Scope Distribution/Course Charts
- **Severity:** Low | **Priority:** P3
- **Files & Lines:** `app/Http/Controllers/AdminController.php:148-177`, `resources/js/Pages/Admin/Dashboard.jsx`
- **Description:** Changing the dashboard date selector (`Today`, `7d`, `30d`, `90d`, `This Year`, `Custom`) updates period KPIs, time-series buckets, and failed logins, while `paymentDistribution` and `coursePopularity` remain all-time aggregates without stating "All-Time" clearly on card subtitles.
- **Recommendation:** Label all-time breakdown cards explicitly (`All-time breakdown`) or pass period-scoped distributions alongside all-time totals.

### UX-007 — No Deletion Impact Warning When Deleting Attached Learning Materials or Active Course Lessons
- **Severity:** Low | **Priority:** P3
- **Files & Lines:** `app/Http/Controllers/AdminLmsController.php`, `resources/js/Pages/Admin/Lms/Materials.jsx`
- **Description:** Deleting a `LearningMaterial` sets `course_lessons.learning_material_id = null` via `nullOnDelete()`. Admins receive no visual count or confirmation warning showing how many published lessons depend on that material.
- **Recommendation:** Add `withCount('lessons')` (after adding `lessons()` relation on `LearningMaterial`) and show `"Used by N lessons"` badges before delete.

### UX-008 — `confirm()` Browser Popups Instead of Consistent Accessible Confirmation Modals
- **Severity:** Low | **Priority:** P3
- **Files & Lines:** `Admin/Lms/Students.jsx:31`, `Courses.jsx:37`, `Payments.jsx:79`, `Certificates.jsx:36`, `InquiriesList.jsx:39`, `Student/Cart.jsx:53`, `Admin/Lms/CourseShow.jsx:89`
- **Description:** Destructive delete/approve flows use native blocking `window.confirm()`, while unsaved-changes warnings use a styled accessible `role="dialog"` modal (`useUnsavedChangesGuard.jsx`).
- **Recommendation:** Replace `window.confirm()` calls with a reusable `<ConfirmModal />` matching the `AdminBackButton` modal aesthetic and keyboard focus handling.
