import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { getSiteName, pageTitle, resolveBrandTokens } from '@/lib/branding';

export default function Programs({ page, courses = [] }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);

    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title ? resolveBrandTokens(page.meta_title, settings) : pageTitle(page?.title || 'Programs', settings)}</title>
                <meta name="description" content={page?.meta_description || `Explore ${siteName} Full Stack Development and Data Science programs.`} />
                <meta name="keywords" content={page?.meta_keywords || `${siteName}, programs, full stack development, data science`} />
            </Head>

            <BlockRenderer
                blocks={page?.blocks || []}
                courses={courses}
                isPublic={true}
            />
        </PublicLayout>
    );
}
