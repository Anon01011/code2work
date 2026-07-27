<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Page;
use App\Models\Event;
use App\Models\Setting;
use App\Models\Menu;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // ─── 1. Admin User ───────────────────────────────────────────────────────────
        User::updateOrCreate(
            ['email' => 'admin@lumiramedia.com'],
            [
                'name' => 'Lumira Admin',
                'password' => bcrypt('password'),
                'is_admin' => true,
            ]
        );

        // ─── 2. Navigation Menus ─────────────────────────────────────────────────────
        Menu::updateOrCreate(
            ['location' => 'header'],
            [
                'items' => [
                    ['label' => 'Home', 'url' => '/'],
                    ['label' => 'About Us', 'url' => '/about'],
                    ['label' => 'Events', 'url' => '/events'],
                    ['label' => 'Contact', 'url' => '/contact'],
                ]
            ]
        );

        Menu::updateOrCreate(
            ['location' => 'footer'],
            [
                'items' => [
                    ['label' => 'Home', 'url' => '/'],
                    ['label' => 'About Us', 'url' => '/about'],
                    ['label' => 'Events Portfolio', 'url' => '/events'],
                    ['label' => 'Get in Touch', 'url' => '/contact'],
                ]
            ]
        );

        // ─── 3. Pages with Distinct, Ultra-Luxury Block Layouts ──────────────────────
        $pages = [

            // ── HOME PAGE (Masterclass Luxury Landing Page) ──────────────────────────
            [
                'slug' => 'home',
                'title' => 'Home',
                'blocks' => [
                    // 1. Full-width Hero Slider
                    [
                        'id' => 'home-slider-1',
                        'type' => 'slider',
                        'data' => [
                            'autoplay' => 5,
                            'show_arrows' => true,
                            'show_dots' => true,
                            'styles' => [
                                'bg_color' => '#121210',
                                'padding_top' => 0,
                                'padding_bottom' => 0,
                            ],
                            'slides' => [
                                [
                                    'title' => 'Visuals That Elevate',
                                    'subtitle' => 'Bespoke event production, design & management for extraordinary occasions.',
                                    'bg_image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80',
                                    'text_color' => '#ffffff',
                                    'overlay_color' => 'rgba(5,5,4,0.65)',
                                    'cta_text' => 'Explore Productions',
                                    'cta_url' => '/events',
                                ],
                                [
                                    'title' => 'Immersive Spatial Environments',
                                    'subtitle' => 'Cutting-edge 4K LED walls, 360° projection mapping, and Dolby spatial audio.',
                                    'bg_image' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1600&q=80',
                                    'text_color' => '#ffffff',
                                    'overlay_color' => 'rgba(5,5,4,0.6)',
                                    'cta_text' => 'Book a Consultation',
                                    'cta_url' => '/contact',
                                ],
                                [
                                    'title' => 'Unforgettable Galas & Concerts',
                                    'subtitle' => 'From intimate VIP gatherings to 5,000-guest stadium galas — we engineer every detail.',
                                    'bg_image' => 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1600&q=80',
                                    'text_color' => '#ffffff',
                                    'overlay_color' => 'rgba(5,5,4,0.55)',
                                    'cta_text' => 'See Our Events',
                                    'cta_url' => '/events',
                                ],
                                [
                                    'title' => 'World-Class Staging & AV',
                                    'subtitle' => 'Architectural lighting design, concert sound systems, and VIP guest logistics.',
                                    'bg_image' => 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1600&q=80',
                                    'text_color' => '#ffffff',
                                    'overlay_color' => 'rgba(5,5,4,0.6)',
                                    'cta_text' => 'Our Venues & Stages',
                                    'cta_url' => '/about',
                                ],
                            ],
                        ],
                    ],

                    // 2. Brand Identity System Showcase (Placed directly after Hero Slider as requested)
                    [
                        'id' => 'home-identity-showcase',
                        'type' => 'brand_identity_showcase',
                        'data' => [
                            'left_title' => 'BRAND IDENTITY SYSTEM',
                            'left_keywords' => "IMMERSIVE\nARCHITECTURAL\nLUXURY\nGOLD ACCENTS",
                            'left_desc' => 'Our aesthetic signature pairs deep black canvas textures with warm gold highlights and serif typography.',
                            'feeling_title' => 'THE FEELING',
                            'feeling_tags' => 'ELEVATED. INTENTIONAL. UNFORGETTABLE.',
                            'feeling_desc' => 'Every Lumira environment is designed to evoke wonder and elevate attendees into an immersive luxury experience.',
                            'pillars' => [
                                ['icon' => 'Sparkles', 'title' => 'Visual Depth', 'desc' => 'Multi-layer 4K LED staging with 3D projection depth.'],
                                ['icon' => 'Music', 'title' => 'Acoustic Clarity', 'desc' => 'Dolby Spatial Audio arrays tuned to venue acoustics.'],
                                ['icon' => 'Crown', 'title' => 'VIP Hospitality', 'desc' => 'Concierge coordination for high-net-worth guests.'],
                                ['icon' => 'Award', 'title' => 'Architectural Rigging', 'desc' => 'Custom staging built to international safety standards.'],
                            ],
                            'direction_title' => 'Visual Mood & Aesthetics',
                            'direction_desc' => 'Deep obsidian undertones paired with metallic vellum and warm ambient lighting.',
                            'direction_images' => [
                                'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80',
                                'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&q=80',
                                'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&q=80',
                                'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&q=80',
                                'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&q=80',
                            ],
                            'card1_title' => 'EXCELLENCE & IMPACT',
                            'impact_stats' => [
                                ['icon' => 'Crown', 'stat' => '1,200+', 'label' => 'Global Productions'],
                                ['icon' => 'Award', 'stat' => '47', 'label' => 'Design Awards'],
                                ['icon' => 'Star', 'stat' => '99.8%', 'label' => 'Client Retention'],
                            ],
                            'card2_title' => 'CRAFT & MATERIALS',
                            'materials' => [
                                ['title' => 'Cedar & Mahogany', 'sub' => 'Natural Timber Staging', 'icon' => 'Sparkles'],
                                ['title' => 'Botanical Floral', 'sub' => 'Lush Floral Installations', 'icon' => 'Zap'],
                                ['title' => 'Brass & Gold', 'sub' => 'Fine Metallic Finish', 'icon' => 'Crown'],
                                ['title' => '4K LED Panels', 'sub' => 'Ultra-Dense Pixels', 'icon' => 'Layers'],
                            ],
                            'card3_title' => 'PRODUCTION SERVICES',
                            'services_list' => ['Projection Mapping', 'Architectural Staging', 'Spatial Audio Engineering', 'VIP Guest Hospitality', 'Broadcast Streaming', 'Live Concert Rigs'],
                            'services_image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=300&q=80',
                            'bottom_quote' => '“We design environments where light, sound, and architecture fuse into an unforgettable memory.”',
                            'styles' => ['bg_color' => '#121210', 'text_color' => '#ffffff', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 3. 16:9 Presentation Slide Card Widget
                    [
                        'id' => 'home-presentation-slide',
                        'type' => 'presentation_slide',
                        'data' => [
                            'brand_name' => 'LUMÉRA MEDIA ARCHITECTURE',
                            'brand_tagline' => 'VISUALS THAT ELEVATE',
                            'website' => 'WWW.LUMIRAMEDIA.COM',
                            'slide_label' => 'PRODUCTION PHILOSOPHY',
                            'slide_title' => 'Architectural Spatial Design',
                            'slide_subtitle' => 'ENGINEERING VISUAL & ACOUSTIC MASTERY FOR GLOBAL BRANDS',
                            'mission_title' => 'OUR CORE MISSION',
                            'mission_text' => 'We elevate physical venues into breathing sensory spaces through synchronized 4K LED arrays, Dolby Spatial Audio, and 360° projection mapping.',
                            'what_we_do_title' => 'CAPABILITIES IN A NUTSHELL',
                            'what_we_do_items' => ['4K LED Wall Rigs', '360° Projection Domes', 'Spatial Audio Tuning', 'VIP Guest Concierge'],
                            'stats' => [
                                ['number' => '1,200+', 'label' => "Global\nEvents"],
                                ['number' => '4K LED', 'label' => "Spatial\nDisplays"],
                                ['number' => '100%', 'label' => "Flawless\nExecution"],
                            ],
                            'hero_image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&q=80',
                            'styles' => ['bg_color' => '#fcfbfa', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'slide-up', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 4. Project Proposal 3-Card Deck Widget
                    [
                        'id' => 'home-project-proposal',
                        'type' => 'project_proposal',
                        'data' => [
                            'label' => 'PRODUCTION FRAMEWORK',
                            'title' => 'Event Execution Blueprint',
                            'subtitle' => 'FROM ARCHITECTURAL CONCEPT TO FINAL STRIKE',
                            'hero_image' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
                            'toc_title' => 'EXECUTION PHASES',
                            'toc_items' => [
                                'Spatial Concept & Blueprint Design',
                                'Acoustic Array & LED Wall Rigging',
                                'Live Show Choreography & Keynote Sync',
                                'Post-Event Strike & VIP Concierge',
                            ],
                            'approach_title' => 'OUR FOUR-STEP APPROACH',
                            'approach_text' => 'We combine precision engineering with luxury hospitality to deliver zero-downtime event executions.',
                            'approach_steps' => [
                                ['icon' => 'Sparkles', 'label' => 'CONCEPT', 'desc' => 'Spatial 3D render blue-printing'],
                                ['icon' => 'Crown', 'label' => 'VIP RIG', 'desc' => 'Luxury lounge & stage erection'],
                                ['icon' => 'Zap', 'label' => 'SHOWTIME', 'desc' => 'Synchronized light & audio cues'],
                                ['icon' => 'CheckCircle2', 'label' => 'STRIKE', 'desc' => 'Rapid, zero-footprint site clearance'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 5. Stats counters row
                    [
                        'id' => 'home-stats',
                        'type' => 'section_container',
                        'data' => [
                            'columns' => 4,
                            'gap' => '1.5rem',
                            'styles' => [
                                'bg_color' => '#0e0d0b',
                                'bg_gradient' => 'linear-gradient(135deg, #0e0d0b 0%, #161412 100%)',
                                'text_color' => '#ffffff',
                                'padding_top' => 70,
                                'padding_bottom' => 70,
                                'border_style' => 'solid',
                                'border_width' => '1px',
                                'border_color' => 'rgba(197,168,128,0.2)',
                            ],
                            'col1_blocks' => [
                                [
                                    'id' => 'stat-1',
                                    'type' => 'counter',
                                    'data' => ['title' => 'Events Produced', 'end_number' => '1200', 'suffix' => '+', 'duration' => '2', 'description' => 'premium events delivered worldwide', 'styles' => ['bg_color' => 'transparent', 'text_color' => '#ffffff', 'padding_top' => 10, 'padding_bottom' => 10, 'align' => 'center'], 'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => '']],
                                ]
                            ],
                            'col2_blocks' => [
                                [
                                    'id' => 'stat-2',
                                    'type' => 'counter',
                                    'data' => ['title' => 'Happy Clients', 'end_number' => '850', 'suffix' => '+', 'duration' => '2', 'description' => 'brands that trust Lumira', 'styles' => ['bg_color' => 'transparent', 'text_color' => '#ffffff', 'padding_top' => 10, 'padding_bottom' => 10, 'align' => 'center'], 'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => '']],
                                ]
                            ],
                            'col3_blocks' => [
                                [
                                    'id' => 'stat-3',
                                    'type' => 'counter',
                                    'data' => ['title' => 'Countries Covered', 'end_number' => '28', 'suffix' => '', 'duration' => '2', 'description' => 'global production footprint', 'styles' => ['bg_color' => 'transparent', 'text_color' => '#ffffff', 'padding_top' => 10, 'padding_bottom' => 10, 'align' => 'center'], 'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => '']],
                                ]
                            ],
                            'col4_blocks' => [
                                [
                                    'id' => 'stat-4',
                                    'type' => 'counter',
                                    'data' => ['title' => 'Industry Awards', 'end_number' => '47', 'suffix' => '', 'duration' => '2', 'description' => 'for visual design excellence', 'styles' => ['bg_color' => 'transparent', 'text_color' => '#ffffff', 'padding_top' => 10, 'padding_bottom' => 10, 'align' => 'center'], 'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => '']],
                                ]
                            ],
                        ],
                    ],

                    // 6. Event Categories Grid
                    [
                        'id' => 'home-categories',
                        'type' => 'event_categories',
                        'data' => [
                            'title' => 'Explore Production Categories',
                            'subtitle' => 'We produce high-impact experiences across every tier of live entertainment.',
                            'categories' => [
                                ['name' => 'Corporate Galas', 'count' => '14 Productions', 'image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'],
                                ['name' => 'Music & Festivals', 'count' => '28 Festivals', 'image' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80'],
                                ['name' => 'Luxury Weddings', 'count' => '19 Celebrations', 'image' => 'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=800&q=80'],
                                ['name' => 'Tech & Product Launch', 'count' => '12 Summits', 'image' => 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 7. Featured Events Feed Widget
                    [
                        'id' => 'home-featured-events',
                        'type' => 'recent_events',
                        'data' => [
                            'title' => 'Featured Productions & Showcases',
                            'subtitle' => 'A curated look at our most celebrated upcoming events.',
                            'limit' => 3,
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111110', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'slide-up', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 8. Signature Event Schedule Timeline
                    [
                        'id' => 'home-timeline',
                        'type' => 'event_schedule_timeline',
                        'data' => [
                            'title' => 'Signature Masterclass & Production Agenda',
                            'subtitle' => 'An insider look into our upcoming live keynotes, spatial audio showcases, and galas.',
                            'items' => [
                                ['time' => '09:00 AM', 'title' => 'Global Event Producer Keynote', 'speaker' => 'Marcus Delacroix', 'location' => 'Main Stage Alpha', 'tag' => 'Keynote'],
                                ['time' => '11:30 AM', 'title' => 'Spatial Audio & Projection Workshop', 'speaker' => 'Dr. Priya Nair', 'location' => 'Dome Theater', 'tag' => 'Technical Lab'],
                                ['time' => '02:00 PM', 'title' => 'VIP Celebrity Hospitality & Strike Management', 'speaker' => 'Isabella Fontaine', 'location' => 'Executive Lounge', 'tag' => 'Panel'],
                                ['time' => '07:30 PM', 'title' => 'Grand Lumira Awards Gala & Concert', 'speaker' => 'All Stars Crew', 'location' => 'Grand Ballroom', 'tag' => 'Evening Gala'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'slide-up', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 9. Venues & Staging Showcase Widget
                    [
                        'id' => 'home-venues',
                        'type' => 'venue_stage_showcase',
                        'data' => [
                            'layout' => 'featured_split',
                            'title' => 'World-Class Venues & Staging',
                            'subtitle' => 'Custom-engineered spaces designed for projection mapping, acoustics, and luxury galas.',
                            'venues' => [
                                ['name' => 'Skyline Grand Ballroom', 'location' => 'Metropolitan Center', 'capacity' => 'Up to 2,500 Guests', 'spec' => '360° Projection & 4K LED', 'image' => 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80'],
                                ['name' => 'Dome Sound Theater', 'location' => 'Innovation District', 'capacity' => 'Up to 1,200 Guests', 'spec' => 'Dolby Spatial Audio', 'image' => 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80'],
                                ['name' => 'Outdoor Amphitheater', 'location' => 'Waterfront Park', 'capacity' => 'Up to 8,000 Guests', 'spec' => 'Custom Concert Staging', 'image' => 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&q=80'],
                            ],
                            'styles' => ['bg_color' => '#121210', 'bg_gradient' => 'linear-gradient(135deg, #121210 0%, #1e1c18 100%)', 'text_color' => '#ffffff', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'zoom-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 10. Brand Touchpoint Mockups Grid
                    [
                        'id' => 'home-mockups',
                        'type' => 'brand_mockups_grid',
                        'data' => [
                            'title' => 'PRODUCTION TOUCHPOINTS & DESIGN BLUEPRINTS',
                            'subtitle' => "Cinematic Staging • Architectural Schematics • VIP Concierge Passes",
                            'items' => [
                                ['title' => 'VIP Concierge Passes & Credential Design', 'image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80'],
                                ['title' => 'Architectural 4K LED Wall Schematics', 'image' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80'],
                                ['title' => 'Spatial Sound Array Projection Rigs', 'image' => 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 11. Brand Partners Showcase Widget
                    [
                        'id' => 'home-partners',
                        'type' => 'brand_partners',
                        'data' => [
                            'title' => 'Trusted by Global Enterprises',
                            'subtitle' => 'World-renowned brands that trust Lumira for visual design & live event production.',
                            'partners' => [
                                ['name' => 'BMW Group', 'logo' => 'BMW', 'category' => 'Official Automotive Partner'],
                                ['name' => 'Rolex Luxury', 'logo' => 'ROLEX', 'category' => 'Official Timekeeper'],
                                ['name' => 'Sony Music Global', 'logo' => 'SONY MUSIC', 'category' => 'Audio & Live Broadcast'],
                                ['name' => 'Red Bull Media', 'logo' => 'RED BULL', 'category' => 'Experience Sponsor'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 12. Core Services Features Grid
                    [
                        'id' => 'home-services',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Our Core Services',
                            'subtitle' => 'Comprehensive event management from concept to execution.',
                            'features' => [
                                ['title' => 'Corporate Galas & Conferences', 'desc' => 'Full-scale corporate events with seamless AV, stage design, and branded environments.'],
                                ['title' => 'Private Celebrations', 'desc' => 'Intimate private events tailored with bespoke themes, décor, and experiential dining.'],
                                ['title' => 'Music & Live Concerts', 'desc' => 'World-class sound and lighting engineering for intimate gigs or stadium shows.'],
                                ['title' => 'Product Launch Events', 'desc' => 'Dramatic product reveals with projection mapping, media walls, and live streaming.'],
                                ['title' => 'Award Ceremonies', 'desc' => 'Precision-choreographed award ceremonies with premium staging and broadcast support.'],
                                ['title' => 'Festival & Outdoor Events', 'desc' => 'Large-scale outdoor productions with structural planning, power, and logistics.'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111110', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 13. Testimonials
                    [
                        'id' => 'home-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'What Our Clients Say',
                            'testimonials' => [
                                ['quote' => 'Lumira turned our annual gala into an absolute spectacle. The projection mapping was breathtaking — our guests were speechless.', 'author' => 'Sarah Vandermeer', 'position' => 'VP Marketing, NovaCorp'],
                                ['quote' => 'From concept to execution, every moment was perfect. Our product launch exceeded all expectations in terms of impact and attendance.', 'author' => 'James Hartley', 'position' => 'CEO, Vertex Technologies'],
                                ['quote' => "I've worked with many event companies, but Lumira Media operates on a completely different level. True visual artists.", 'author' => 'Dr. Amara Osei', 'position' => 'Director, TEDx Geneva'],
                                ['quote' => 'The custom lighting design for our festival was revolutionary. Our audience capacity doubled after the media coverage.', 'author' => 'Oliver Marsh', 'position' => 'Festival Director, Aurora Fest'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'text_color' => '#111110', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 14. Production Pricing Packages
                    [
                        'id' => 'home-pricing',
                        'type' => 'pricing',
                        'data' => [
                            'title' => 'Production Packages',
                            'plans' => [
                                [
                                    'tier' => 'Essentials',
                                    'price' => '$2,500',
                                    'highlighted' => false,
                                    'features' => ['Up to 150 guests', 'Basic stage & lighting', 'Sound system setup', 'Event coordinator', 'Post-event report'],
                                ],
                                [
                                    'tier' => 'Premiere',
                                    'price' => '$7,500',
                                    'highlighted' => true,
                                    'features' => ['Up to 500 guests', 'Custom LED wall', '4K projection mapping', 'Premium sound engineering', 'Dedicated production crew', 'Live streaming support', 'Full branding package'],
                                ],
                                [
                                    'tier' => 'Grand Gala',
                                    'price' => 'Custom',
                                    'highlighted' => false,
                                    'features' => ['Unlimited guest capacity', 'Multi-venue productions', 'Full immersive environment', 'International crew', 'Celebrity entertainment booking', 'VIP hospitality management', 'On-demand media production'],
                                ],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111110', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 15. Video Showreel
                    [
                        'id' => 'home-video',
                        'type' => 'video_embed',
                        'data' => [
                            'title' => 'Watch Our 2026 Showreel',
                            'desc' => 'A cinematic glimpse into our most spectacular productions across the world.',
                            'embed_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                            'styles' => ['bg_color' => '#121210', 'text_color' => '#ffffff', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 16. Instagram Grid Widget
                    [
                        'id' => 'home-instagram',
                        'type' => 'instagram_grid',
                        'data' => [
                            'title' => 'FOLLOW OUR JOURNEY @LUMIRAMEDIA',
                            'subtitle' => 'Behind-the-scenes glimpses from our latest galas, concerts, and tech summits.',
                            'cells' => [
                                ['type' => 'image', 'image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'],
                                ['type' => 'image', 'image' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80'],
                                ['type' => 'quote', 'text' => 'Visuals that elevate live entertainment into a multi-sensory masterpiece.', 'bg_color' => '#1e1b15', 'text_color' => '#c5a880'],
                                ['type' => 'text', 'label' => 'ELEVATING BRAND EXPERIENCES', 'text' => "Cinematic.\nIntentional.\nTimeless."],
                                ['type' => 'image', 'image' => 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80'],
                                ['type' => 'image', 'image' => 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 17. FAQs
                    [
                        'id' => 'home-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Frequently Asked Questions',
                            'items' => [
                                ['question' => 'How far in advance should I book?', 'answer' => 'We recommend booking at least 3–6 months in advance for large productions. Smaller events can be arranged with 4–6 weeks notice.'],
                                ['question' => 'Do you handle international events?', 'answer' => 'Yes — we have produced events in 28 countries and have a global network of suppliers, crew, and technical specialists.'],
                                ['question' => 'What types of projection mapping do you offer?', 'answer' => 'We offer architectural mapping, 360° dome mapping, interactive mapping, and large-scale outdoor building projections.'],
                                ['question' => 'Can you manage the full event from concept?', 'answer' => 'Absolutely. Our full-service offering covers concept design, vendor coordination, technical production, and on-site execution.'],
                                ['question' => 'What is your cancellation policy?', 'answer' => 'We offer flexible cancellation up to 60 days before the event date. Please contact us for specific terms.'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111110', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'left'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 18. CTA Banner
                    [
                        'id' => 'home-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'title' => 'Ready to Create Something Spectacular?',
                            'text' => 'Connect with our team of visionary producers and design architects to plan your next extraordinary event.',
                            'cta_text' => 'Start Planning Now',
                            'cta_url' => '/contact',
                            'styles' => [
                                'bg_gradient' => 'linear-gradient(135deg, #121210 0%, #251f18 50%, #121210 100%)',
                                'text_color' => '#ffffff',
                                'padding_top' => 100,
                                'padding_bottom' => 100,
                                'align' => 'center',
                                'border_style' => 'solid',
                                'border_width' => '1px',
                                'border_color' => 'rgba(197,168,128,0.3)',
                            ],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],
                ],
                'meta_title' => 'Lumira Media | Visuals That Elevate — Premium Event Production',
                'meta_description' => 'Lumira Media is a premier event management and production agency specializing in bespoke designs, immersive visuals, lighting, and seamless execution for any scale.',
                'meta_keywords' => 'event production, event management, lighting design, immersive visuals, corporate events, luxury parties, projection mapping',
            ],

            // ── ABOUT PAGE ────────────────────────────────────────────────────────────
            [
                'slug' => 'about',
                'title' => 'About Us',
                'blocks' => [
                    // 1. Hero Banner
                    [
                        'id' => 'about-hero',
                        'type' => 'hero',
                        'data' => [
                            'title' => 'Our Creative Vision & Legacy',
                            'subtitle' => 'Pioneering sensory experiences and masterclass productions since 2010.',
                            'cta_text' => 'Get in Touch',
                            'cta_url' => '/contact',
                            'styles' => [
                                'bg_image' => 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1600&q=80',
                                'bg_color' => '#121210',
                                'text_color' => '#ffffff',
                                'padding_top' => 160,
                                'padding_bottom' => 160,
                                'align' => 'center',
                            ],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 2. Selected Work Portfolio Showcase
                    [
                        'id' => 'about-selected-work',
                        'type' => 'portfolio_selected_work',
                        'data' => [
                            'cover_image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80',
                            'cover_label' => 'CREATIVE SHOWCASE',
                            'cover_title' => 'About Lumira Media Architecture',
                            'brand_name' => 'VISUALS THAT ELEVATE',
                            'about_text' => 'Lumira Media was established to transform physical spaces into breathing works of art. Our team of lighting architects, audio engineers, and luxury event producers merge spatial audio, 4K LED, and live orchestral storytelling into unforgettable experiences.',
                            'featured_title' => 'SELECTED PRODUCTIONS & CASE STUDIES',
                            'projects' => [
                                ['title' => 'Vogue Met Gala Runway 2025', 'category' => 'Fashion & Luxury', 'image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80', 'link' => '/events'],
                                ['title' => 'BMW Electric Launch Summit', 'category' => 'Automotive & Tech', 'image' => 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80', 'link' => '/events'],
                                ['title' => 'Aurora Symphony Light Dome', 'category' => 'Concert Production', 'image' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80', 'link' => '/events'],
                            ],
                            'highlight_stats' => [
                                ['number' => '1,200+', 'label' => "Global\nEvents"],
                                ['number' => '4K LED', 'label' => "Spatial\nDisplays"],
                                ['number' => '100%', 'label' => "Flawless\nExecution"],
                            ],
                            'styles' => ['bg_color' => '#121210', 'text_color' => '#ffffff', 'padding_top' => 0, 'padding_bottom' => 0],
                            'advanced' => ['animation' => 'slide-up', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 3. Brand Story Quadrants Widget
                    [
                        'id' => 'about-quadrants',
                        'type' => 'brand_story_quadrants',
                        'data' => [
                            'title' => 'THE PILLARS OF LUMIRA MEDIA',
                            'subtitle' => "Architectural Scale.\nUncompromising Craftsmanship.",
                            'desc' => "Lumira Media was established with a singular vision: to transform physical spaces into breathing works of art. From NYC light studios to global arenas, our productions merge spatial audio, 4K LED, and live orchestral storytelling.",
                            'top_image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&q=80',
                            'q1_title' => 'WHO WE ARE',
                            'q1_text' => "We are a multidisciplinary team of lighting architects, audio engineers, and luxury event producers dedicated to engineering moments of awe.",
                            'q2_title' => 'WHAT WE DO',
                            'q2_items' => ['Projection Mapping', '4K LED Staging', 'Spatial Audio Systems', 'Luxury Galas', 'VIP Hospitality', 'Festival Logistics'],
                            'q3_title' => 'OUR MISSION',
                            'q3_text' => 'To design and execute live events that set a global benchmark for visual and acoustic excellence.',
                            'q3_sub_title' => 'OUR VISION',
                            'q3_sub_text' => 'To remain the definitive choice for Fortune 500 brands, cultural icons, and luxury galas worldwide.',
                            'q4_title' => 'WHAT MAKES US DIFFERENT',
                            'q4_items' => [
                                ['label' => 'Technical Mastery', 'desc' => 'Proprietary spatial audio and synchronized 4K projection mapping.'],
                                ['label' => 'Turnkey Operations', 'desc' => 'End-to-end execution from architectural blueprint to final strike.'],
                            ],
                            'footer_left' => 'ESTABLISHED 2010 — NEW YORK CITY',
                            'footer_right' => 'GLOBAL PRODUCTION FOOTPRINT',
                            'styles' => ['bg_color' => '#ffffff', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'slide-up', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 4. Our Story (2 columns)
                    [
                        'id' => 'about-story-section',
                        'type' => 'section_container',
                        'data' => [
                            'columns' => 2,
                            'gap' => '4rem',
                            'styles' => ['bg_color' => '#fcfbfa', 'padding_top' => 100, 'padding_bottom' => 100],
                            'col1_blocks' => [
                                [
                                    'id' => 'about-story-text',
                                    'type' => 'rich_text',
                                    'data' => [
                                        'title' => 'Our Journey & Craftsmanship',
                                        'text' => "Lumira Media was founded with a single mission: to create visuals that elevate how people experience live events. What began as a small creative studio in New York has grown into a globally recognised event production powerhouse.\n\nOur team of designers, engineers, and producers push technical boundaries to build experiences that resonate. Every projection-mapped wall, precisely balanced sound system, and custom-tailored lighting arrangement is executed to draw attendees into a shared narrative.\n\nWe believe live events are not mere gatherings — they are opportunities to create visceral memories that connect people, brands, and ideas in ways that last a lifetime.",
                                        'styles' => ['bg_color' => 'transparent', 'text_color' => '#555550', 'padding_top' => 0, 'padding_bottom' => 0, 'align' => 'left'],
                                        'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                                    ],
                                ]
                            ],
                            'col2_blocks' => [
                                ['id' => 'about-counter-1', 'type' => 'counter', 'data' => ['title' => 'Years of Excellence', 'end_number' => '14', 'suffix' => '+', 'duration' => '2', 'description' => 'delivering premium productions', 'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 28, 'padding_bottom' => 28, 'align' => 'center', 'border_style' => 'solid', 'border_width' => '1px', 'border_color' => '#e6e4df', 'border_radius' => '8'], 'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => '']]],
                                ['id' => 'about-counter-2', 'type' => 'counter', 'data' => ['title' => 'Productions Delivered', 'end_number' => '1200', 'suffix' => '+', 'duration' => '2', 'description' => 'events from intimate to stadium-scale', 'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 28, 'padding_bottom' => 28, 'align' => 'center', 'border_style' => 'solid', 'border_width' => '1px', 'border_color' => '#e6e4df', 'border_radius' => '8', 'margin_top' => '16px'], 'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => '']]],
                                ['id' => 'about-counter-3', 'type' => 'counter', 'data' => ['title' => 'Team Members', 'end_number' => '85', 'suffix' => '+', 'duration' => '2', 'description' => 'creatives, engineers, and producers', 'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 28, 'padding_bottom' => 28, 'align' => 'center', 'border_style' => 'solid', 'border_width' => '1px', 'border_color' => '#e6e4df', 'border_radius' => '8', 'margin_top' => '16px'], 'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => '']]],
                            ],
                        ],
                    ],



                    // 6. Brand Voice Showcase Widget
                    [
                        'id' => 'about-voice-showcase',
                        'type' => 'brand_voice_showcase',
                        'data' => [
                            'title' => 'BRAND VOICE & TONE GUIDELINES',
                            'subtitle' => 'How Lumira Media Communicates Across Global Channels',
                            'desc' => 'Our voice reflects precision, artistic sophistication, and quiet authority. We speak with clarity, confidence, and respect for our craft.',
                            'nutshell_title' => 'OUR VOICE IN A NUTSHELL',
                            'nutshell_text' => 'Sophisticated, authoritative, and deeply committed to artistic excellence. We let our work speak through precision.',
                            'nutshell_badge' => 'ELEVATED & INTENTIONAL',
                            'how_speak_title' => 'HOW WE SPEAK',
                            'how_speak_text' => 'We use active, architectural language that highlights sensory detail, acoustic clarity, and flawless event execution.',
                            'voice_is' => [
                                ['title' => 'Elevated', 'desc' => 'Refined terminology that respects high-end event design.'],
                                ['title' => 'Authoritative', 'desc' => 'Backed by 14+ years of global production engineering.'],
                                ['title' => 'Artistic', 'desc' => 'Treating every stage as a custom canvas.'],
                            ],
                            'communicate_title' => 'HOW WE COMMUNICATE',
                            'communicate_items' => [
                                ['label' => 'Focus on Immersion', 'desc' => 'Describe how lighting, sound, and staging evoke emotion.'],
                                ['label' => 'Architectural Precision', 'desc' => 'Detail acoustic specs, LED resolution, and spatial design.'],
                                ['label' => 'Client Partnership', 'desc' => 'Frame projects as collaborative masterclass productions.'],
                            ],
                            'voice_not_title' => 'OUR VOICE IS NOT',
                            'voice_not_items' => [
                                ['label' => 'Not Hasty or Cheap', 'desc' => 'We never use terms like "budget quick fix" or "shortcut setups".'],
                                ['label' => 'Not Over-Hyped', 'desc' => 'We avoid empty buzzwords; we present verified production metrics.'],
                                ['label' => 'Not Generic', 'desc' => 'We avoid standard template phrasing; every message is tailored.'],
                            ],
                            'examples_title' => 'EXAMPLES IN ACTION',
                            'examples' => [
                                ['scenario' => 'Product Launch Quote', 'voice' => 'Architectural & Immersive', 'example' => 'Engineering a 360° projection reveal that captivates 1,200 attendees.', 'why' => 'Focuses on visual impact and attendee scale.'],
                                ['scenario' => 'Gala Sponsorship', 'voice' => 'Sophisticated & VIP', 'example' => 'Partnering with global luxury icons for an unforgettable gala evening.', 'why' => 'Conveys high status and prestige.'],
                            ],
                            'principles_title' => 'KEY PRINCIPLES THAT GUIDE OUR VOICE',
                            'principles' => [
                                ['title' => 'Artistry', 'desc' => 'Every lighting cue is intentional.'],
                                ['title' => 'Precision', 'desc' => 'Flawless timing across all stages.'],
                                ['title' => 'Elegance', 'desc' => 'Subtle luxury without noise.'],
                            ],
                            'quote_text' => '“True luxury in event production is invisible timing paired with unforgettable visuals.”',
                            'quote_sub' => 'MARCUS DELACROIX — CREATIVE DIRECTOR',
                            'styles' => ['bg_color' => '#ffffff', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 7. Mission / Vision / Values
                    [
                        'id' => 'about-mvv',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Our Foundations',
                            'subtitle' => 'The principles that guide every production we undertake.',
                            'features' => [
                                ['title' => 'Our Mission', 'desc' => 'To design and execute breathtaking events that leave a lasting mark, through technical mastery and absolute visual excellence.'],
                                ['title' => 'Our Vision', 'desc' => 'To be the premier global event management agency, synonymous with sophistication, innovation, and flawless execution.'],
                                ['title' => 'Our Values', 'desc' => 'Integrity, creativity, and precision drive every project. We treat each event as a unique work of art deserving the utmost care.'],
                                ['title' => 'Innovation', 'desc' => 'We continuously invest in the latest technologies — from AI-driven lighting rigs to real-time spatial audio systems.'],
                                ['title' => 'Sustainability', 'desc' => 'We are committed to eco-conscious production through energy-efficient LED systems and waste-reduction protocols.'],
                                ['title' => 'Excellence', 'desc' => "Every crew member, vendor, and partner is held to the highest professional standard. 'Good enough' simply isn't part of our vocabulary."],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'text_color' => '#111', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 8. Team tabs
                    [
                        'id' => 'about-tabs',
                        'type' => 'tabs_widget',
                        'data' => [
                            'tabs' => [
                                ['label' => 'Leadership', 'content' => "Our leadership team brings together over 50 years of combined experience in event production, broadcast media, and creative direction.\n\n• Marcus Delacroix — Founder & Creative Director: Veteran event architect with credits spanning the Grammy Awards and World Expo.\n• Dr. Priya Nair — Head of Technology: PhD in spatial audio with patents in real-time projection sync.\n• Isabella Fontaine — Head of Client Relations: Former luxury hospitality director, Ritz-Carlton Group.\n• Lucas Brennan — Production Manager: 12 years managing large-scale outdoor festivals worldwide."],
                                ['label' => 'Our Crew', 'content' => "Behind every stunning production is a dedicated crew of over 85 specialists:\n\n• Visual Engineers: Experts in projection mapping, LED wall configuration, and colour grading.\n• Sound Technicians: Certified Avid Pro Tools and d&b audiotechnik engineers.\n• Lighting Designers: PLASA-certified designers skilled in automated rig systems.\n• Set & Stage Builders: Structural specialists who construct custom staging for any venue.\n• Event Coordinators: Certified project managers ensuring every detail is executed on time."],
                                ['label' => 'Our Clients', 'content' => "We are proud to have partnered with some of the world's most respected organisations:\n\n• Global Fortune 500 companies — Apple, Goldman Sachs, BMW Group\n• International cultural institutions — The Louvre, National Geographic\n• Non-profits and foundations — UN Climate Summit, WEF Davos\n• Leading entertainment brands — Sony Music, Atlantic Records\n• Premium luxury brands — Louis Vuitton, Rolex, Four Seasons"],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 80, 'padding_bottom' => 80],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 9. Behind the scenes gallery
                    [
                        'id' => 'about-gallery',
                        'type' => 'gallery',
                        'data' => [
                            'title' => 'Behind the Scenes & Production Floor',
                            'layout' => 'grid',
                            'images' => [
                                ['url' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80', 'caption' => 'Aura Digital Gala — Projection Hall'],
                                ['url' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80', 'caption' => 'Summit 2026 — Main Stage'],
                                ['url' => 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80', 'caption' => 'Luminescent Sessions — Light Forest'],
                                ['url' => 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80', 'caption' => 'Ethereal Wedding — Grand Ballroom'],
                                ['url' => 'https://images.unsplash.com/photo-1561489413-985b06da5bee?w=800&q=80', 'caption' => 'Neon Horizon Festival — LED Dome'],
                                ['url' => 'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=800&q=80', 'caption' => 'Heritage Awards — Stage Design'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'text_color' => '#111', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 10. Testimonials
                    [
                        'id' => 'about-testimonials',
                        'type' => 'testimonials',
                        'data' => [
                            'title' => 'Voices from Our Partners',
                            'testimonials' => [
                                ['quote' => 'Lumira is not just a vendor — they are creative partners who genuinely care about your vision. Their attention to detail is unmatched.', 'author' => 'Marcus Webb', 'position' => 'Events Director, BMW Group'],
                                ['quote' => "Working with Lumira felt like collaborating with world-class artists. Every single element was crafted to perfection.", 'author' => 'Natalie Rhodes', 'position' => 'Brand Experience Manager, Sony Music'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // 11. CTA Banner
                    [
                        'id' => 'about-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'title' => 'Let\'s Build Something Extraordinary',
                            'text' => 'Bring your vision to life with the Lumira team. We are ready when you are.',
                            'cta_text' => 'Contact Our Team',
                            'cta_url' => '/contact',
                            'styles' => ['bg_gradient' => 'linear-gradient(135deg, #121210 0%, #251f18 100%)', 'text_color' => '#ffffff', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center', 'border_style' => 'solid', 'border_width' => '1px', 'border_color' => 'rgba(197,168,128,0.3)'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],
                ],
                'meta_title' => 'About Us | Lumira Media — Event Architects',
                'meta_description' => 'Discover the story, mission, and creative vision behind Lumira Media, the architects of high-end, immersive event productions.',
                'meta_keywords' => 'about lumira media, event agency team, corporate galas, event production company',
            ],

            // ── EVENTS PAGE ───────────────────────────────────────────────────────────
            [
                'slug' => 'events',
                'title' => 'Events',
                'blocks' => [
                    // Hero Split Banner
                    [
                        'id' => 'events-title',
                        'type' => 'hero_split',
                        'data' => [
                            'tag' => 'PRODUCTION PORTFOLIO & CALENDAR',
                            'title' => 'Signature Event Productions & Experiences',
                            'subtitle' => 'Browse our upcoming public galas, immersive art exhibitions, music festivals, and corporate summits.',
                            'bullet_1' => 'Filter by Event Category & Ticket Availability',
                            'bullet_2' => 'View Full Stage Specifications & Direct Links',
                            'bullet_3' => 'Book VIP Packages & Private Consultations',
                            'cta_text' => 'Book Private Consultation',
                            'cta_url' => '/contact',
                            'image_url' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&q=80',
                            'styles' => ['bg_color' => '#121210', 'text_color' => '#ffffff', 'padding_top' => 120, 'padding_bottom' => 100],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Event Categories Grid Widget
                    [
                        'id' => 'events-categories-widget',
                        'type' => 'event_categories',
                        'data' => [
                            'title' => 'Filter by Production Category',
                            'subtitle' => 'Select a category to view specialized stage designs and scheduled galas.',
                            'categories' => [
                                ['name' => 'Corporate Galas', 'count' => '14 Productions', 'image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'],
                                ['name' => 'Music & Festivals', 'count' => '28 Festivals', 'image' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80'],
                                ['name' => 'Luxury Weddings', 'count' => '19 Celebrations', 'image' => 'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=800&q=80'],
                                ['name' => 'Tech & Product Launch', 'count' => '12 Summits', 'image' => 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Events List Feed Grid Widget
                    [
                        'id' => 'events-list-placeholder',
                        'type' => 'events_list',
                        'data' => [
                            'styles' => ['bg_color' => '#fcfbfa', 'text_color' => '#111110', 'padding_top' => 80, 'padding_bottom' => 80],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Venues & Staging Showcase Widget
                    [
                        'id' => 'events-venue-showcase',
                        'type' => 'venue_stage_showcase',
                        'data' => [
                            'layout' => 'featured_split',
                            'title' => 'Featured Production Venues & Staging',
                            'subtitle' => 'Our custom-engineered venues and modular staging solutions available for booking.',
                            'venues' => [
                                ['name' => 'Skyline Grand Ballroom', 'location' => 'Metropolitan Center', 'capacity' => 'Up to 2,500 Guests', 'spec' => '360° Projection & 4K LED', 'image' => 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80'],
                                ['name' => 'Dome Sound Theater', 'location' => 'Innovation District', 'capacity' => 'Up to 1,200 Guests', 'spec' => 'Dolby Spatial Audio', 'image' => 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80'],
                                ['name' => 'Outdoor Amphitheater', 'location' => 'Waterfront Park', 'capacity' => 'Up to 8,000 Guests', 'spec' => 'Custom Concert Staging', 'image' => 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&q=80'],
                            ],
                            'styles' => ['bg_color' => '#121210', 'text_color' => '#ffffff', 'padding_top' => 100, 'padding_bottom' => 100, 'align' => 'center'],
                            'advanced' => ['animation' => 'fade-in', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Event Types We Produce
                    [
                        'id' => 'events-services-banner',
                        'type' => 'features',
                        'data' => [
                            'title' => 'Event Types We Produce',
                            'subtitle' => 'Our expertise spans every category of live experience.',
                            'features' => [
                                ['title' => 'Conferences & Summits', 'desc' => 'Multi-day conferences with keynote stages, panel areas, and AV broadcast support.'],
                                ['title' => 'Galas & Award Nights', 'desc' => 'Black-tie award ceremonies with dramatic reveal lighting and custom trophies.'],
                                ['title' => 'Concerts & Festivals', 'desc' => 'Outdoor and indoor music productions with world-class PA systems and LED rigs.'],
                                ['title' => 'Product Launches', 'desc' => 'High-impact product reveals with projection and live social media integration.'],
                                ['title' => 'Wedding Productions', 'desc' => 'Luxury wedding experiences with bespoke floral, lighting and entertainment curation.'],
                                ['title' => 'Pop-Up Experiences', 'desc' => 'Branded immersive pop-up installations for retail and experiential marketing.'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Production Pricing Packages
                    [
                        'id' => 'events-pricing',
                        'type' => 'pricing',
                        'data' => [
                            'title' => 'Event Pricing & Service Packages',
                            'plans' => [
                                [
                                    'tier' => 'Essentials',
                                    'price' => '$2,500',
                                    'highlighted' => false,
                                    'features' => ['Up to 150 guests', 'Basic stage & lighting', 'Sound system setup', 'Event coordinator', 'Post-event report'],
                                ],
                                [
                                    'tier' => 'Premiere',
                                    'price' => '$7,500',
                                    'highlighted' => true,
                                    'features' => ['Up to 500 guests', 'Custom LED wall', '4K projection mapping', 'Premium sound engineering', 'Dedicated production crew', 'Live streaming support', 'Full branding package'],
                                ],
                                [
                                    'tier' => 'Grand Gala',
                                    'price' => 'Custom',
                                    'highlighted' => false,
                                    'features' => ['Unlimited guest capacity', 'Multi-venue productions', 'Full immersive environment', 'International crew', 'Celebrity entertainment booking', 'VIP hospitality management', 'On-demand media production'],
                                ],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'text_color' => '#111', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // CTA Banner
                    [
                        'id' => 'events-cta',
                        'type' => 'cta_banner',
                        'data' => [
                            'title' => 'Want a Private Event Quote?',
                            'text' => 'Our consultants are available to discuss your vision and provide a detailed production proposal.',
                            'cta_text' => 'Request a Proposal',
                            'cta_url' => '/contact',
                            'styles' => ['bg_gradient' => 'linear-gradient(135deg, #121210 0%, #251f18 100%)', 'text_color' => '#ffffff', 'padding_top' => 90, 'padding_bottom' => 90, 'align' => 'center', 'border_style' => 'solid', 'border_width' => '1px', 'border_color' => 'rgba(197,168,128,0.3)'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],
                ],
                'meta_title' => 'Events Portfolio | Lumira Media',
                'meta_description' => 'Explore the calendar of upcoming public events and view details of our luxury corporate and private showcases.',
                'meta_keywords' => 'upcoming events, event portfolio, corporate galas portfolio, music festivals',
            ],

            // ── CONTACT PAGE ──────────────────────────────────────────────────────────
            [
                'slug' => 'contact',
                'title' => 'Contact Us',
                'blocks' => [
                    [
                        'id' => 'contact-hero',
                        'type' => 'hero',
                        'data' => [
                            'title' => "Let's Create Something Extraordinary",
                            'subtitle' => 'Get in touch with our team to start planning your next visual production or grand gala.',
                            'cta_text' => null,
                            'cta_url' => null,
                            'styles' => ['bg_color' => '#121210', 'bg_gradient' => 'linear-gradient(135deg, #121210 0%, #1e1c18 100%)', 'text_color' => '#ffffff', 'padding_top' => 120, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Contact Info & Working Form Widget
                    [
                        'id' => 'contact-info-block',
                        'type' => 'contact_info',
                        'data' => [
                            'title' => 'Reach Our Production Team',
                            'subtitle' => 'Our production consultants are available Monday to Friday. We respond to all inquiries within 24 hours.',
                            'phone' => '+1 (800) 555-0199',
                            'email' => 'hello@lumiramedia.com',
                            'address' => '742 Evergreen Terrace, New York, NY 10001',
                            'working_hours' => 'Mon – Fri: 9:00 AM – 6:00 PM EST',
                            'form_title' => 'Send Us A Message',
                            'form_subtitle' => 'Fill in the form below and our team will get back to you with a detailed proposal.',
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 90, 'padding_bottom' => 90],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Headquarter Venue Showcase Widget
                    [
                        'id' => 'contact-venue-showcase',
                        'type' => 'venue_stage_showcase',
                        'data' => [
                            'layout' => 'grid',
                            'title' => 'Visit Our NYC Production Studio',
                            'subtitle' => 'Schedule a private walkthrough of our projection lab and spatial audio testing theater.',
                            'venues' => [
                                ['name' => 'Lumira Studio A — Projection Lab', 'location' => 'New York Headquarters', 'capacity' => 'Private Demos', 'spec' => '4K Projection & Holograms', 'image' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'],
                                ['name' => 'Lumira Studio B — Acoustic Theater', 'location' => 'New York Headquarters', 'capacity' => 'Up to 50 VIPs', 'spec' => 'Spatial Audio Array', 'image' => 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'padding_top' => 80, 'padding_bottom' => 80, 'align' => 'center'],
                            'advanced' => ['animation' => 'slide-up', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // Social Links Banner Widget
                    [
                        'id' => 'contact-social',
                        'type' => 'social_links',
                        'data' => [
                            'links' => [
                                ['platform' => 'Instagram', 'url' => 'https://instagram.com/lumiramedia'],
                                ['platform' => 'Facebook', 'url' => 'https://facebook.com/lumiramedia'],
                                ['platform' => 'LinkedIn', 'url' => 'https://linkedin.com/company/lumiramedia'],
                                ['platform' => 'YouTube', 'url' => 'https://youtube.com/@lumiramedia'],
                            ],
                            'styles' => ['bg_color' => '#ffffff', 'text_color' => '#111', 'padding_top' => 50, 'padding_bottom' => 50, 'border_radius' => '8'],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],

                    // FAQs
                    [
                        'id' => 'contact-faqs',
                        'type' => 'faqs',
                        'data' => [
                            'title' => 'Common Inquiries',
                            'items' => [
                                ['question' => 'What information do I need to request a quote?', 'answer' => 'Please share your event date, location, estimated guest count, and a brief description of the experience you envision.'],
                                ['question' => 'Do you travel internationally?', 'answer' => 'Yes — we regularly produce events across North America, Europe, the Middle East, and Asia-Pacific.'],
                                ['question' => 'What is the typical production lead time?', 'answer' => 'Large events need 3–6 months, while smaller productions can be organised in 4–8 weeks depending on complexity.'],
                                ['question' => 'Can I see a portfolio or references?', 'answer' => 'Absolutely. Visit our Events page for production showcases, or contact us for a private portfolio presentation.'],
                            ],
                            'styles' => ['bg_color' => '#fcfbfa', 'text_color' => '#111', 'padding_top' => 80, 'padding_bottom' => 80],
                            'advanced' => ['animation' => 'none', 'css_id' => '', 'css_class' => ''],
                        ],
                    ],
                ],
                'meta_title' => 'Contact Us | Lumira Media — Plan Your Event',
                'meta_description' => 'Reach out to Lumira Media for premium event planning, technical production, and custom visual design services.',
                'meta_keywords' => 'contact event planner, event production contact, hire event designer',
            ],
        ];

        foreach ($pages as $p) {
            $fields = [
                'title' => $p['title'],
                'blocks' => $p['blocks'],
                'meta_title' => $p['meta_title'] ?? null,
                'meta_description' => $p['meta_description'] ?? null,
                'meta_keywords' => $p['meta_keywords'] ?? null,
            ];
            Page::updateOrCreate(['slug' => $p['slug']], $fields);
        }

        // ─── 4. Events (10 rich dummy events with full details & galleries) ────────────
        $events = [
            [
                'title' => 'Aura: The Digital Art & Sound Gala',
                'slug' => 'aura-digital-art-sound-gala',
                'description' => "An evening dedicated to exploring the intersection of light, sound, and technology. Aura features projection mapping, live electronic orchestra, and interactive generative art installations that react to guest movements.\n\nEnjoy access to custom audio lounges, state-of-the-art visual domes, Michelin-curated dining, and exclusive after-party experiences.",
                'event_date' => date('Y-m-d', strtotime('+30 days')),
                'location' => 'Metropolitan Center, Hall A — New York',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
                    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
                    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80',
                ],
                'custom_fields' => [
                    ['label' => 'Duration', 'value' => '5 Hours'],
                    ['label' => 'Ticket Price', 'value' => '$120 – $350'],
                    ['label' => 'Organizer', 'value' => 'Lumira Arts Division'],
                    ['label' => 'Capacity', 'value' => '500 Guests'],
                    ['label' => 'Dress Code', 'value' => 'Smart Casual'],
                    ['label' => 'Category', 'value' => 'Art & Culture'],
                ],
                'meta_title' => 'Aura: Digital Art & Sound Gala | Lumira Media',
                'meta_description' => 'Experience Aura, a digital art and sound gala featuring immersive projection mapping and interactive installations.',
                'meta_keywords' => 'digital art gala, projection mapping event, sound gala, immersive experience',
            ],
            [
                'title' => 'Summit 2026: Tech Innovation Forum',
                'slug' => 'summit-2026-tech-innovation-forum',
                'description' => "The premier conference for emerging technologies, artificial intelligence, and visual media. Summit 2026 hosts keynote speeches, panel discussions, and hands-on workshops with industry leaders.\n\nConnect with over 1,000 professionals, view emerging product showcases, and hear from panels representing global technology funds. Lumira Media handles the complete technical production.",
                'event_date' => date('Y-m-d', strtotime('+45 days')),
                'location' => 'Silicon Valley Convention Arena — San Jose, CA',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80',
                    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
                    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80',
                ],
                'custom_fields' => [
                    ['label' => 'Duration', 'value' => '2 Days'],
                    ['label' => 'Ticket Price', 'value' => 'Free / Invite Only'],
                    ['label' => 'Organizer', 'value' => 'Venture Capital Group'],
                    ['label' => 'Keynote Speaker', 'value' => 'Dr. Aris Vane'],
                    ['label' => 'Expected Attendees', 'value' => '1,200+'],
                    ['label' => 'Category', 'value' => 'Conference & Tech'],
                ],
                'meta_title' => 'Summit 2026: Tech Innovation Forum | Lumira Media',
                'meta_description' => 'Join the tech innovators at Summit 2026 — AI, visual media, and tech breakthroughs with premium multi-sensory staging.',
                'meta_keywords' => 'tech forum, innovation conference, silicon valley, lumira summit',
            ],
            [
                'title' => 'Luminescent Summer Sessions',
                'slug' => 'luminescent-summer-sessions',
                'description' => "A luxury outdoor summer concert series under the stars. Luminescent features acoustic performances from top-tier artists, gourmet food pairings, and a fully custom-built outdoor light forest that synchronises with the acoustic tempos.\n\nEnjoy an intimate atmosphere with vintage wine lists, lounge seating, and acoustic arrays providing crystal-clear sound across the vineyard.",
                'event_date' => date('Y-m-d', strtotime('+60 days')),
                'location' => 'Whistler Vineyard Estates — Napa Valley, CA',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80',
                    'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&q=80',
                ],
                'custom_fields' => [
                    ['label' => 'Dress Code', 'value' => 'Elegant Alabaster'],
                    ['label' => 'Ticket Price', 'value' => '$200 – $450'],
                    ['label' => 'Organizer', 'value' => 'Whistler Vineyard & Lumira'],
                    ['label' => 'Capacity', 'value' => '200 Guests'],
                    ['label' => 'Catering', 'value' => 'Acoustic Pairings Menu'],
                    ['label' => 'Category', 'value' => 'Music & Lifestyle'],
                ],
                'meta_title' => 'Luminescent Summer Sessions — Vineyard Concert Series',
                'meta_description' => 'An elegant acoustic concert under the stars in the vineyards, with custom light arrays and gourmet dining.',
                'meta_keywords' => 'vineyard concert, summer concert, luxury outdoor event, luminescent sessions',
            ],
            [
                'title' => 'Ethereal: A Luxury Wedding Experience',
                'slug' => 'ethereal-luxury-wedding-experience',
                'description' => "Ethereal is Lumira Media's flagship luxury wedding concept — an ultra-high-end wedding production experience available for exclusive bookings. This showcase event demonstrates the full scope of our bespoke wedding capabilities.\n\nGuests experience floral architecture, custom projection mapped ceilings, holographic table centrepieces, and a string quartet synchronised with ambient lighting shifts throughout the ceremony and reception.",
                'event_date' => date('Y-m-d', strtotime('+75 days')),
                'location' => 'The Grand Meridian Ballroom — Chicago, IL',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1519671282429-b44660ead0a7?w=800&q=80',
                    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80',
                ],
                'custom_fields' => [
                    ['label' => 'Ticket Price', 'value' => 'Private Invitation'],
                    ['label' => 'Organizer', 'value' => 'Lumira Weddings'],
                    ['label' => 'Capacity', 'value' => '120 Guests'],
                    ['label' => 'Dress Code', 'value' => 'Black Tie'],
                    ['label' => 'Catering', 'value' => '7-Course Tasting Menu'],
                    ['label' => 'Category', 'value' => 'Wedding & Private Event'],
                ],
                'meta_title' => 'Ethereal: A Luxury Wedding Experience | Lumira Media',
                'meta_description' => 'Ethereal is Lumira Media\'s premium wedding production showcase — bespoke floral, holographic centrepieces, and projection mapped ceilings.',
                'meta_keywords' => 'luxury wedding production, bespoke wedding, wedding design, lumira weddings',
            ],
            [
                'title' => 'Neon Horizon: Electronic Music Festival',
                'slug' => 'neon-horizon-electronic-music-festival',
                'description' => "Neon Horizon is a two-day electronic music festival featuring internationally acclaimed DJs, immersive LED dome installations, and a fully custom-designed festival village.\n\nWith multiple stages, art installations, food villages, and a 360-degree laser dome as the festival centrepiece, Neon Horizon delivers a world-class outdoor festival experience.",
                'event_date' => date('Y-m-d', strtotime('+90 days')),
                'location' => 'Riverside Open Grounds — Austin, TX',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
                    'https://images.unsplash.com/photo-1561489413-985b06da5bee?w=800&q=80',
                ],
                'custom_fields' => [
                    ['label' => 'Duration', 'value' => '2 Days'],
                    ['label' => 'Ticket Price', 'value' => '$85 – $220'],
                    ['label' => 'Stages', 'value' => '4 Stages'],
                    ['label' => 'Expected Crowd', 'value' => '8,000+'],
                    ['label' => 'Category', 'value' => 'Music Festival'],
                    ['label' => 'Age Limit', 'value' => '18+'],
                ],
                'meta_title' => 'Neon Horizon: Electronic Music Festival | Lumira Media',
                'meta_description' => 'A two-day electronic music festival with LED domes, international DJs, and immersive art installations.',
                'meta_keywords' => 'electronic music festival, neon horizon, led dome, DJ festival, outdoor festival',
            ],
            [
                'title' => 'Heritage Gala: A Night of Awards',
                'slug' => 'heritage-gala-awards-night',
                'description' => "The Heritage Gala is an annual black-tie awards ceremony celebrating excellence in business, philanthropy, and the arts. Lumira Media produces the full event environment — from dramatic stage design to personalised award fabrication.\n\nGuests enjoy a five-course dinner, live orchestral performance, and a curated auction for charitable causes. The ceremony is broadcast live on international media.",
                'event_date' => date('Y-m-d', strtotime('+110 days')),
                'location' => 'Langham Grand Hotel Ballroom — London, UK',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Ticket Price', 'value' => '$500 per seat'],
                    ['label' => 'Category', 'value' => 'Award Ceremony'],
                    ['label' => 'Dress Code', 'value' => 'Black Tie'],
                    ['label' => 'Broadcast', 'value' => 'Live on Global Network'],
                    ['label' => 'Seats', 'value' => '350 Guests'],
                    ['label' => 'Charity', 'value' => 'Education Without Borders'],
                ],
                'meta_title' => 'Heritage Gala: Awards Night | Lumira Media',
                'meta_description' => 'An annual black-tie awards ceremony celebrating excellence, produced by Lumira Media with full stage design and live broadcast.',
                'meta_keywords' => 'awards ceremony, black tie gala, lumira awards, heritage gala',
            ],
            [
                'title' => 'Visionary Brand Lab: Product Launch Series',
                'slug' => 'visionary-brand-lab-product-launch',
                'description' => "A curated series of exclusive product launch events for luxury brands. Visionary Brand Lab provides a premium stage for new product reveals with cutting-edge holographic displays, social media integration walls, and interactive demo zones.\n\nEach brand receives a bespoke environment designed around their unique aesthetic — from minimalist Japanese-inspired spaces to bold neo-brutalist galleries.",
                'event_date' => date('Y-m-d', strtotime('+20 days')),
                'location' => 'Design District Warehouse — Miami, FL',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Ticket Price', 'value' => 'Media & Trade Only'],
                    ['label' => 'Category', 'value' => 'Product Launch'],
                    ['label' => 'Duration', 'value' => '3 Hours per Session'],
                    ['label' => 'Sessions', 'value' => '4 Brand Launches'],
                    ['label' => 'Capacity', 'value' => '150 per session'],
                ],
                'meta_title' => 'Visionary Brand Lab: Product Launch Series | Lumira Media',
                'meta_description' => 'A premium product launch event series with holographic displays and bespoke brand environments, produced by Lumira Media.',
                'meta_keywords' => 'product launch event, brand activation, holographic display, luxury brand launch',
            ],
            [
                'title' => 'Elysian Rooftop: Sky-High Networking Mixer',
                'slug' => 'elysian-rooftop-networking-mixer',
                'description' => "An exclusive rooftop networking event designed for executives, creatives, and entrepreneurs. Elysian Rooftop combines breathtaking city views with premium cocktails, ambient jazz, and curated conversation spaces.\n\nLumira designs the rooftop environment with architectural lighting, branded lounge furniture, and a digital art installation that responds to city sounds in real time.",
                'event_date' => date('Y-m-d', strtotime('+15 days')),
                'location' => 'Elysian Tower Rooftop — Los Angeles, CA',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Ticket Price', 'value' => '$75 per person'],
                    ['label' => 'Category', 'value' => 'Networking & Business'],
                    ['label' => 'Duration', 'value' => '3 Hours'],
                    ['label' => 'Capacity', 'value' => '80 Guests'],
                    ['label' => 'Dress Code', 'value' => 'Smart Casual'],
                ],
                'meta_title' => 'Elysian Rooftop Networking Mixer | Lumira Media',
                'meta_description' => 'An exclusive rooftop networking event in LA with architectural lighting, ambient jazz, and curated cocktail experiences.',
                'meta_keywords' => 'rooftop event, networking mixer, executive event, lumira mixer',
            ],
            [
                'title' => 'Aqua: Charity Gala for Ocean Conservation',
                'slug' => 'aqua-charity-gala-ocean-conservation',
                'description' => "Aqua is a charity gala benefiting global ocean conservation initiatives. The event environment is fully inspired by the ocean — from 360-degree underwater projection environments to immersive soundscapes of marine life.\n\nGuests enjoy fine dining, a live auction of ocean-inspired artworks, and a keynote address from leading marine conservationists. 100% of ticket proceeds go directly to the Ocean Heritage Fund.",
                'event_date' => date('Y-m-d', strtotime('+55 days')),
                'location' => 'Aquarium Grand Event Hall — Seattle, WA',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Ticket Price', 'value' => '$250 – $1,000'],
                    ['label' => 'Category', 'value' => 'Charity & Fundraiser'],
                    ['label' => 'Proceeds', 'value' => 'Ocean Heritage Fund'],
                    ['label' => 'Dress Code', 'value' => 'Ocean Blue Formal'],
                    ['label' => 'Capacity', 'value' => '300 Guests'],
                ],
                'meta_title' => 'Aqua: Charity Gala for Ocean Conservation | Lumira Media',
                'meta_description' => 'A stunning charity gala with underwater projection environments benefiting ocean conservation. Hosted by Lumira Media.',
                'meta_keywords' => 'charity gala, ocean conservation event, aqua gala, fundraiser event, seattle gala',
            ],
            [
                'title' => 'Kinetic: Contemporary Dance & Visual Art',
                'slug' => 'kinetic-dance-visual-art',
                'description' => "Kinetic is an avant-garde performance event that merges contemporary dance with real-time generative visual art. Performers and visual projections interact live — dancer movements trigger and reshape the visual environment.\n\nThe result is a never-repeated, fully unique experience for every performance. Kinetic challenges the boundary between performer and spectator, technology and humanity.",
                'event_date' => date('Y-m-d', strtotime('+40 days')),
                'location' => 'The Lumina Arts Centre — San Francisco, CA',
                'status' => 'published',
                'image_path' => 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200&q=80',
                'custom_fields' => [
                    ['label' => 'Duration', 'value' => '90 Minutes'],
                    ['label' => 'Ticket Price', 'value' => '$45 – $120'],
                    ['label' => 'Performances', 'value' => '6 Nights'],
                    ['label' => 'Capacity', 'value' => '400 per night'],
                    ['label' => 'Category', 'value' => 'Arts & Performance'],
                ],
                'meta_title' => 'Kinetic: Contemporary Dance & Visual Art | Lumira Media',
                'meta_description' => 'An avant-garde performance event merging contemporary dance with real-time generative visuals, produced by Lumira Media.',
                'meta_keywords' => 'contemporary dance event, visual art performance, avant garde, generative art show',
            ],
        ];

        foreach ($events as $e) {
            Event::updateOrCreate(['slug' => $e['slug']], $e);
        }

        // ─── 5. Global Settings ───────────────────────────────────────────────────────
        $settings = [
            'site_name' => 'Lumira Media',
            'site_tagline' => 'Visuals That Elevate',
            'address' => '742 Evergreen Terrace, New York, NY 10001',
            'default_meta_title' => 'Lumira Media | Visuals That Elevate',
            'default_meta_description' => 'Bespoke event planning, technical production, and visual art installations that elevate experiences.',
            'default_meta_keywords' => 'event production, event coordination, visuals, lighting systems, audio engineering',
            'facebook' => 'https://facebook.com/lumiramedia',
            'instagram' => 'https://instagram.com/lumiramedia',
            'linkedin' => 'https://linkedin.com/company/lumiramedia',
            'youtube' => 'https://youtube.com/@lumiramedia',
            'contact_email' => 'hello@lumiramedia.com',
            'contact_phone' => '+1 (800) 555-0199',
            // Global Theme & Typography Settings
            'site_theme' => 'light',
            'primary_color' => '#c5a880',
            'global_text_color' => '#1a1a18',
            'global_heading_color' => '#1a1a18',
            'global_button_bg' => '#c5a880',
            'global_button_text' => '#111110',
            'global_bg_color' => '#fcfbfa',
            'h1_size' => '2.5rem',
            'h2_size' => '2rem',
            'h3_size' => '1.5rem',
            'h4_size' => '1.25rem',
            'h5_size' => '1.1rem',
            'h6_size' => '1rem',
            // SMTP Settings
            'mail_host' => 'sandbox.smtp.mailtrap.io',
            'mail_port' => '2525',
            'mail_username' => 'demo_smtp_user',
            'mail_password' => 'demo_smtp_pass',
            'mail_encryption' => 'tls',
            'mail_from_address' => 'no-reply@lumiramedia.com',
        ];

        foreach ($settings as $k => $v) {
            Setting::updateOrCreate(['key' => $k], ['value' => $v]);
        }
    }
}
