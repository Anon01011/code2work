import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';

export default function Programs({ page, courses = [] }) {
    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title || `${page?.title || 'Programs'} | CODE2WORK`}</title>
                <meta name="description" content={page?.meta_description || 'Explore CODE2WORK Full Stack Development and Data Science programs.'} />
                <meta name="keywords" content={page?.meta_keywords || 'CODE2WORK, programs, full stack development, data science'} />
            </Head>

            <BlockRenderer
                blocks={page?.blocks || []}
                courses={courses}
                isPublic={true}
            />
        </PublicLayout>
    );
}
