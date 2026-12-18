import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import BlockRenderer from '@/Components/BlockRenderer';

export default function Home({ page, featuredEvents = [], latestPosts = [], courses = [], instructors = [], materials = [], lmsStats = {} }) {
    return (
        <PublicLayout page={page}>
            <Head>
                <title>{page?.meta_title || 'CODE2WORK | Code With Purpose. Launch Your Tech Career.'}</title>
                <meta name="description" content={page?.meta_description || 'CODE2WORK offers Full Stack Development and Data Science programs with live projects and career mentorship.'} />
                <meta name="keywords" content={page?.meta_keywords || 'CODE2WORK, full stack development, data science, coding bootcamp'} />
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
