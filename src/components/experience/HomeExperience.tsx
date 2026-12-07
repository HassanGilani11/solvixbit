import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  HERO,
  STATEMENT,
  SOLUTIONS,
  SERVICES_INDEX,
  PROCESS,
  CONCEPT_STUDIES,
  WHY,
  INSIGHTS,
  CONTACT,
  formatDate,
} from './content';
import { SolutionVisual } from './SolutionVisual';
import { SilkLoader } from './silk/SilkLoader';
import { HomeMotion } from './HomeMotion';
import { ProjectShowcase } from './ProjectShowcase';
import { PointerFX } from './PointerFX';

/**
 * SOLVIXBIT homepage — "Signal Through Silk".
 * Server-rendered sections: every word is in the HTML. Motion and the silk
 * canvas are client islands layered on top and never required to read the page.
 */
export function HomeExperience() {
  return (
    <div className="sx-home" data-nav-tone="dark">
      <SilkLoader />
      <HomeMotion />
      <PointerFX />
      <main id="main-content">
        <HeroExperience />
        <StatementSection />
        <SolutionShowcase />
        <ProcessExperience />
        <ProjectShowcase studies={CONCEPT_STUDIES} />
        <WhySection />
        <InsightsSection />
        <ContactExperience />
      </main>
    </div>
  );
}

