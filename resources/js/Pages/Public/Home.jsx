import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';

export default function Home({ page, featuredEvents }) {
    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title || 'Home — Lumira Media'}</title>
                <meta name="description" content={page?.meta_description || 'Premium event productions and visual experiences by Lumira Media.'} />
                <meta name="keywords" content={page?.meta_keywords || 'events, productions, lumira media'} />
            </Head>
            <BlockRenderer
                blocks={page?.blocks || []}
                featuredEvents={featuredEvents}
                isPublic={true}
            />
        </PublicLayout>
    );
}
