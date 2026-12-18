import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { getSiteName, pageTitle, resolveBrandTokens } from '@/lib/branding';

export default function LearningResources({ page }) {
    const { settings } = usePage().props;
    const siteName = getSiteName(settings);

    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title ? resolveBrandTokens(page.meta_title, settings) : pageTitle(page?.title || 'Learning Resources', settings)}</title>
                <meta name="description" content={page?.meta_description || `Free ${siteName} learning guides for Python, JavaScript, React, Java, SQL, and Data Science.`} />
                <meta name="keywords" content={page?.meta_keywords || 'Python, JavaScript, React, Java, SQL, Data Science'} />
            </Head>

            <BlockRenderer
                blocks={page?.blocks || []}
                isPublic={true}
            />
        </PublicLayout>
    );
}
