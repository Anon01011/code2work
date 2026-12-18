<?php

namespace Database\Seeders;

use App\Models\CertificateTemplate;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CertificateTemplateSeeder extends Seeder
{
    public function run(): void
    {
        $baseCopy = [
            'issuer_name' => '{site_name} ACADEMY',
            'badge_label' => 'VERIFIED CREDENTIAL',
            'heading_text' => 'Certificate of Completion',
            'subheading_text' => 'This credential is proudly presented to',
            'completion_prefix' => 'for successfully completing all coursework, live engineering sprints, and graded capstone evaluations in',
            'footer_note' => 'From First Line of Code to Hired Engineer • Verified Academic Record',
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
        ];

        $flagships = [
            [
                'name' => 'Executive Gold Heritage',
                'slug' => 'executive-gold-heritage',
                'course_type' => 'All',
                'layout_style' => 'classic_gold',
                'description' => 'Signature dark obsidian academy certificate with regal double gold borders and guilloche seal.',
                'is_default' => true,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#0b1120',
                    'surface_color' => '#111827',
                    'primary_color' => '#d4af37',
                    'accent_color' => '#f59e0b',
                    'text_color' => '#f8fafc',
                    'muted_color' => '#94a3b8',
                    'font_family' => 'serif',
                    'border_style' => 'double',
                ]),
            ],
            [
                'name' => 'Ivory Parchment Honors',
                'slug' => 'ivory-parchment-honors',
                'course_type' => 'All',
                'layout_style' => 'parchment_scroll',
                'description' => 'Warm ivory archival certificate with bronze filigree borders and classic serif prestige.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#fdf8ed',
                    'surface_color' => '#f7eedc',
                    'primary_color' => '#926c15',
                    'accent_color' => '#b45309',
                    'text_color' => '#1c1917',
                    'muted_color' => '#57534e',
                    'font_family' => 'serif',
                    'border_style' => 'ornate',
                    'heading_text' => 'Certificate of Excellence',
                ]),
            ],
            [
                'name' => 'Full Stack Cyber Matrix',
                'slug' => 'fullstack-cyber-matrix',
                'course_type' => 'Full Stack Development',
                'layout_style' => 'tech_matrix',
                'description' => 'Developer-focused dark slate grid with cyan circuit highlights and monospace verification strip.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#06131f',
                    'surface_color' => '#0b1e2e',
                    'primary_color' => '#06b6d4',
                    'accent_color' => '#38bdf8',
                    'text_color' => '#f0f9ff',
                    'muted_color' => '#94a3b8',
                    'font_family' => 'sans',
                    'border_style' => 'solid',
                    'badge_label' => 'FULL STACK ENGINEERING TRACK',
                    'heading_text' => 'Full Stack Engineer Certification',
                ]),
            ],
            [
                'name' => 'Onyx Split Academic Ribbon',
                'slug' => 'onyx-split-academic-ribbon',
                'course_type' => 'Full Stack Development',
                'layout_style' => 'sidebar_ribbon',
                'description' => 'Editorial two-column design combining a deep charcoal credential sidebar with crisp white body.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#ffffff',
                    'surface_color' => '#0f172a',
                    'primary_color' => '#0f766e',
                    'accent_color' => '#14b8a6',
                    'text_color' => '#0f172a',
                    'muted_color' => '#475569',
                    'font_family' => 'editorial',
                    'border_style' => 'solid',
                    'badge_label' => 'PRODUCTION SYSTEMS GRADUATE',
                ]),
            ],
            [
                'name' => 'Data Science Neural Emerald',
                'slug' => 'datascience-neural-emerald',
                'course_type' => 'Data Science',
                'layout_style' => 'neural_mesh',
                'description' => 'Midnight emerald canvas with geometric neural mesh lines tailored for AI and Data Science cohorts.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#041f1e',
                    'surface_color' => '#082f2d',
                    'primary_color' => '#10b981',
                    'accent_color' => '#34d399',
                    'text_color' => '#ecfdf5',
                    'muted_color' => '#a7f3d0',
                    'font_family' => 'sans',
                    'border_style' => 'solid',
                    'badge_label' => 'APPLIED AI & DATA SCIENCE',
                    'heading_text' => 'Data Science Fellowship Certificate',
                ]),
            ],
            [
                'name' => 'Royal Indigo Honors Crest',
                'slug' => 'royal-indigo-honors-crest',
                'course_type' => 'Data Science',
                'layout_style' => 'academic_crest',
                'description' => 'University-style deep indigo frame paired with metallic champagne gold crest and formal layout.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#13112b',
                    'surface_color' => '#1d1942',
                    'primary_color' => '#c4b5fd',
                    'accent_color' => '#fbbf24',
                    'text_color' => '#f8fafc',
                    'muted_color' => '#cbd5e1',
                    'font_family' => 'serif',
                    'border_style' => 'double',
                    'heading_text' => 'Honors Specialization Credential',
                ]),
            ],
            [
                'name' => 'SQL & Systems Blueprint',
                'slug' => 'sql-systems-blueprint',
                'course_type' => 'Database & Backend',
                'layout_style' => 'blueprint_grid',
                'description' => 'Architectural blueprint grid with precision coordinate framing for database & backend specialists.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#0a192f',
                    'surface_color' => '#112240',
                    'primary_color' => '#60a5fa',
                    'accent_color' => '#93c5fd',
                    'text_color' => '#eff6ff',
                    'muted_color' => '#93c5fd',
                    'font_family' => 'mono',
                    'border_style' => 'blueprint',
                    'badge_label' => 'SYSTEMS & DATA ARCHITECTURE',
                    'heading_text' => 'Database & Backend Certification',
                ]),
            ],
            [
                'name' => 'Carbon Copper Architecture',
                'slug' => 'carbon-copper-architecture',
                'course_type' => 'Backend Architecture',
                'layout_style' => 'geometric_corner',
                'description' => 'Dark carbon background with warm copper geometric corner chevrons for enterprise backend tracks.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#141416',
                    'surface_color' => '#1f1f23',
                    'primary_color' => '#d97706',
                    'accent_color' => '#fb923c',
                    'text_color' => '#fafafa',
                    'muted_color' => '#a1a1aa',
                    'font_family' => 'sans',
                    'border_style' => 'solid',
                    'badge_label' => 'DISTRIBUTED BACKEND TRACK',
                ]),
            ],
            [
                'name' => 'Swiss Minimalist Studio',
                'slug' => 'swiss-minimalist-studio',
                'course_type' => 'All',
                'layout_style' => 'swiss_minimal',
                'description' => 'Clean white Swiss typographic grid with sharp crimson accent bar and asymmetrical alignment.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#f8fafc',
                    'surface_color' => '#ffffff',
                    'primary_color' => '#be123c',
                    'accent_color' => '#e11d48',
                    'text_color' => '#0f172a',
                    'muted_color' => '#475569',
                    'font_family' => 'sans',
                    'border_style' => 'minimal',
                ]),
            ],
            [
                'name' => 'Sunrise Amber Bootcamp',
                'slug' => 'sunrise-amber-bootcamp',
                'course_type' => 'All',
                'layout_style' => 'gradient_ribbon',
                'description' => 'Warm dark slate card crowned with an amber-to-rose diagonal ribbon banner.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#18181b',
                    'surface_color' => '#27272a',
                    'primary_color' => '#f59e0b',
                    'accent_color' => '#f43f5e',
                    'text_color' => '#ffffff',
                    'muted_color' => '#d4d4d8',
                    'font_family' => 'sans',
                    'border_style' => 'gradient',
                ]),
            ],
            [
                'name' => 'Emerald Laurel Distinction',
                'slug' => 'emerald-laurel-distinction',
                'course_type' => 'All',
                'layout_style' => 'laurel_frame',
                'description' => 'Forest emerald velvet certificate framed with golden laurel accents for cohort distinction awards.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#052e16',
                    'surface_color' => '#064e3b',
                    'primary_color' => '#eab308',
                    'accent_color' => '#fde047',
                    'text_color' => '#f0fdf4',
                    'muted_color' => '#bbf7d0',
                    'font_family' => 'serif',
                    'border_style' => 'double',
                    'heading_text' => 'Certificate of Distinction',
                ]),
            ],
            [
                'name' => 'Platinum Monochrome Executive',
                'slug' => 'platinum-monochrome-executive',
                'course_type' => 'All',
                'layout_style' => 'monochrome_seal',
                'description' => 'Ultra-clean obsidian black & silver executive certificate with geometric emblem.',
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => '#09090b',
                    'surface_color' => '#18181b',
                    'primary_color' => '#e4e4e7',
                    'accent_color' => '#a1a1aa',
                    'text_color' => '#ffffff',
                    'muted_color' => '#a1a1aa',
                    'font_family' => 'editorial',
                    'border_style' => 'minimal',
                ]),
            ],
        ];

        // Generate 88 more curated distinct templates to bring the library to 100 total
        $palettes = [
            ['label' => 'Midnight Sapphire',   'bg' => '#081226', 'surface' => '#10203d', 'primary' => '#38bdf8', 'accent' => '#818cf8', 'text' => '#f8fafc', 'muted' => '#94a3b8'],
            ['label' => 'Crimson Velvet',      'bg' => '#1e0910', 'surface' => '#32101c', 'primary' => '#fb7185', 'accent' => '#f59e0b', 'text' => '#fff1f2', 'muted' => '#fecdd3'],
            ['label' => 'Nordic Pearl',        'bg' => '#f1f5f9', 'surface' => '#ffffff', 'primary' => '#0284c7', 'accent' => '#0f172a', 'text' => '#0f172a', 'muted' => '#475569'],
            ['label' => 'Champagne Ivory',     'bg' => '#fefce8', 'surface' => '#fef9c3', 'primary' => '#a16207', 'accent' => '#ca8a04', 'text' => '#1c1917', 'muted' => '#78716c'],
            ['label' => 'Deep Forest',         'bg' => '#071f17', 'surface' => '#0d3326', 'primary' => '#2dd4bf', 'accent' => '#fbbf24', 'text' => '#ecfdf5', 'muted' => '#99f6e4'],
            ['label' => 'Rosewood Gold',       'bg' => '#241418', 'surface' => '#361f25', 'primary' => '#e2a38a', 'accent' => '#fcd34d', 'text' => '#fff7ed', 'muted' => '#d6d3d1'],
            ['label' => 'Cobalt Studio',       'bg' => '#ffffff', 'surface' => '#eff6ff', 'primary' => '#1d4ed8', 'accent' => '#3b82f6', 'text' => '#0f172a', 'muted' => '#475569'],
            ['label' => 'Obsidian Violet',     'bg' => '#110c1f', 'surface' => '#1d1536', 'primary' => '#a78bfa', 'accent' => '#e879f9', 'text' => '#faf5ff', 'muted' => '#cbd5e1'],
            ['label' => 'Espresso Parchment',  'bg' => '#f5ebe0', 'surface' => '#ede0d4', 'primary' => '#7f5539', 'accent' => '#b08968', 'text' => '#2b1b12', 'muted' => '#6b4f3b'],
            ['label' => 'Glacier Mint',        'bg' => '#ecfeff', 'surface' => '#ffffff', 'primary' => '#0d9488', 'accent' => '#0284c7', 'text' => '#0f172a', 'muted' => '#475569'],
            ['label' => 'Titanium Charcoal',   'bg' => '#18181b', 'surface' => '#27272a', 'primary' => '#facc15', 'accent' => '#38bdf8', 'text' => '#fafafa', 'muted' => '#a1a1aa'],
        ];

        $courseTypes = [
            ['type' => 'Full Stack Development', 'badge' => 'FULL STACK TRACK',        'heading' => 'Full Stack Developer Credential'],
            ['type' => 'Data Science',           'badge' => 'DATA SCIENCE & AI TRACK', 'heading' => 'Data Science Mastery Certificate'],
            ['type' => 'Database & Backend',     'badge' => 'DATABASE & SQL TRACK',    'heading' => 'SQL & Backend Engineering Award'],
            ['type' => 'Backend Architecture',   'badge' => 'MICROSERVICES & CLOUD',   'heading' => 'Backend Architecture Credential'],
            ['type' => 'Cloud & DevOps',         'badge' => 'CLOUD & DEVOPS TRACK',    'heading' => 'Cloud Engineering Certification'],
            ['type' => 'Frontend Engineering',   'badge' => 'REACT & UI SYSTEMS',      'heading' => 'Frontend Systems Certificate'],
            ['type' => 'Cybersecurity',          'badge' => 'APPSEC & SECURITY TRACK', 'heading' => 'Security Engineering Credential'],
            ['type' => 'All',                    'badge' => 'ACADEMY HONOR ROLL',      'heading' => 'Certificate of Achievement'],
        ];

        $layoutNames = [
            'classic_gold'     => 'Heritage Frame',
            'parchment_scroll' => 'Archival Scroll',
            'tech_matrix'      => 'Cyber Matrix',
            'sidebar_ribbon'   => 'Split Ribbon',
            'neural_mesh'      => 'Neural Mesh',
            'academic_crest'   => 'Academy Crest',
            'blueprint_grid'   => 'Blueprint Spec',
            'geometric_corner' => 'Chevron Frame',
            'swiss_minimal'    => 'Swiss Grid',
            'gradient_ribbon'  => 'Ribbon Crown',
            'laurel_frame'     => 'Laurel Distinction',
            'monochrome_seal'  => 'Executive Seal',
        ];

        $fonts = ['serif', 'sans', 'editorial', 'mono'];
        $borders = ['double', 'solid', 'ornate', 'minimal', 'blueprint', 'gradient', 'dashed'];
        $styles = CertificateTemplate::LAYOUT_STYLES;

        $generated = [];
        for ($i = 0; $i < 88; $i++) {
            $pal = $palettes[$i % count($palettes)];
            $ct = $courseTypes[($i + intdiv($i, count($palettes))) % count($courseTypes)];
            $style = $styles[($i + intdiv($i, 3)) % count($styles)];
            $font = $fonts[$i % count($fonts)];
            $border = $borders[($i + 2) % count($borders)];
            $num = str_pad((string) ($i + 13), 3, '0', STR_PAD_LEFT);
            $styleTitle = $layoutNames[$style] ?? 'Studio Edition';

            $name = "{$pal['label']} {$styleTitle} #{$num}";
            $slug = Str::slug($name);

            $generated[] = [
                'name' => $name,
                'slug' => $slug,
                'course_type' => $ct['type'],
                'layout_style' => $style,
                'description' => "{$pal['label']} colorway paired with {$styleTitle} framing crafted for {$ct['type']} cohorts.",
                'is_default' => false,
                'is_active' => true,
                'settings' => array_merge($baseCopy, [
                    'bg_color' => $pal['bg'],
                    'surface_color' => $pal['surface'],
                    'primary_color' => $pal['primary'],
                    'accent_color' => $pal['accent'],
                    'text_color' => $pal['text'],
                    'muted_color' => $pal['muted'],
                    'font_family' => $font,
                    'border_style' => $border,
                    'badge_label' => $ct['badge'],
                    'heading_text' => $ct['heading'],
                ]),
            ];
        }

        foreach (array_merge($flagships, $generated) as $tpl) {
            CertificateTemplate::updateOrCreate(
                ['slug' => $tpl['slug']],
                $tpl
            );
        }
    }
}
