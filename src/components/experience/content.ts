/**
 * Homepage content. Everything here is sourced from the existing site
 * configuration (solutions, services, work, insights) or the approved
 * redesign copy. No metrics, clients or testimonials are invented: the
 * illustrative case studies are presented as labelled concept studies,
 * and their benchmark figures stay off the homepage.
 */

import { solutionsData } from '../../config/solutions';
import { servicesData } from '../../config/services';
import { caseStudiesData } from '../../config/work';
import { ARTICLES } from '../../config/insights';

export const HERO = {
  eyebrow: 'SOLVIXBIT // Digital engineering studio',
  headlineTop: 'Technology That',
  headlineBottom: ['Moves Business', 'Forward.'],
  support:
    'We transform ambitious ideas into intelligent digital products, scalable platforms and technology solutions that help businesses move forward.',
  primaryCta: { label: "Let's Build Something", href: '/start-a-project' },
  secondaryCta: { label: 'Explore Our Expertise', href: '#expertise' },
  tagline: 'Technology That Solves.',
};

export const STATEMENT = {
  eyebrow: '01 // Our approach',
  headline: ['Not Just Technology.', 'A Better Way Forward.'],
  lead: 'We bridge the gap between creative ambition and technical execution.',
  pillars: [
    {
      title: 'Strategic Architecture',
      line: 'Solve before you build: trade-offs, topology and cost are clear before code is written.',
    },
    {
      title: 'Bespoke Digital Craft',
      line: 'Interfaces that convert and endure, accessible by default and built on a real design system.',
    },
    {
      title: 'Resilient Engineering',
      line: 'Typed, tested and deployed without downtime, so what we ship keeps working under real load.',
    },
  ],
};

/** The four lead solutions, in the order the brief sets. */
const LEAD_SOLUTION_SLUGS = ['enterprise-scale', 'operational-automation', 'startup-mvp', 'high-conversion-commerce'] as const;

export type SolutionVisual = 'layers' | 'flow' | 'arc' | 'grid';
const VISUALS: Record<(typeof LEAD_SOLUTION_SLUGS)[number], SolutionVisual> = {
  'enterprise-scale': 'layers',
  'operational-automation': 'flow',
  'startup-mvp': 'arc',
  'high-conversion-commerce': 'grid',
};

export const SOLUTIONS = LEAD_SOLUTION_SLUGS.map((slug, i) => {
  const s = solutionsData.find((item) => item.slug === slug);
  if (!s) throw new Error(`Missing solution config for ${slug}`);
  return {
    index: String(i + 1).padStart(2, '0'),
    slug: s.slug,
    href: `/solutions/${s.slug}`,
    title: s.title,
    category: s.category,
    headline: s.headline ?? s.summary,
    friction: s.problemStatement ?? s.problem ?? '',
    capabilities: s.capabilities.slice(0, 3).map((c) => c.title),
    visual: VISUALS[slug],
  };
});

export const SERVICES_INDEX = servicesData.map((s) => ({ title: s.title, href: `/services/${s.slug}` }));

/** Existing five-stage delivery model (kept site-wide). */
export const PROCESS = [
  {
    step: '01',
    name: 'Discover',
    purpose: 'Understand the challenge',
    detail: 'We audit technical constraints, data flows and commercial goals before prescribing anything.',
    duration: 'Week 1–2',
    deliverables: ['Technical dependency map', 'Architecture health audit', 'Scope & milestone roadmap'],
  },
  {
    step: '02',
    name: 'Design',
    purpose: 'Define the right direction',
    detail: 'Experience design and data schemas are shaped in parallel, so design and engineering agree from day one.',
    duration: 'Week 2–4',
    deliverables: ['Design system tokens', 'Clickable prototype', 'Database & API contracts'],
  },
  {
    step: '03',
    name: 'Build',
    purpose: 'Engineer the solution',
    detail: 'Sprint-based delivery with strict typing, automated tests and peer review on every change.',
    duration: '2-week sprints',
    deliverables: ['Type-safe codebase', 'Automated test suites', 'Staging & preview deploys'],
  },
  {
    step: '04',
    name: 'Launch',
    purpose: 'Ship without disruption',
    detail: 'CI/CD pipelines, security hardening and staged releases with live observability.',
    duration: 'Launch sprint',
    deliverables: ['CI/CD pipeline', 'Security & OWASP review', 'Production cutover'],
  },
  {
    step: '05',
    name: 'Scale',
    purpose: 'Optimise and evolve',
    detail: 'Monitoring, performance work and iterative features as the business grows.',
    duration: 'Ongoing',
    deliverables: ['Telemetry dashboards', 'Performance optimisation', 'Architecture advisory'],
  },
];

