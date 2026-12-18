import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';
import { pageTitle, resolveBrandTokens } from '@/lib/branding';

export default function DynamicPage({ page }) {
    const { settings } = usePage().props;

    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page.meta_title ? resolveBrandTokens(page.meta_title, settings) : pageTitle(page.title, settings)}</title>
                <meta name="description" content={page.meta_description || ''} />
                <meta name="keywords" content={page.meta_keywords || ''} />
            </Head>

            <BlockRenderer
                blocks={page?.blocks || []}
                isPublic={true}
            />
        </PublicLayout>
    );
}
