# CODE2WORK Platform — Architecture, LMS & Security Plan

## Phase 1 (Completed)
- Repurposed CMS foundation to CODE2WORK, seeded 21 public sitemap pages, nested header/footer menus, 3 courses, assignments, projects, materials, certificates, blog posts, and workshops.
- Built 8 Student Portal views, Blog CRUD, SEO Sitemap builder, and resolved initial cache/secret-leakage and draft-overwrite bugs.

---

## Phase 2 — Deep Fixes, Admin LMS Suite, Dynamic Theme & Separated Auth URLs

### 1. Strict Student Enrollment & Material Access Logic
- **Bug Fixed**: Self-registered students previously auto-enrolled in starter course (`RegisteredUserController`), and `StudentController@materials` / `toggleMaterial` / `progress` exposed all platform materials regardless of enrollment.
- **Solution**:
  - Remove auto-enrollment from `RegisteredUserController@store` — newly created/registered students start with `0` enrollments until assigned by an Admin (or enrolled when `allow_student_self_enroll === '1'`).
  - Scope `StudentController@materials`, `@progress`, `@assignments`, `@projects`, and `@toggleMaterial` strictly to the authenticated student's `enrolledCourseIds` (`abort(403)` on unassigned material toggles or disallowed self-enrollment).
  - Update Student UI pages (`Dashboard`, `Courses`, `Assignments`, `Projects`, `Materials`) with clear empty states when no courses are assigned yet.

### 2. Full Admin LMS Management (`/admin/lms/*`)
- **Controller**: `App\Http\Controllers\AdminLmsController`
- **Capabilities**:
  - **Students & Enrollments** (`/admin/lms/students`): Create student accounts, optionally assign courses on creation, enroll/unassign students to courses, update progress percentages, and manually issue/revoke verified certificates.
  - **Courses** (`/admin/lms/courses`): Create, edit, publish/draft, and delete programs & module syllabi.
  - **Course Materials** (`/admin/lms/materials`): Create, edit, and delete study guides, cheatsheets, labs, and videos linked to specific courses (`course_id`).
  - **Assignments, Grading & Projects** (`/admin/lms/assignments`): Create, edit, and delete course assignments; grade student `AssignmentSubmission` records (`score`, `feedback`, `status`); and review/approve `StudentProject` submissions.

### 3. Separated Admin Login vs Student Login URLs & Security
- **Student Portal Auth**: `GET/POST /login` & `GET/POST /register` (`AuthenticatedSessionController` & `RegisteredUserController`). Admin users cannot sign in via the public student `/login` endpoint; students redirect strictly to `/student`.
- **Admin Portal Auth**: Dedicated `GET/POST /admin/login` (`AdminAuthenticatedSessionController`) + dynamic custom admin portal path (`/{custom_admin_slug}/login` and `/{custom_admin_slug}`) when `custom_admin_slug` is configured.
- Non-admin users attempting `/admin/login` are immediately logged out and logged in `login_attempts` with generic rejection.
- `ProtectAdminUrl` enforces `admin_login_key` (`?secret=KEY` + `HttpOnly` HMAC cookie `c2w_admin_secret_auth`) and hides `/admin*` (404) when a non-default `custom_admin_slug` is set.
- `bootstrap/app.php` routes unauthenticated guests on `admin*` to `route('admin.login')`, and student guests to `route('login')`.

### 4. Dynamic Admin Theme Engine (Replacing Hardcoded Blue Theme)
- Inject dynamic Admin Settings CSS custom properties (`site_theme`, `primary_color`, `global_bg_color`, `global_text_color`, `global_heading_color`, `global_button_bg`, `global_button_text`, `h1_size`–`h6_size`, plus computed `--accent-gold-hover` & `--accent-gold-subtle`) in `resources/views/app.blade.php` and sync across `PublicLayout`, `StudentLayout`, `GuestLayout`, `AdminLayout`, and Error pages.
- Seed a cohesive default Emerald-Teal & Obsidian-Slate palette (`#0f766e` / `#0f172a`) in `DatabaseSeeder` and add curated one-click Theme Presets + `allow_student_self_enroll` control in `Admin/Settings.jsx`.
- Eliminate hardcoded blue (`#2563eb`, `#38bdf8`, `#0ea5e9`, `#1d4ed8`, `#0b1120`) and old warm-gold (`#b8860b`, `#D6C29A`, `#b16143`, `#161107`) literals across CSS, Layouts, Public pages, Student portal, Auth pages, and `BlockRenderer.jsx`.

