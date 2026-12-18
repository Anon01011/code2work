import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { getSiteName, getSiteTagline, resolveBrandTokens } from '@/lib/branding';

export default function Home({ page, featuredEvents = [], latestPosts = [], courses = [], instructors = [], materials = [], lmsStats = {} }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);
    const tagline = getSiteTagline(settings);
    const fallbackTitle = tagline ? `${siteName} | ${tagline}` : siteName;

    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title ? resolveBrandTokens(page.meta_title, settings) : fallbackTitle}</title>
                <meta name="description" content={page?.meta_description || settings?.default_meta_description || `${siteName} learning management and career training platform.`} />
                <meta name="keywords" content={page?.meta_keywords || settings?.default_meta_keywords || siteName} />
            </Head>

            <BlockRenderer
                blocks={page?.blocks || []}
                featuredEvents={featuredEvents}
                courses={courses}
                latestPosts={latestPosts}
                instructors={instructors}
                materials={materials}
                lmsStats={lmsStats}
                isPublic={true}
            />
        </PublicLayout>
    );
}