/** Concept-study briefs written without performance claims. */
const CONCEPT_BRIEFS: Record<string, string> = {
  'fintech-payment-engine':
    'An event-driven ledger architecture for reconciling multi-currency, cross-border payments in real time.',
  'ecommerce-headless-scale':
    'A headless storefront with a real-time 3D product configurator, designed for global luxury commerce.',
  'enterprise-ai-copilot':
    'A private, zero-retention AI pipeline for triaging records and documents in regulated healthcare operations.',
};

export const CONCEPT_STUDIES = caseStudiesData.map((c, i) => ({
  index: String(i + 1).padStart(2, '0'),
  slug: c.slug,
  href: `/work/${c.slug}`,
  name: c.client,
  title: c.title,
  industry: c.industry,
  year: c.year,
  brief: CONCEPT_BRIEFS[c.slug] ?? c.headline,
  stack: c.techStack.slice(0, 4),
  image: c.image ?? '/images/case-studies/fintech-payment-engine.jpg',
}));

export const WHY = {
  eyebrow: '06 // Why SolvixBit',
  headline: "Built for What's Next.",
  commitments: ['<24h response', '100% IP ownership', '0% vendor lock-in', 'Direct senior access'],
  items: [
    {
      title: 'Problem-first engineering',
      line: 'We diagnose bottlenecks and commercial goals before choosing a stack or writing code.',
    },
    {
      title: 'Design craft meets technical rigour',
      line: 'Fluid, accessible interfaces on strictly typed, maintainable architecture.',
    },
    {
      title: 'Pragmatic AI and real automation',
      line: 'Deterministic pipelines and grounded models that remove real friction, with human review where it matters.',
    },
    {
      title: 'Zero vendor lock-in',
      line: 'Clean code, modular components and documentation, so your team owns everything.',
    },
    {
      title: 'Direct senior partner access',
      line: 'You work with the engineers and architects who build the system, with no hand-offs to juniors.',
    },
    {
      title: 'Enterprise hardening and security',
      line: 'Zero-trust architecture, automated security audits and OWASP-aligned practices.',
    },
  ],
};

/** Same curated selection the homepage used before the redesign. */
const CURATED_INSIGHTS = [
  'where-should-your-business-start-with-ai-automation',
  'from-mvp-to-scalable-saas-what-to-build-first',
  'is-headless-commerce-right-for-your-business',
];

export const INSIGHTS = CURATED_INSIGHTS.map((slug) => ARTICLES.find((a) => a.slug === slug))
  .filter((a): a is (typeof ARTICLES)[number] => Boolean(a && a.status === 'published'))
  .map((a) => ({
    slug: a.slug,
    href: `/insights/${a.slug}`,
    title: a.title,
    excerpt: a.excerpt,
    category: a.category,
    publishedAt: a.publishedAt,
    readTime: a.readingTime ?? a.readTime ?? '',
    image: a.coverImage ?? '/images/insights/ai-automation-roadmap.jpg',
  }));

export const CONTACT = {
  eyebrow: '08 // Start a conversation',
  headline: ['Have an Ambitious Idea?', "Let's Make It Real."],
  support:
    "Tell us what you're trying to achieve. We'll help turn your challenge into a practical technology solution.",
  cta: { label: 'Start a Conversation', href: '/start-a-project' },
  email: 'hello@solvixbit.com',
  response: 'Response within 24 business hours',
  linkedin: 'https://www.linkedin.com/company/solvixbit/',
};

export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
