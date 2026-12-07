import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { caseStudiesData } from '../../../config/work';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import { Sec, SecHead, ArrowIcon } from '@/components/experience/Sections';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return caseStudiesData.map((study) => ({
    slug: study.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudiesData.find((s) => s.slug === slug);
  if (!study) return { title: 'Case Study Not Found' };

  const url = `https://www.solvixbit.com/work/${study.slug}`;

  return {
    title: `${study.client} Case Study: ${study.title} | SOLVIXBIT`,
    description: study.summary,
    keywords: [study.client, study.title, study.industry, ...(study.techStack || []), 'Case Study', 'SOLVIXBIT'],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${study.client} Case Study: ${study.title} | SOLVIXBIT`,
      description: study.summary,
      url,
      type: 'article',
    },
  };
}

export default async function CaseStudyDetailPage({ params }: Props) {
  const { slug } = await params;
  const index = caseStudiesData.findIndex((s) => s.slug === slug);
  const study = caseStudiesData[index];

  if (!study) {
    notFound();
  }

  const next = caseStudiesData[(index + 1) % caseStudiesData.length];

  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <PageHero
        size="md"
        crumbs={[{ label: 'Work', href: '/work' }, { label: study.client }]}
        eyebrow={`Concept study · ${study.industry} · ${study.year}`}
        title={study.headline}
        lead={study.summary}
        sublead="This is an illustrative concept study. The client, scenario and figures are illustrative, not a client engagement."
        primary={{ label: 'Start a Project', href: '/start-a-project' }}
        secondary={{ label: 'All concept studies', href: '/work', cursor: 'View' }}
      >
        <ul className="sx-herotags" aria-label="Disciplines">
          {study.services.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </PageHero>

      {/* Showcase + targets */}
      <Sec tone="deep" label="Concept architecture and illustrative targets">
        {study.image && (
          <figure className="sx-showcase" data-reveal>
            <Image src={study.image} alt="" fill priority sizes="(max-width: 1440px) 100vw, 1300px" className="sx-showcase__img" />
            <span className="sx-case__grid" aria-hidden="true" />
            <figcaption className="sx-showcase__cap sx-mono">
              <span>Concept architecture · {study.client}</span>
              <span className="sx-showcase__tag">
                <span className="sx-dot" aria-hidden="true" /> Illustrative
              </span>
            </figcaption>
          </figure>
        )}
        <div className="sx-bignums" data-inview>
          <p className="sx-eyebrow sx-bignums__label">
            <span className="sx-sechead__tick" aria-hidden="true" />
            Illustrative targets
          </p>
          <dl className="sx-bignums__grid" data-stagger>
            {study.metrics.map((m) => (
              <div key={m.label}>
                <dd>{m.value}</dd>
                <dt>{m.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </Sec>

      {/* Challenge / solution */}
      <Sec tone="paper" label="Challenge and solution">
        <div className="sx-versus">
          <div className="sx-versus__col" data-reveal>
            <p className="sx-versus__label sx-mono">
              <span>01</span> The challenge
            </p>
            <h2 className="sx-versus__title">System bottlenecks &amp; technical limits.</h2>
            <p className="sx-versus__body">{study.challenge}</p>
          </div>
          <div className="sx-versus__col sx-versus__col--solution" data-reveal>
            <p className="sx-versus__label sx-mono">
              <span>02</span> The solution
            </p>
            <h2 className="sx-versus__title">Bespoke architecture &amp; deployment.</h2>
            <p className="sx-versus__body">{study.solution}</p>
          </div>
        </div>
      </Sec>

      {/* Architecture */}
      <Sec tone="ink" label="Technical architecture">
        <div className="sx-split">
          <div className="sx-split__head">
            <p className="sx-eyebrow">
              <span className="sx-sechead__tick" aria-hidden="true" />
              Technical architecture &amp; specification
            </p>
            <h2 className="sx-sechead__title">
              How the system is <em>engineered.</em>
            </h2>
            {study.techStack?.length > 0 && (
              <ul className="sx-chips" aria-label="Technology stack">
                {study.techStack.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </div>
          <ol className="sx-principles" data-stagger>
            {study.architectureDetails.map((detail, idx) => (
              <li key={detail} className="sx-principle">
                <span className="sx-principle__num sx-mono">{String(idx + 1).padStart(2, '0')}</span>
                <div>
                  <p className="sx-mono sx-module">Module {String(idx + 1).padStart(2, '0')}</p>
                  <p className="sx-outcome">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Sec>

      {/* Next study */}
      {next && next.slug !== study.slug && (
        <Sec tone="paper" label="Next concept study">
          <Link href={`/work/${next.slug}`} className="sx-nextstudy" data-cursor="Next" data-reveal>
            <span className="sx-nextstudy__label sx-mono">Next concept study</span>
            <span className="sx-nextstudy__row">
              <span className="sx-nextstudy__client">{next.client}</span>
              <span className="sx-nextstudy__go" aria-hidden="true">
                <ArrowIcon size={28} />
              </span>
            </span>
            <span className="sx-nextstudy__title">{next.title}</span>
            {next.image && (
              <span className="sx-nextstudy__media" aria-hidden="true">
                <Image src={next.image} alt="" fill sizes="420px" />
              </span>
            )}
          </Link>
        </Sec>
      )}

      <PageCTA
        eyebrow="Start a conversation"
        title={<>Have a <em>similar challenge?</em></>}
        lead="Let’s schedule an initial architecture deep-dive with our senior partners."
        cta={{ label: 'Start a Project Consultation', href: '/start-a-project' }}
      />
    </main>
  );
}
