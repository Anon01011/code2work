import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';

export default function LearningResources({ page }) {
    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title || `${page?.title || 'Learning Resources'} | CODE2WORK`}</title>
                <meta name="description" content={page?.meta_description || 'Free CODE2WORK learning guides for Python, JavaScript, React, Java, SQL, and Data Science.'} />
                <meta name="keywords" content={page?.meta_keywords || 'Python, JavaScript, React, Java, SQL, Data Science'} />
            </Head>

            <BlockRenderer
                blocks={page?.blocks || []}
                isPublic={true}
            />
        </PublicLayout>
    );
}
