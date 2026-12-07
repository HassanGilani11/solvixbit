import React from 'react';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import type { Metadata } from 'next';
import { ARTICLES } from '@/config/insights';
import InsightsClient from './InsightsClient';
import { Sec } from '@/components/experience/Sections';

export const metadata: Metadata = {
  title: 'Insights & Perspectives on Engineering, AI & Architecture | SOLVIXBIT',
  description:
    'Practical perspectives on software engineering, AI, digital products, ecommerce, and the technology decisions shaping modern businesses.',
  keywords: [
    'Technology Insights',
    'AI Engineering Articles',
    'SaaS Architecture Guide',
    'Headless Commerce Guide',
    'Legacy Modernization Roadmap',
    'Build vs Buy Analysis',
  ],
  alternates: {
    canonical: 'https://www.solvixbit.com/insights',
  },
  openGraph: {
    title: 'Insights & Perspectives | SOLVIXBIT',
    description:
      'Practical perspectives on software engineering, AI, digital products, ecommerce, and the technology decisions shaping modern businesses.',
    url: 'https://www.solvixbit.com/insights',
  },
};

export default function InsightsPage() {
  const publishedArticles = ARTICLES.filter((a) => a.status === 'published');

  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Editorial Hero Header */}
      <PageHero
        eyebrow="Insights & ideas"
        title={<>Ideas for building <em>what comes next.</em></>}
        lead="Practical perspectives on software engineering, AI, digital products, ecommerce, and the technology decisions shaping modern businesses."
        secondary={{ label: 'Browse articles', href: '#insights-list', cursor: 'Read' }}
      />

      {/* Main Content Area */}
      <Sec tone="paper" id="insights-list" label="Articles">
        <InsightsClient articles={publishedArticles} />
      </Sec>

      {/* Contextual Project Consultation Banner */}
      <PageCTA
        eyebrow="From insight to execution"
        title={<>Ready to translate architectural insights into <em>production systems?</em></>}
        lead="Our engineering team designs and delivers tailored software, AI workflows, and cloud platforms built for lasting business outcomes."
        cta={{ label: 'Start a Project Consultation', href: '/start-a-project' }}
      />
    </main>
  );
}