### 5. CMS Blocks, Categories & Sitemap Alignment
- Register `hero_split` inside `PageEdit.jsx` Layout category and align category labels (`Academy & Tracks`, `Campus & Showcases`, `Brand Showcase`) with CODE2WORK while preserving all existing block `type` compatibility.
- Verify every block type in `BlockRenderer.jsx` renders safely with dynamic CSS variables and clean `default:` handling.
- Re-verify all 26+ sitemap URLs, dropdown navigation, responsive header layout, and `AdminSeoController` XML sitemap output.

---

## Phase 3 — Richer Seeded Data, LMS Page Builder Blocks, Page Builder Theme Alignment & Full Screen Responsiveness

### 1. All Public Sitemap Pages 100% Editable in Page Builder + Enriched Seed Data
- Share published `courses`, `latestPosts`, and `materials` cleanly across `PublicController` (`home`, `programs`, `learningExperience`, `careerSupport`, `learningResources`, `pricingScholarships`, `about`, `blog`, `events`, `dynamicPage`) and `AdminPageController@edit` (`PageEdit.jsx`).
- Render `<BlockRenderer blocks={page?.blocks || []} ... />` on `Blog.jsx` and `Events.jsx` in addition to `Home`, `Programs`, `LearningResources`, `About`, `Contact`, and `DynamicPage`, so **every single sitemap page** is editable in `/admin/pages/{id}/edit`.
- Enrich `Code2WorkLmsSeeder` with 4 published Courses, 10+ Course-linked Materials across all 6 tracks, 6 Assignments, 6 Blog Posts, and 4 Workshops.
- Enrich all 21+ CMS pages in `Code2WorkPagesSeeder` with structured multi-section blocks using dynamic theme defaults (`bg_color => 'transparent'`, `text_color => 'inherit'`).

### 2. Six Dedicated LMS & CODE2WORK Page Builder Blocks (`BlockRenderer.jsx` + `PageEdit.jsx`)
Add to `WIDGET_CATALOG`, `WIDGET_ICONS`, `widgetCategories` (`LMS`, `Academy`, `Brand Identity`, `Presentation`), `getDefaultBlockData`, `renderBlockFields`, and `BlockRenderer`:
1. `lms_courses_grid` — Live published Courses grid from DB (limit, category filter, CTA link, syllabus link).
2. `lms_learning_tracks` — Interactive 6-language track cards (`Python`, `JavaScript`, `React`, `Java`, `SQL`, `Data Science`).
3. `mentor_team_grid` — Editable Mentor Showcase cards (name, role, company, specialties, bio).
4. `curriculum_modules` — Interactive stepped Syllabus Modules / Weekly Sprint breakdown.
5. `scholarship_plans` — Tuition & Merit Scholarship tier comparison cards.
6. `blog_posts_feed` — Live published Blog articles feed widget (limit, category filter).

### 3. Page Builder Theme Defaults & `ColorInput` Fixes (`PageEdit.jsx`)
- Render `<ThemeProvider />` inside `PageEdit.jsx` so the Page Builder canvas uses the exact Admin Theme CSS custom properties (`--accent-gold`, `--bg-primary`, `--bg-card`, `--text-primary`, `--hero-surface`).
- Change `getDefaultBlockData` base colors from `#121210` / `#ffffff` to `'transparent'` / `'inherit'` so new widgets automatically follow the Admin Theme, and add a **Theme Default** reset button on `ColorInput`.

### 4. Complete Mobile, Tablet & Desktop Responsiveness (`app.css`, `StudentLayout`, `PublicLayout`, `Admin/Lms/*`)
- Add `.student-sidebar-desktop` and `.student-mobile-topbar` breakpoints in `app.css` (`@media (max-width: 960px)`) so mobile Student Portal collapses cleanly into a toggleable drawer.
- Add `.c2w-admin-split` responsive grid CSS (`@media (max-width: 960px)` stacking to 1fr) across `Admin/Lms/Students.jsx`, `Courses.jsx`, `Materials.jsx`, `Assignments.jsx`.
- Ensure responsive stacking and safe wrapping on `.email-signature-card`, `.masonry-hero-grid`, `.container`, and header navigation across `320px–1440px+` screens.

