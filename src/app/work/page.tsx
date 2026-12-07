import React from 'react';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { caseStudiesData } from '../../config/work';
import { Sec, SecHead, ArrowIcon } from '@/components/experience/Sections';

export const metadata: Metadata = {
  title: 'Selected Work & Engineering Case Studies | SOLVIXBIT',
  description:
    'Explore verified case studies and production outcomes delivered by SOLVIXBIT across FinTech, Luxury Commerce, and Healthcare.',
  keywords: [
    'Software Engineering Case Studies',
    'FinTech Payment Engine',
    'Headless Commerce Case Study',
    'Enterprise AI Copilot Case Study',
    'Client Outcomes SOLVIXBIT',
  ],
  alternates: {
    canonical: 'https://www.solvixbit.com/work',
  },
  openGraph: {
    title: 'Selected Work & Engineering Case Studies | SOLVIXBIT',
    description:
      'Explore verified case studies and production outcomes delivered by SOLVIXBIT across FinTech, Luxury Commerce, and Healthcare.',
    url: 'https://www.solvixbit.com/work',
  },
};

export default function WorkPage() {
  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <PageHero
        eyebrow="Concept studies"
        title={<>Architectures engineered <em>to endure.</em></>}
        lead="Illustrative architecture concepts across fintech, commerce and healthcare that show how we approach real problems, from data model to deployment."
        sublead="Client names, scenarios and figures on this page are illustrative concepts, not client engagements."
        primary={{ label: 'Discuss Your Project', href: '/start-a-project' }}
        secondary={{ label: 'View the studies', href: '#concept-studies', cursor: 'View' }}
      />

      {/* Concept studies */}
      <Sec tone="paper" id="concept-studies" label="Concept studies">
        <SecHead
          eyebrow="Concept studies"
          title={<>From data model <em>to deployment.</em></>}
          lead="Each study walks through the problem, the architecture we would put in place, and the targets it is designed to hit."
        />
        <div className="sx-cases">
          {caseStudiesData.map((study, idx) => (
            <article key={study.slug} className={`sx-case${idx % 2 ? ' sx-case--flip' : ''}`} data-reveal>
              <Link href={`/work/${study.slug}`} className="sx-case__media" data-cursor="View" aria-label={`View the ${study.client} concept study`} tabIndex={-1}>
                {study.image && (
                  <Image
                    src={study.image}
                    alt=""
                    fill
                    sizes="(max-width: 1023px) 100vw, 58vw"
                    className="sx-case__img"
                  />
                )}
                <span className="sx-case__grid" aria-hidden="true" />
                <div className="sx-case__targets">
                  <p className="sx-case__badge sx-mono">
                    <span className="sx-dot" aria-hidden="true" /> Illustrative targets
                  </p>
                  <dl className="sx-case__metrics">
                    {study.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </Link>

              <div className="sx-case__body">
                <p className="sx-case__meta sx-mono">
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  <span>{study.industry}</span>
                  <span>{study.year}</span>
                </p>
                <h2 className="sx-case__client">{study.client}</h2>
                <p className="sx-case__title">{study.title}</p>
                <p className="sx-case__summary">{study.summary}</p>
                <ul className="sx-tags">
                  {study.services.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <Link href={`/work/${study.slug}`} className="sx-link sx-link--ink">
                  View architecture &amp; case study <ArrowIcon />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Sec>

      <PageCTA
        eyebrow="Start a conversation"
        title={<>Have a system that needs <em>this kind of engineering?</em></>}
        lead="Tell us what you're building. We'll map the architecture, the risks and a practical path to production."
        cta={{ label: 'Start a Project Consultation', href: '/start-a-project' }}
      />
    </main>
  );
}
