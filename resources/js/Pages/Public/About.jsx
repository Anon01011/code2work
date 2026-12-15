import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';

export default function About({ page }) {
    return (
        <PublicLayout page={page}>

            <Head>
                <title>{page.meta_title || 'About Us | CODE2WORK'}</title>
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
