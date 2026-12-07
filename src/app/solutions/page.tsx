import React from 'react';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SOLUTIONS } from '@/config/solutions';
import { Sec, SecHead, ArrowIcon, Check } from '@/components/experience/Sections';
import { SolutionVisual } from '@/components/experience/SolutionVisual';

export const metadata: Metadata = {
  title: 'Business Technology Solutions | SOLVIXBIT',
  description:
    'Outcome-driven technology solutions engineered around real business challenges: enterprise modernization, AI automation, product acceleration, headless commerce, and cloud reliability.',
  keywords: [
    'Business Technology Solutions',
    'Enterprise Modernization',
    'AI Process Automation',
    'Startup MVP Development',
    'Headless Global Commerce',
    'Cloud Reliability Engineering',
  ],
  alternates: {
    canonical: 'https://www.solvixbit.com/solutions',
  },
  openGraph: {
    title: 'Business Technology Solutions | SOLVIXBIT',
    description:
      'Outcome-driven technology solutions engineered around real business challenges: enterprise modernization, AI automation, product acceleration, headless commerce, and cloud reliability.',
    url: 'https://www.solvixbit.com/solutions',
  },
};

const VISUALS = ['layers', 'flow', 'arc', 'grid'] as const;
const VISUAL_BY_SLUG: Record<string, (typeof VISUALS)[number]> = {
  'enterprise-scale': 'layers',
  'operational-automation': 'flow',
  'startup-mvp': 'arc',
  'high-conversion-commerce': 'grid',
};

const outcomeText = (o: unknown) =>
  typeof o === 'string' ? o : ((o as { description?: string; label?: string })?.description || (o as { label?: string })?.label || '');

export default function SolutionsOverviewPage() {
  const featuredSolutions = SOLUTIONS.filter(
    (s) => s.featured || ['operational-automation', 'startup-mvp', 'enterprise-scale', 'high-conversion-commerce'].includes(s.slug)
  ).slice(0, 4);

  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <PageHero
        eyebrow="Business solutions"
        title={<>Technology built around your <em>business challenges.</em></>}
        lead="From modernizing critical systems to launching digital products and automating operations, we design practical technology solutions around the outcomes your business needs."
        primary={{ label: 'Discuss Your Project', href: '/start-a-project' }}
        secondary={{ label: 'Explore Solutions', href: '#all-solutions' }}
      />

      {/* Featured frameworks */}
      <Sec tone="ink" label="Featured solution frameworks" className="sx-frames">
        <div className="sx-split">
          <div className="sx-split__head">
            <p className="sx-eyebrow">
              <span className="sx-sechead__tick" aria-hidden="true" />
              Core focus areas
            </p>
            <h2 className="sx-sechead__title">
              Featured solution <em>frameworks.</em>
            </h2>
            <p className="sx-sechead__lead">
              Proven engineering strategies designed to de-risk high-stakes initiatives and accelerate delivery.
            </p>
            <a href="#all-solutions" className="sx-link">
              See all {SOLUTIONS.length} solutions <ArrowIcon />
            </a>
          </div>

          <ol className="sx-frames__list">
            {featuredSolutions.map((solution, i) => (
              <li key={solution.slug} className="sx-frame" data-reveal>
                <div className="sx-frame__visual" data-draw>
                  <SolutionVisual kind={VISUAL_BY_SLUG[solution.slug] ?? VISUALS[i % VISUALS.length]} />
                  <span className="sx-frame__num sx-mono">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="sx-frame__body">
                  <p className="sx-frame__cat sx-mono">{solution.category}</p>
                  <h3 className="sx-frame__title">
                    <Link href={`/solutions/${solution.slug}`}>{solution.title}</Link>
                  </h3>
                  <p className="sx-frame__summary">{solution.summary}</p>
                  <p className="sx-index__label sx-mono">Key outcomes</p>
                  <ul className="sx-ticks sx-ticks--dark">
                    {solution.outcomes?.slice(0, 3).map((o, idx) => (
                      <li key={idx}>
                        <Check />
                        {outcomeText(o)}
                      </li>
                    ))}
                  </ul>
                  <div className="sx-index__actions">
                    <Link href={`/solutions/${solution.slug}`} className="sx-link">
                      Learn more <ArrowIcon />
                    </Link>
                    <Link href={`/start-a-project?solution=${solution.slug}`} className="sx-pill sx-pill--light">
                      <span className="sx-btn__dot" aria-hidden="true" />
                      Discuss
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Sec>

      {/* Complete catalog */}
      <Sec tone="paper" id="all-solutions" label="Complete solutions catalog">
        <SecHead
          eyebrow="Complete catalog"
          title={<>Explore all {SOLUTIONS.length} <em>solutions.</em></>}
          lead="Comprehensive engineering and architectural consulting mapped to the distinct stages of your technical evolution."
        />
        <ol className="sx-table" data-stagger>
          {SOLUTIONS.map((solution, idx) => {
            const problem = solution.problemStatement || solution.problem || '';
            return (
              <li key={solution.slug} className="sx-table__row">
                <span className="sx-table__num sx-mono">{String(idx + 1).padStart(2, '0')}</span>
                <div className="sx-table__main">
                  <h3 className="sx-table__title">
                    <Link href={`/solutions/${solution.slug}`} className="sx-stretch">
                      {solution.title}
                    </Link>
                  </h3>
                  <p className="sx-table__summary">{solution.summary}</p>
                  {problem && (
                    <p className="sx-table__problem">
                      <strong>Addresses:</strong> {problem.length > 140 ? `${problem.substring(0, 140).trim()}…` : problem}
                    </p>
                  )}
                </div>
                <span className="sx-table__cat sx-mono">{solution.category}</span>
                <div className="sx-table__end">
                  <Link href={`/start-a-project?solution=${solution.slug}`} className="sx-table__discuss">
                    Discuss
                  </Link>
                  <span className="sx-table__go" aria-hidden="true">
                    <ArrowIcon diagonal size={20} />
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </Sec>

      {/* Closing */}
      <PageCTA
        eyebrow="Engineered for measurable impact"
        title={<>Not sure which solution fits your <em>current roadmap?</em></>}
        lead="Schedule a technical discovery call with a principal engineer to review your requirements, evaluate architecture options, and identify the most pragmatic path forward."
        cta={{ label: 'Start a Project Consultation', href: '/start-a-project' }}
      />
    </main>
  );
}
