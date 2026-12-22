<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Services\StudentMailService;
use App\Support\OpaqueId;
use App\Support\SqlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminCertificateController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $courseType = trim((string) $request->input('course_type', ''));
        $layoutStyle = trim((string) $request->input('layout_style', ''));

        $templates = CertificateTemplate::query()
            ->when($search !== '', function ($q) use ($search) {
                $like = SqlHelper::escapeLike($search);
                $q->where(function ($sub) use ($like) {
                    $sub->where('name', 'like', "%{$like}%")
                        ->orWhere('course_type', 'like', "%{$like}%")
                        ->orWhere('description', 'like', "%{$like}%");
                });
            })
            ->when($courseType !== '', fn ($q) => $q->where('course_type', $courseType))
            ->when($layoutStyle !== '', fn ($q) => $q->where('layout_style', $layoutStyle))
            ->orderByDesc('is_default')
            ->orderBy('id')
            ->paginate(18)
            ->withQueryString();

        $issuedCertificates = Certificate::with([
            'user:id,name,email,cohort',
            'course:id,title,category,duration,certificate_template_id',
            'template',
        ])
            ->orderByDesc('issued_at')
            ->get()
            ->map(function (Certificate $cert) {
                $cert->setAttribute(
                    'resolved_template',
                    $cert->template ?? CertificateTemplate::resolveForCourse($cert->course)
                );

                return $cert;
            });

        return Inertia::render('Admin/Lms/Certificates', [
            'templates' => $templates,
            'issuedCertificates' => $issuedCertificates,
            'courseTypes' => $this->availableCourseTypes(),
            'layoutStyles' => CertificateTemplate::LAYOUT_STYLES,
            'filters' => [
                'search' => $search,
                'course_type' => $courseType,
                'layout_style' => $layoutStyle,
            ],
            'stats' => [
                'totalTemplates' => CertificateTemplate::count(),
                'activeTemplates' => CertificateTemplate::where('is_active', true)->count(),
                'totalIssued' => Certificate::count(),
            ],
        ]);
    }

    public function create(Request $request)
    {
        $rawClone = trim((string) $request->query('clone_id', ''));
        $cloneId = $rawClone !== '' ? OpaqueId::decode($rawClone, 'certificate_template') : null;
        $source = $cloneId ? CertificateTemplate::find($cloneId) : null;

        $template = $source ? [
            'name' => $source->name . ' (Copy)',
            'slug' => '',
            'course_type' => $source->course_type,
            'layout_style' => $source->layout_style,
            'description' => $source->description,
            'settings' => $source->settings,
            'is_default' => false,
            'is_active' => true,
        ] : $this->defaultTemplateData($request->string('layout_style')->toString() ?: 'classic_gold');

        return Inertia::render('Admin/Lms/CertificateTemplateForm', [
            'template' => $template,
            'isEdit' => false,
            'courseTypes' => $this->availableCourseTypes(),
            'layoutStyles' => CertificateTemplate::LAYOUT_STYLES,
            'coursesUsingCount' => 0,
        ]);
    }

    public function storeTemplate(Request $request)
    {
        $data = $this->validateTemplate($request);

        $template = DB::transaction(function () use ($data) {
            if ($data['is_default']) {
                CertificateTemplate::where('is_default', true)->update(['is_default' => false]);
            }

            return CertificateTemplate::create($data);
        });

        return redirect()->route('admin.lms.certificates.templates.edit', $template->route_key)
            ->with('success', "Certificate template \"{$template->name}\" created.");
    }

    public function editTemplate(string $id)
    {
        $resolvedId = CertificateTemplate::resolveOpaqueId($id);
        $template = CertificateTemplate::withCount(['courses', 'certificates'])->findOrFail($resolvedId);

        return Inertia::render('Admin/Lms/CertificateTemplateForm', [
            'template' => $template,
            'isEdit' => true,
            'courseTypes' => $this->availableCourseTypes(),
            'layoutStyles' => CertificateTemplate::LAYOUT_STYLES,
            'coursesUsingCount' => $template->courses_count,
        ]);
    }

    public function updateTemplate(Request $request, string $id)
    {
        $template = CertificateTemplate::findByRouteKeyOrFail($id);
        $data = $this->validateTemplate($request, $template->id);

        DB::transaction(function () use ($template, $data) {
            if ($data['is_default']) {
                CertificateTemplate::where('id', '!=', $template->id)
                    ->where('is_default', true)
                    ->update(['is_default' => false]);
                $data['is_active'] = true;
            }

            $template->update($data);
        });

        return back()->with('success', "Template \"{$template->name}\" saved successfully.");
    }

    public function setDefaultTemplate(string $id)
    {
        $template = CertificateTemplate::findByRouteKeyOrFail($id);

        DB::transaction(function () use ($template) {
            CertificateTemplate::where('id', '!=', $template->id)->update(['is_default' => false]);
            $template->update(['is_default' => true, 'is_active' => true]);
        });

        return back()->with('success', "\"{$template->name}\" is now the default certificate template.");
    }

    public function destroyTemplate(string $id)
    {
        if (CertificateTemplate::count() <= 1) {
            return back()->withErrors(['template' => 'At least one certificate template must remain active.']);
        }

        $template = CertificateTemplate::findByRouteKeyOrFail($id);
        $wasDefault = $template->is_default;
        $name = $template->name;

        DB::transaction(function () use ($template, $wasDefault) {
            $template->delete();

            if ($wasDefault) {
                $fallback = CertificateTemplate::where('is_active', true)->orderBy('id')->first()
                    ?? CertificateTemplate::orderBy('id')->first();
                $fallback?->update(['is_default' => true, 'is_active' => true]);
            }
        });

        return redirect()->route('admin.lms.certificates.index')
            ->with('success', "Certificate template \"{$name}\" deleted.");
    }

    public function showCertificate(string $id)
    {
        $resolvedId = Certificate::resolveOpaqueId($id);
        $certificate = Certificate::with([
            'user:id,name,email,cohort',
            'course:id,title,category,duration,instructor_name,certificate_template_id',
            'course.certificateTemplate',
            'template',
        ])->findOrFail($resolvedId);

        $resolvedTemplate = $certificate->template ?? CertificateTemplate::resolveForCourse($certificate->course);

        return Inertia::render('Admin/Lms/CertificateShow', [
            'certificate' => $certificate,
            'resolvedTemplate' => $resolvedTemplate,
        ]);
    }

    public function sendCertificateEmail(string $id, StudentMailService $mailService)
    {
        $resolvedId = Certificate::resolveOpaqueId($id);
        $certificate = Certificate::with(['user:id,name,email', 'course:id,title'])->findOrFail($resolvedId);
        $sent = $mailService->sendCourseCompletionCertificate($certificate);

        if (! $sent) {
            return back()->with('error', 'Unable to email certificate — check student email and SMTP configuration.');
        }

        return back()->with('success', "Completion certificate emailed to {$certificate->user->email}.");
    }

    private function validateTemplate(Request $request, ?int $ignoreId = null): array
    {
        $hexRule = ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'];

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:160', Rule::unique('certificate_templates', 'slug')->ignore($ignoreId)],
            'course_type' => ['required', 'string', 'max:120'],
            'layout_style' => ['required', 'string', Rule::in(CertificateTemplate::LAYOUT_STYLES)],
            'description' => ['nullable', 'string', 'max:500'],
            'is_default' => ['boolean'],
            'is_active' => ['boolean'],
            'settings' => ['required', 'array'],
            'settings.bg_color' => $hexRule,
            'settings.surface_color' => $hexRule,
            'settings.primary_color' => $hexRule,
            'settings.accent_color' => $hexRule,
            'settings.text_color' => $hexRule,
            'settings.muted_color' => $hexRule,
            'settings.font_family' => ['required', 'string', Rule::in(['serif', 'sans', 'editorial', 'mono'])],
            'settings.border_style' => ['required', 'string', Rule::in(['double', 'solid', 'ornate', 'minimal', 'blueprint', 'gradient', 'dashed'])],
            'settings.issuer_name' => ['required', 'string', 'max:120'],
            'settings.badge_label' => ['required', 'string', 'max:120'],
            'settings.heading_text' => ['required', 'string', 'max:160'],
            'settings.subheading_text' => ['required', 'string', 'max:200'],
            'settings.completion_prefix' => ['required', 'string', 'max:400'],
            'settings.footer_note' => ['nullable', 'string', 'max:240'],
            'settings.seal_text' => ['required', 'string', 'max:60'],
            'settings.signatory_1_name' => ['required', 'string', 'max:100'],
            'settings.signatory_1_title' => ['required', 'string', 'max:100'],
            'settings.signatory_2_name' => ['nullable', 'string', 'max:100'],
            'settings.signatory_2_title' => ['nullable', 'string', 'max:100'],
            'settings.show_code' => ['boolean'],
            'settings.show_date' => ['boolean'],
            'settings.show_duration' => ['boolean'],
            'settings.show_cohort' => ['boolean'],
            'settings.show_seal' => ['boolean'],
        ]);

        $slug = $this->uniqueSlug(($validated['slug'] ?? '') ?: $validated['name'], $ignoreId);

        return [
            'name' => $validated['name'],
            'slug' => $slug,
            'course_type' => trim($validated['course_type']),
            'layout_style' => $validated['layout_style'],
            'description' => $validated['description'] ?? null,
            'is_default' => (bool) ($validated['is_default'] ?? false),
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'settings' => $validated['settings'],
        ];
    }

    private function uniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'certificate-template';
        $slug = $base;
        $i = 1;
        while (CertificateTemplate::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }

    private function availableCourseTypes(): array
    {
        $templateTypes = CertificateTemplate::distinct()->pluck('course_type')->all();
        $courseCategories = Course::distinct()->pluck('category')->all();

        return collect(array_merge(['All'], $courseCategories, $templateTypes))
            ->filter()
            ->unique()
            ->values()
            ->all();
    }

    private function defaultTemplateData(string $layoutStyle): array
    {
        $validStyle = in_array($layoutStyle, CertificateTemplate::LAYOUT_STYLES, true) ? $layoutStyle : 'classic_gold';

        return [
            'name' => '',
            'slug' => '',
            'course_type' => 'All',
            'layout_style' => $validStyle,
            'description' => '',
            'is_default' => false,
            'is_active' => true,
            'settings' => [
                'bg_color' => '#0b1120',
                'surface_color' => '#111827',
                'primary_color' => '#d4af37',
                'accent_color' => '#f59e0b',
                'text_color' => '#f8fafc',
                'muted_color' => '#94a3b8',
                'font_family' => 'serif',
                'border_style' => 'double',
                'issuer_name' => '{site_name} ACADEMY',
                'badge_label' => 'VERIFIED CREDENTIAL',
                'heading_text' => 'Certificate of Completion',
                'subheading_text' => 'This credential is proudly presented to',
                'completion_prefix' => 'for successfully completing all coursework, live engineering sprints, and graded capstone evaluations in',
                'footer_note' => 'Verified Academic Completion Record',
                'seal_text' => '{site_name} VERIFIED',
                'signatory_1_name' => 'Rohan Kulkarni',
                'signatory_1_title' => 'Dean of Engineering',
                'signatory_2_name' => 'Dr. Maya Lin',
                'signatory_2_title' => 'Director of Curriculum',
                'show_code' => true,
                'show_date' => true,
                'show_duration' => true,
                'show_cohort' => true,
                'show_seal' => true,
            ],
        ];
    }
}
