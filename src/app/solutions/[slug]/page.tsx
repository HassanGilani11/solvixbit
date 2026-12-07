import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SOLUTIONS, getSolutionBySlug, getAllSolutionSlugs } from '@/config/solutions';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import { Sec, SecHead, ArrowIcon, Check } from '@/components/experience/Sections';
import { SolutionVisual } from '@/components/experience/SolutionVisual';

const VISUAL_BY_SLUG: Record<string, 'layers' | 'flow' | 'arc' | 'grid'> = {
  'enterprise-scale': 'layers',
  'operational-automation': 'flow',
  'startup-mvp': 'arc',
  'high-conversion-commerce': 'grid',
};

const outcomeText = (o: unknown) =>
  typeof o === 'string' ? o : ((o as { description?: string; label?: string })?.description || (o as { label?: string })?.label || '');

interface SolutionPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const slugs = getAllSolutionSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: SolutionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);

  if (!solution) {
    return {
      title: 'Solution Not Found | SOLVIXBIT',
    };
  }

  const url = `https://www.solvixbit.com/solutions/${solution.slug}`;

  return {
    title: `${solution.title} | SOLVIXBIT Solutions`,
    description: solution.summary,
    keywords: [
      solution.title,
      solution.category,
      ...(solution.capabilities ? solution.capabilities.map((c) => c.title) : []),
      'Enterprise Technology Solutions',
      'SOLVIXBIT',
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${solution.title} | SOLVIXBIT Solutions`,
      description: solution.summary,
      url,
      type: 'website',
    },
  };
}

export default async function SolutionDetailPage({ params }: SolutionPageProps) {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);

  if (!solution) {
    notFound();
  }

  const relatedSlugs = solution.relatedSolutions || solution.relatedSolutionSlugs || [];
  const relatedSolutions = SOLUTIONS.filter((s) => s.slug !== solution.slug && relatedSlugs.includes(s.slug)).slice(0, 3);

  const problemText = solution.problem || solution.problemStatement || '';
  const profiles = solution.targetAudience?.profiles || solution.targetAudience?.businessTypes || [];
  const teams = solution.targetAudience?.teams || [];
  const visualIndex = SOLUTIONS.findIndex((s) => s.slug === solution.slug);
  const visual = VISUAL_BY_SLUG[solution.slug] ?? (['layers', 'flow', 'arc', 'grid'] as const)[visualIndex % 4];

  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <PageHero
        size="md"
        crumbs={[{ label: 'Solutions', href: '/solutions' }, { label: solution.title }]}
        eyebrow={`${solution.category} solution`}
        title={solution.heroHeadline || solution.headline || solution.title}
        lead={solution.valueProposition || solution.summary}
        primary={{ label: 'Discuss This Solution', href: `/start-a-project?solution=${solution.slug}` }}
        secondary={{ label: 'Explore Our Approach', href: '#approach' }}
      />

      {/* Challenge */}
      {problemText && (
        <Sec tone="paper" label="The business challenge">
          <div className="sx-duo">
            <div>
              <p className="sx-eyebrow">
                <span className="sx-sechead__tick" aria-hidden="true" />
                The operational reality
              </p>
              <h2 className="sx-sechead__title sx-duo__title">
                The business <em>challenge.</em>
              </h2>
              <p className="sx-duo__lead">{problemText}</p>
            </div>
            {(profiles.length > 0 || teams.length > 0) && (
              <aside className="sx-fitcard" data-reveal>
                <div className="sx-fitcard__visual" data-draw>
                  <SolutionVisual kind={visual} />
                </div>
                <h3 className="sx-fitcard__title">Who this solution is tailored for</h3>
                {profiles.length > 0 && (
                  <>
                    <p className="sx-index__label sx-mono">Target profiles</p>
                    <ul className="sx-tags">
                      {profiles.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </>
                )}
                {teams.length > 0 && (
                  <>
                    <p className="sx-index__label sx-mono" style={{ marginTop: 24 }}>Relevant teams</p>
                    <ul className="sx-tags sx-tags--blue">
                      {teams.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </>
                )}
              </aside>
            )}
          </div>
        </Sec>
      )}

      {/* Capabilities */}
      {solution.capabilities?.length > 0 && (
        <Sec tone="ink" label="What this solution delivers">
          <SecHead
            eyebrow="Capabilities & deliverables"
            title={<>What this solution <em>delivers.</em></>}
            lead="Specific engineering capabilities and modular deliverables configured to your architectural requirements."
          />
          <ul className="sx-tiles sx-tiles--dark" data-stagger>
            {solution.capabilities.map((cap, i) => (
              <li key={cap.title} className="sx-tile">
                <span className="sx-tile__top">
                  <span className="sx-mono sx-tile__num">{String(i + 1).padStart(2, '0')}</span>
                  <Check />
                </span>
                <h3 className="sx-tile__title">{cap.title}</h3>
                <p className="sx-tile__body">{cap.description}</p>
              </li>
            ))}
          </ul>
        </Sec>
      )}

      {/* Approach */}
      {solution.phases?.length > 0 && (
        <Sec tone="white" id="approach" label="How we approach it">
          <SecHead
            eyebrow="Delivery lifecycle"
            title={<>How we <em>approach it.</em></>}
            lead={`A disciplined, ${solution.phases.length}-stage engineering process ensuring predictability, visibility, and high code quality.`}
          />
          <ol
            className="sx-steps"
            style={{ ['--n' as string]: Math.min(solution.phases.length, 5) }}
            data-inview
            data-stagger
          >
            {solution.phases.map((phase, idx) => (
              <li key={idx} className="sx-step">
                <span className="sx-step__node" aria-hidden="true" />
                <span className="sx-step__phase sx-mono">Stage {String(idx + 1).padStart(2, '0')}</span>
                <h3 className="sx-step__title">{phase.name || phase.title}</h3>
                <p className="sx-step__body">{phase.summary || phase.description}</p>
                {phase.deliverables && phase.deliverables.length > 0 && (
                  <ul className="sx-step__list">
                    {phase.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </Sec>
      )}

      {/* Outcomes */}
      {solution.outcomes?.length > 0 && (
        <Sec tone="deep" label="Intended outcomes">
          <div className="sx-split">
            <div className="sx-split__head">
              <p className="sx-eyebrow">
                <span className="sx-sechead__tick" aria-hidden="true" />
                Target value
              </p>
              <h2 className="sx-sechead__title">
                Intended strategic <em>outcomes.</em>
              </h2>
              <p className="sx-sechead__lead">
                Realistic, verifiable commercial and architectural benefits designed to justify your technology investment.
              </p>
            </div>
            <ol className="sx-principles" data-stagger>
              {solution.outcomes.map((o, i) => (
                <li key={i} className="sx-principle">
                  <span className="sx-principle__num sx-mono">{String(i + 1).padStart(2, '0')}</span>
                  <p className="sx-outcome">{outcomeText(o)}</p>
                </li>
              ))}
            </ol>
          </div>
        </Sec>
      )}

      {/* Engagement models */}
      {solution.engagementModels?.length > 0 && (
        <Sec tone="paper" label="Engagement models">
          <SecHead
            eyebrow="Flexible engagement models"
            title={<>How we partner <em>with you.</em></>}
            lead="Structured engagement frameworks designed to accommodate your team structure and project lifecycle."
          />
          <ul className="sx-models" data-stagger>
            {solution.engagementModels.map((model, i) => (
              <li key={model.title} className="sx-model">
                <span className="sx-mono sx-tile__num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="sx-model__title">{model.title}</h3>
                <p className="sx-model__body">{model.description}</p>
                {model.bestFor && (
                  <p className="sx-model__best">
                    <span className="sx-mono">Best for</span>
                    {model.bestFor}
                  </p>
                )}
                {(model.timeline || model.duration) && (
                  <p className="sx-model__time sx-mono">{model.timeline || model.duration}</p>
                )}
              </li>
            ))}
          </ul>
        </Sec>
      )}

      {/* FAQs */}
      {solution.faqs?.length > 0 && (
        <Sec tone="white" label="Frequently asked questions">
          <div className="sx-split sx-split--light">
            <div className="sx-split__head">
              <p className="sx-eyebrow">
                <span className="sx-sechead__tick" aria-hidden="true" />
                Frequently asked questions
              </p>
              <h2 className="sx-sechead__title">
                Questions &amp; practical <em>answers.</em>
              </h2>
            </div>
            <div className="sx-faq" data-stagger>
              {solution.faqs.map((faq, i) => (
                <details key={faq.question} className="sx-faq__item" open={i === 0}>
                  <summary>
                    <span>{faq.question}</span>
                    <span className="sx-faq__icon" aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </Sec>
      )}

      {/* Related */}
      {relatedSolutions.length > 0 && (
        <Sec tone="paper" label="Related solutions">
          <SecHead
            eyebrow="Keep exploring"
            title={<>Related <em>solutions.</em></>}
            aside={
              <Link href="/solutions" className="sx-link sx-link--ink">
                View all {SOLUTIONS.length} solutions <ArrowIcon />
              </Link>
            }
          />
          <ul className="sx-nextlist" data-stagger>
            {relatedSolutions.map((rel) => (
              <li key={rel.slug}>
                <Link href={`/solutions/${rel.slug}`} className="sx-nextlist__link">
                  <span className="sx-mono sx-nextlist__kicker">{rel.category}</span>
                  <span className="sx-nextlist__title">{rel.title}</span>
                  <span className="sx-nextlist__summary">{rel.summary}</span>
                  <span className="sx-nextlist__go" aria-hidden="true">
                    <ArrowIcon diagonal size={20} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Sec>
      )}

      <PageCTA
        eyebrow="Let’s solve this together"
        title={<>Ready to explore <em>{solution.title}?</em></>}
        lead="Start a project consultation to share your challenge and receive architectural recommendations from our senior team."
        cta={{ label: 'Discuss This Solution', href: `/start-a-project?solution=${solution.slug}` }}
      />
    </main>
  );
}
