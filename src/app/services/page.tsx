import React from 'react';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import Link from 'next/link';
import type { Metadata } from 'next';
import { servicesData } from '../../config/services';
import { Sec, SecHead, ArrowIcon, Check } from '@/components/experience/Sections';
import { TechStack } from '@/components/experience/TechStack';

export const metadata: Metadata = {
  title: 'Engineering Services | SOLVIXBIT',
  description:
    'Comprehensive software engineering, autonomous AI workflows, SaaS product architecture, headless ecommerce, API integration, and resilient cloud systems built to enterprise standards.',
  keywords: [
    'Engineering Services',
    'Custom Software Development',
    'AI Workflow Automation',
    'SaaS Engineering',
    'Headless Ecommerce',
    'Cloud DevOps',
    'API Integration',
  ],
  alternates: {
    canonical: 'https://www.solvixbit.com/services',
  },
  openGraph: {
    title: 'Engineering Services | SOLVIXBIT',
    description:
      'Explore SOLVIXBIT core engineering capabilities designed for scale, durability, and business impact.',
    url: 'https://www.solvixbit.com/services',
  },
};

const STANDARD = [
  {
    phase: 'Phase 01',
    title: 'Technical Discovery',
    body: 'Audit legacy systems, define strict API contracts, map data models, and establish quantifiable ROI benchmarks before coding.',
  },
  {
    phase: 'Phase 02',
    title: 'Architecture & Proof-of-Concept',
    body: 'Build rapid clickable prototypes and isolated microservice spikes to validate throughput, edge cases, and user flow.',
  },
  {
    phase: 'Phase 03',
    title: 'Iterative Production Build',
    body: 'Bi-weekly sprint releases with continuous CI/CD automated test suites, staging environments, and transparent progress reports.',
  },
  {
    phase: 'Phase 04',
    title: 'Zero-Downtime Launch & SLA',
    body: 'Canary cutovers, telemetry monitoring (Datadog/Sentry), full IP handover, and ongoing high-availability engineering support.',
  },
];

export default function ServicesPage() {
  const count = servicesData.length;
  return (
    <main style={{ minHeight: '100vh' }}>
      {/* 1. Hero */}
      <PageHero
        eyebrow="Engineering capabilities"
        title={<>Specialized engineering services built with <em>uncompromising standards.</em></>}
        lead="We design and engineer bespoke software systems, autonomous AI pipelines, and resilient cloud platforms that eliminate technical debt and accelerate commercial scale."
        primary={{ label: 'Discuss Your Project', href: '/start-a-project' }}
        secondary={{ label: `Browse All ${count} Services`, href: '#services-matrix' }}
      >
        <ul className="sx-facts" aria-label="How we engineer">
          <li><strong>99.99%</strong><span>Architecture SLA</span></li>
          <li><strong>Zero-Debt</strong><span>Modular Foundations</span></li>
          <li><strong>SOC 2 Ready</strong><span>Security Compliance</span></li>
          <li><strong>Direct Senior</strong><span>Partner Engineering</span></li>
        </ul>
      </PageHero>

      {/* 2. Practice index */}
      <Sec tone="paper" id="services-matrix" label="Practice areas">
        <SecHead
          eyebrow="Practice areas"
          title={<>{count} core engineering <em>practices.</em></>}
          lead="Every discipline is led by senior full-stack architects with direct accountability for production delivery."
        />
        <ol className="sx-index" data-stagger>
          {servicesData.map((service, index) => (
            <li key={service.slug} className="sx-index__row">
              <Link href={`/services/${service.slug}`} className="sx-index__main">
                <span className="sx-index__num sx-mono">{String(index + 1).padStart(2, '0')}</span>
                <span className="sx-index__heading">
                  <span className="sx-index__kicker sx-mono">{service.kicker}</span>
                  <span className="sx-index__title">{service.title}</span>
                </span>
                <span className="sx-index__desc">{service.shortDescription}</span>
                <span className="sx-index__go" aria-hidden="true">
                  <ArrowIcon diagonal size={20} />
                </span>
              </Link>
              <div className="sx-index__more">
                <div className="sx-index__moreinner">
                  <div>
                    <p className="sx-index__label sx-mono">Core deliverables</p>
                    <ul className="sx-ticks">
                      {service.deliverables.slice(0, 3).map((item) => (
                        <li key={item}>
                          <Check />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="sx-index__label sx-mono">Typical stack</p>
                    <ul className="sx-tags">
                      {service.techStack.slice(0, 5).map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="sx-index__actions">
                    <Link href={`/services/${service.slug}`} className="sx-link sx-link--ink">
                      View scope &amp; ROI <ArrowIcon />
                    </Link>
                    <Link href={`/start-a-project?service=${service.slug}`} className="sx-pill">
                      <span className="sx-btn__dot" aria-hidden="true" />
                      Start project
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Sec>

      {/* 3. Technology ecosystem */}
      <Sec tone="ink" id="technologies" label="Engineering ecosystem and tech stack">
        <SecHead
          eyebrow="Engineering ecosystem & tech stack"
          title={<>Proven technologies built for <em>speed, scale, and resilience.</em></>}
          lead="The tools we reach for in each discipline, and the standards we hold them to."
        />
        <TechStack />
      </Sec>

      {/* 4. Delivery standard */}
      <Sec tone="white" label="How we deliver">
        <SecHead
          eyebrow="How we deliver"
          title={<>The SOLVIXBIT <em>engineering standard.</em></>}
          lead="A disciplined, transparent delivery framework engineered to eliminate surprises and de-risk high-stakes initiatives."
        />
        <ol className="sx-steps" data-inview data-stagger>
          {STANDARD.map((s) => (
            <li key={s.phase} className="sx-step">
              <span className="sx-step__node" aria-hidden="true" />
              <span className="sx-step__phase sx-mono">{s.phase}</span>
              <h3 className="sx-step__title">{s.title}</h3>
              <p className="sx-step__body">{s.body}</p>
            </li>
          ))}
        </ol>
      </Sec>

      {/* 5. Closing */}
      <PageCTA
        eyebrow="Engineered to solve"
        title={<>Ready to engineer your <em>next platform?</em></>}
        lead="Start a project discovery consultation to review your technical requirements with a principal engineer."
        cta={{ label: 'Start a Project Consultation', href: '/start-a-project' }}
      />
    </main>
  );
}