function Arrow() {
  return (
    <svg className="sx-arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 01 — HERO ------------------------------------------------------------ */
function HeroExperience() {
  return (
    <section className="sx-hero" data-silk-zone="hero" data-nav-overlay aria-labelledby="sx-hero-title">
      <div className="sx-silk-fallback" aria-hidden="true" />
      <div className="sx-hero__inner sx-wrap">
        <p className="sx-eyebrow sx-hero__eyebrow" data-hero-item>
          <span className="sx-dot" aria-hidden="true" /> {HERO.eyebrow}
        </p>
        <h1 id="sx-hero-title" className="sx-hero__title">
          <span className="sx-line"><span data-hero-line>{HERO.headlineTop}</span></span>{' '}
          <span className="sx-line"><span data-hero-line>{HERO.headlineBottom[0]}</span></span>{' '}
          <span className="sx-line">
            <span data-hero-line className="sx-hero__display">{HERO.headlineBottom[1]}</span>
          </span>
        </h1>
        <div className="sx-hero__foot">
          <p className="sx-hero__support" data-hero-item>{HERO.support}</p>
          <div className="sx-hero__ctas" data-hero-item>
            <Link href={HERO.primaryCta.href} className="sx-btn sx-btn--primary" data-cursor="Start">
              <span className="sx-btn__dot" aria-hidden="true" />
              {HERO.primaryCta.label}
            </Link>
            <a href={HERO.secondaryCta.href} className="sx-btn sx-btn--ghost" data-cursor="Explore">
              {HERO.secondaryCta.label}
              <Arrow />
            </a>
          </div>
        </div>
      </div>
      <p className="sx-hero__tagline sx-mono" data-hero-item aria-hidden="true">{HERO.tagline}</p>
      <span className="sx-hero__cue" aria-hidden="true" />
    </section>
  );
}

/* 02 — STATEMENT ------------------------------------------------------- */
function StatementSection() {
  return (
    <section className="sx-statement" aria-labelledby="sx-statement-title">
      <span className="sx-thread sx-thread--vertical" aria-hidden="true" data-thread />
      <div className="sx-wrap">
        <p className="sx-eyebrow" data-reveal>{STATEMENT.eyebrow}</p>
        <h2 id="sx-statement-title" className="sx-statement__title" data-reveal-words>
          {STATEMENT.headline[0]} <br />
          <span className="sx-statement__title-accent">{STATEMENT.headline[1]}</span>
        </h2>
        <div className="sx-statement__body">
          <p className="sx-statement__lead" data-reveal>{STATEMENT.lead}</p>
          <ul className="sx-pillars">
            {STATEMENT.pillars.map((p) => (
              <li key={p.title} className="sx-pillar" data-reveal>
                <span className="sx-pillar__name" data-underline>{p.title}</span>
                <span className="sx-pillar__line">{p.line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* 03 — WHAT WE DO ------------------------------------------------------- */
function SolutionShowcase() {
  return (
    <section id="expertise" className="sx-solutions" aria-labelledby="sx-solutions-title">
      <div className="sx-wrap sx-solutions__grid">
        <div className="sx-solutions__rail">
          <div className="sx-solutions__sticky">
            <p className="sx-eyebrow" data-reveal>02 // What we do</p>
            <h2 id="sx-solutions-title" className="sx-h2" data-reveal>
              Four ways we move business forward.
            </h2>
            <ol className="sx-solutions__index" aria-label="Solutions">
              {SOLUTIONS.map((s) => (
                <li key={s.slug}>
                  <a href={`#solution-${s.slug}`} data-solution-link={s.slug}>
                    <span className="sx-mono">{s.index}</span> {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="sx-solutions__panels">
          {SOLUTIONS.map((s) => (
            <article key={s.slug} id={`solution-${s.slug}`} className="sx-panel" data-solution={s.slug}>
              <div className="sx-panel__visual">
                <span className="sx-panel__num" aria-hidden="true">{s.index}</span>
                <SolutionVisual kind={s.visual} />
              </div>
              <div className="sx-panel__card">
                <p className="sx-eyebrow sx-eyebrow--muted">{s.category}</p>
                <h3 className="sx-panel__title">{s.title}</h3>
                <p className="sx-panel__headline">{s.headline}</p>
                <p className="sx-panel__friction">{s.friction}</p>
                <ul className="sx-chips" aria-label="Core capabilities">
                  {s.capabilities.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <Link href={s.href} className="sx-link">
                  View solution <span className="sx-sr">: {s.title}</span>
                  <Arrow />
                </Link>
              </div>
            </article>
          ))}
          <nav className="sx-services-index" aria-label="All services">
            <p className="sx-eyebrow sx-eyebrow--muted">Plus nine engineering disciplines</p>
            <ul>
              {SERVICES_INDEX.map((s) => (
                <li key={s.href}>
                  <Link href={s.href}>{s.title}</Link>
                </li>
              ))}
              <li>
                <Link href="/services" className="sx-link">
                  All services <Arrow />
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}

/* 04 — PROCESS --------------------------------------------------------- */
function ProcessExperience() {
  return (
    <section className="sx-process" aria-labelledby="sx-process-title" data-process>
      <div className="sx-process__pin">
        <div className="sx-wrap">
          <p className="sx-eyebrow" data-reveal>03 // How we work</p>
          <h2 id="sx-process-title" className="sx-h2 sx-process__title" data-reveal>
            From Complexity to Clarity.
          </h2>
          <div className="sx-process__track">
            <span className="sx-process__line" aria-hidden="true">
              <span className="sx-process__fill" data-process-fill />
            </span>
            <ol className="sx-process__stages">
            {PROCESS.map((p) => (
              <li key={p.step} className="sx-stage" data-stage>
                <span className="sx-stage__node" aria-hidden="true" />
                <span className="sx-stage__step sx-mono">{p.step} · {p.duration}</span>
                <h3 className="sx-stage__name">{p.name}</h3>
                <p className="sx-stage__purpose">{p.purpose}</p>
                <div className="sx-stage__detail">
                  <p>{p.detail}</p>
                  <ul>
                    {p.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 06 — WHY ------------------------------------------------------------- */
function WhySection() {
  return (
    <section className="sx-why" aria-labelledby="sx-why-title">
      <div className="sx-wrap sx-why__grid">
        <div className="sx-why__head">
          <p className="sx-eyebrow" data-reveal>05 // Why SolvixBit</p>
          <h2 id="sx-why-title" className="sx-h2" data-reveal>{WHY.headline}</h2>
          <ul className="sx-commitments" aria-label="Our commitments" data-reveal>
            {WHY.commitments.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <Link href="/about" className="sx-link" data-reveal>
            About SolvixBit <Arrow />
          </Link>
        </div>
        <ol className="sx-why__list">
          {WHY.items.map((item, i) => (
            <li key={item.title} className="sx-why__item" tabIndex={0} data-reveal>
              <span className="sx-mono sx-why__num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="sx-why__title">{item.title}</h3>
              <p className="sx-why__line">{item.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* 07 — INSIGHTS -------------------------------------------------------- */
function InsightsSection() {
  if (!INSIGHTS.length) return null;
  const [featured, ...rest] = INSIGHTS;
  return (
    <section className="sx-insights" data-nav-tone="light" aria-labelledby="sx-insights-title">
      <div className="sx-wrap">
        <div className="sx-insights__head">
          <div>
            <p className="sx-eyebrow sx-eyebrow--ink" data-reveal>06 // Insights</p>
            <h2 id="sx-insights-title" className="sx-h2" data-reveal>Perspectives That Move You Forward.</h2>
          </div>
          <Link href="/insights" className="sx-link sx-link--ink" data-reveal>
            All insights <Arrow />
          </Link>
        </div>
        <div className="sx-insights__grid">
          <article className="sx-article sx-article--featured" data-reveal>
            <Link href={featured.href} className="sx-article__link">
              <div className="sx-article__media">
                <Image src={featured.image} alt="" fill sizes="(min-width: 1024px) 56vw, 100vw" />
              </div>
              <p className="sx-article__meta sx-mono">
                {featured.category} · <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time> · {featured.readTime}
              </p>
              <h3 className="sx-article__title">{featured.title}</h3>
              <p className="sx-article__excerpt">{featured.excerpt}</p>
            </Link>
          </article>
          <div className="sx-insights__side">
            {rest.map((a) => (
              <article key={a.slug} className="sx-article" data-reveal>
                <Link href={a.href} className="sx-article__link">
                  <div className="sx-article__media sx-article__media--small">
                    <Image src={a.image} alt="" fill sizes="(min-width: 1024px) 30vw, 80vw" />
                  </div>
                  <p className="sx-article__meta sx-mono">
                    {a.category} · <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time> · {a.readTime}
                  </p>
                  <h3 className="sx-article__title sx-article__title--small">{a.title}</h3>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* 08 — CONTACT --------------------------------------------------------- */
function ContactExperience() {
  return (
    <section className="sx-contact" data-silk-zone="calm" aria-labelledby="sx-contact-title">
      <div className="sx-silk-fallback sx-silk-fallback--calm" aria-hidden="true" />
      <div className="sx-wrap sx-contact__inner">
        <p className="sx-eyebrow" data-reveal>07 // Start a conversation</p>
        <h2 id="sx-contact-title" className="sx-contact__title" data-reveal-words>
          {CONTACT.headline[0]} <br />
          <span className="sx-contact__accent">{CONTACT.headline[1]}</span>
        </h2>
        <p className="sx-contact__support" data-reveal>{CONTACT.support}</p>
        <div data-reveal>
          <Link href={CONTACT.cta.href} className="sx-btn sx-btn--primary sx-btn--lg" data-cta-final data-cursor="Let's talk">
            <span className="sx-btn__dot" aria-hidden="true" />
            {CONTACT.cta.label}
          </Link>
        </div>
        <ul className="sx-contact__strip" data-reveal>
          <li>
            <a href={`mailto:${CONTACT.email}`} data-cursor="Email">{CONTACT.email}</a>
          </li>
          <li>{CONTACT.response}</li>
          <li>
            <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" data-cursor="Visit">
              LinkedIn <span className="sx-sr">(opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
