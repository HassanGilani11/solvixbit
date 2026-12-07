import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { servicesData } from '../../../config/services';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import { Sec, SecHead, ArrowIcon, Check } from '@/components/experience/Sections';
import { caseStudiesData } from '../../../config/work';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return servicesData.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);
  if (!service) return { title: 'Service Not Found' };

  const url = `https://www.solvixbit.com/services/${service.slug}`;

  return {
    title: `${service.title} | SOLVIXBIT Engineering`,
    description: service.shortDescription,
    keywords: [service.title, ...(service.techStack || []), 'Software Engineering', 'SOLVIXBIT'],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${service.title} | SOLVIXBIT Engineering`,
      description: service.shortDescription,
      url,
      type: 'website',
    },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const index = servicesData.findIndex((s) => s.slug === slug);
  const service = servicesData[index];

  if (!service) {
    notFound();
  }

  const relatedCaseStudy = service.featuredCaseStudySlug
    ? caseStudiesData.find((c) => c.slug === service.featuredCaseStudySlug)
    : null;

  // The next three practices, wrapping around the list.
  const others = [1, 2, 3].map((n) => servicesData[(index + n) % servicesData.length]);

  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <PageHero
        size="md"
        crumbs={[{ label: 'Services', href: '/services' }, { label: service.title }]}
        eyebrow={service.kicker}
        title={service.headline}
        lead={service.fullDescription}
        primary={{ label: 'Book Architecture Consultation', href: '/contact' }}
        secondary={{ label: 'View concept studies', href: '/work', cursor: 'View' }}
      >
        <ul className="sx-herotags" aria-label="Typical technology">
          {service.techStack.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </PageHero>

      {/* Business impact */}
      <Sec tone="ink" label="Business impact">
        <SecHead
          eyebrow="Measurable ROI & business impact"
          title={<>Engineered for tangible <em>commercial advantage.</em></>}
        />
        <ul className="sx-metrics" data-stagger>
          {service.benefits.map((benefit) => (
            <li key={benefit.title} className="sx-metric">
              {benefit.metric && <span className="sx-metric__value">{benefit.metric}</span>}
              <h3 className="sx-metric__title">{benefit.title}</h3>
              <p className="sx-metric__body">{benefit.description}</p>
            </li>
          ))}
        </ul>
      </Sec>

      {/* Capabilities */}
      <Sec tone="paper" label="Core capabilities">
        <SecHead
          eyebrow="Technical scope & deliverables"
          title={<>Core capabilities &amp; <em>architecture.</em></>}
          lead={service.shortDescription}
        />
        <ul className="sx-tiles" data-stagger>
          {service.capabilities.map((cap, i) => (
            <li key={cap.title} className="sx-tile">
              <span className="sx-tile__top">
                <span className="sx-mono sx-tile__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="sx-mono sx-tile__tag">{cap.tag}</span>
              </span>
              <h3 className="sx-tile__title">{cap.title}</h3>
              <p className="sx-tile__body">{cap.description}</p>
            </li>
          ))}
        </ul>
      </Sec>

      {/* Deliverables + stack */}
      <Sec tone="white" label="What you get">
        <div className="sx-duo">
          <div>
            <p className="sx-eyebrow">
              <span className="sx-sechead__tick" aria-hidden="true" />
              What you get
            </p>
            <h2 className="sx-sechead__title sx-duo__title">
              Deliverables, <em>owned by you.</em>
            </h2>
          </div>
          <div className="sx-duo__body" data-reveal>
            <p className="sx-index__label sx-mono">Core deliverables</p>
            <ul className="sx-ticks sx-ticks--lg">
              {service.deliverables.map((d) => (
                <li key={d}>
                  <Check />
                  {d}
                </li>
              ))}
            </ul>
            <p className="sx-index__label sx-mono" style={{ marginTop: 40 }}>Typical stack</p>
            <ul className="sx-tags">
              {service.techStack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Sec>

      {/* Related concept study */}
      {relatedCaseStudy && (
        <Sec tone="deep" label="Related concept study">
          <article className="sx-case sx-case--dark" data-reveal>
            <Link
              href={`/work/${relatedCaseStudy.slug}`}
              className="sx-case__media"
              data-cursor="View"
              tabIndex={-1}
              aria-hidden="true"
            >
              {relatedCaseStudy.image && (
                <Image src={relatedCaseStudy.image} alt="" fill sizes="(max-width: 1023px) 100vw, 58vw" className="sx-case__img" />
              )}
              <span className="sx-case__grid" aria-hidden="true" />
              <div className="sx-case__targets">
                <p className="sx-case__badge sx-mono">
                  <span className="sx-dot" aria-hidden="true" /> Illustrative targets
                </p>
                <dl className="sx-case__metrics">
                  {relatedCaseStudy.metrics.map((m) => (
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
                <span>Related concept study</span>
                <span>{relatedCaseStudy.industry}</span>
              </p>
              <h2 className="sx-case__client">{relatedCaseStudy.client}</h2>
              <p className="sx-case__title">{relatedCaseStudy.title}</p>
              <p className="sx-case__summary">{relatedCaseStudy.summary}</p>
              <Link href={`/work/${relatedCaseStudy.slug}`} className="sx-link">
                Read the concept study <ArrowIcon />
              </Link>
            </div>
          </article>
        </Sec>
      )}

      {/* Other practices */}
      <Sec tone="paper" label="More practices">
        <SecHead
          eyebrow="Keep exploring"
          title={<>Other <em>practices.</em></>}
          aside={
            <Link href="/services" className="sx-link sx-link--ink">
              All {servicesData.length} services <ArrowIcon />
            </Link>
          }
        />
        <ul className="sx-nextlist" data-stagger>
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/services/${o.slug}`} className="sx-nextlist__link">
                <span className="sx-mono sx-nextlist__kicker">{o.kicker}</span>
                <span className="sx-nextlist__title">{o.title}</span>
                <span className="sx-nextlist__go" aria-hidden="true">
                  <ArrowIcon diagonal size={20} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Sec>

      <PageCTA
        eyebrow="Engineered to solve"
        title={<>Ready to engineer your <em>{service.title}?</em></>}
        lead="Let’s analyze your current architecture and deliver a concrete implementation plan."
        cta={{ label: 'Start a Project Consultation', href: `/start-a-project?service=${service.slug}` }}
      />
    </main>
  );
}
