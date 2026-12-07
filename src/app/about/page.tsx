import React from 'react';
import { PageHero, PageCTA } from '@/components/experience/PageHero';
import type { Metadata } from 'next';
import { teamMembers, companyValues } from '../../config/about';
import { Sec, SecHead } from '@/components/experience/Sections';

export const metadata: Metadata = {
  title: 'About Us & Engineering Philosophy | SOLVIXBIT',
  description:
    'Learn about SOLVIXBIT: A creative technology and software engineering partner helping businesses design, build, automate, and scale digital products.',
  keywords: [
    'About SOLVIXBIT',
    'Software Engineering Firm',
    'Engineering Philosophy',
    'Technology Consulting Leadership',
    'Custom Software Company',
  ],
  alternates: {
    canonical: 'https://www.solvixbit.com/about',
  },
  openGraph: {
    title: 'About Us & Engineering Philosophy | SOLVIXBIT',
    description:
      'Learn about SOLVIXBIT: A creative technology and software engineering partner helping businesses design, build, automate, and scale digital products.',
    url: 'https://www.solvixbit.com/about',
  },
};

export default function AboutPage() {
  return (
    <main style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <PageHero
        eyebrow="The SOLVIXBIT principle"
        title={<>Technology that <em>solves.</em></>}
        lead="SOLVIXBIT was founded on a simple conviction: modern businesses do not need more bloated agencies or theoretical consultants. They need veteran engineering partners who take direct ownership of outcomes."
        sublead="We combine deep software engineering capability with bespoke digital visual craft to build software, AI workflows, and commerce systems that scale effortlessly."
        primary={{ label: 'Start a Project', href: '/start-a-project' }}
        secondary={{ label: 'How we work', href: '#principles' }}
      />

      {/* Principles */}
      <Sec tone="ink" id="principles" label="Our core principles">
        <div className="sx-split">
          <div className="sx-split__head">
            <p className="sx-eyebrow">
              <span className="sx-sechead__tick" aria-hidden="true" />
              How we operate
            </p>
            <h2 className="sx-sechead__title">
              Our core <em>principles.</em>
            </h2>
            <p className="sx-sechead__lead">
              The rules every engagement runs on, from the first discovery call to production handover.
            </p>
          </div>
          <ol className="sx-principles" data-stagger>
            {companyValues.map((val) => (
              <li key={val.number} className="sx-principle">
                <span className="sx-principle__num sx-mono">{val.number}</span>
                <div>
                  <h3 className="sx-principle__title">{val.title}</h3>
                  <p className="sx-principle__body">{val.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Sec>

      {/* Leadership */}
      <Sec tone="paper" label="Senior leadership">
        <SecHead
          eyebrow="Senior leadership"
          title={<>The partners behind <em>every project.</em></>}
          lead="You work directly with the people who design the systems and write the production code."
        />
        <ul className="sx-team" data-stagger>
          {teamMembers.map((member) => (
            <li key={member.name} className="sx-member" style={{ ['--accent' as string]: member.avatarColor }}>
              <span className="sx-member__mono" aria-hidden="true">
                {member.name
                  .split(' ')
                  .filter((n) => /^[A-Z]/.test(n) && !n.endsWith('.'))
                  .map((n) => n[0])
                  .join('')}
              </span>
              <h3 className="sx-member__name">{member.name}</h3>
              <p className="sx-member__role sx-mono">{member.role}</p>
              <p className="sx-member__bio">{member.bio}</p>
              <p className="sx-member__focus">
                <span className="sx-mono">Focus</span>
                {member.specialty}
              </p>
            </li>
          ))}
        </ul>
      </Sec>

      {/* Closing */}
      <PageCTA
        eyebrow="Start a conversation"
        title={<>Have something <em>ambitious</em> to build?</>}
        lead="Let’s collaborate to turn your next challenge into a high-performance reality."
        cta={{ label: 'Start a Project Consultation', href: '/start-a-project' }}
      />
    </main>
  );
}
