import React from 'react';
import Link from 'next/link';
import { SilkLoader } from './silk/SilkLoader';
import { PointerFX } from './PointerFX';
import { PageMotion } from './PageMotion';

/**
 * PageHero — the "Signal Through Silk" stage for main pages.
 * Server-rendered copy over the shared silk canvas, the floating glass nav sits
 * on top (data-nav-overlay), and the pointer layer + page reveals are mounted here
 * once per page. Use it as the first section of a page's <main>.
 */

type Cta = { label: string; href: string; cursor?: string };
export type Crumb = { label: string; href?: string };

export function PageHero({
  eyebrow,
  title,
  lead,
  sublead,
  primary,
  secondary,
  children,
  crumbs,
  size = 'lg',
}: {
  /** Breadcrumb trail shown above the eyebrow (detail pages). */
  crumbs?: Crumb[];
  /** 'md' = smaller headline for long detail-page titles. */
  size?: 'lg' | 'md';
  eyebrow: string;
  title: React.ReactNode;
  lead: string;
  sublead?: string;
  primary?: Cta;
  secondary?: Cta;
  /** Optional strip under the CTAs (e.g. commitments). */
  children?: React.ReactNode;
}) {
  return (
    <>
      <SilkLoader />
      <PointerFX />
      <PageMotion />
      <section
        className={`sx-page-hero${size === 'md' ? ' sx-page-hero--md' : ''}`}
        data-silk-zone="hero"
        data-nav-tone="dark"
        data-nav-overlay
      >
        <div className="sx-silk-fallback" aria-hidden="true" />
        <div className="sx-wrap sx-page-hero__inner">
          {crumbs && crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="sx-crumbs" data-hero-item>
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                {crumbs.map((c, i) => (
                  <li key={`${c.label}-${i}`}>
                    {c.href && i < crumbs.length - 1 ? (
                      <Link href={c.href}>{c.label}</Link>
                    ) : (
                      <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{c.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <p className="sx-eyebrow" data-hero-item>
            <span className="sx-dot" aria-hidden="true" /> {eyebrow}
          </p>
          <h1 className="sx-page-hero__title">
            <span data-hero-line>{title}</span>
          </h1>
          <p className="sx-page-hero__lead" data-hero-item>
            {lead}
          </p>
          {sublead && (
            <p className="sx-page-hero__sublead" data-hero-item>
              {sublead}
            </p>
          )}
          {(primary || secondary) && (
            <div className="sx-hero__ctas sx-page-hero__ctas" data-hero-item>
              {primary && (
                <Link href={primary.href} className="sx-btn sx-btn--primary" data-cursor={primary.cursor ?? 'Start'}>
                  <span className="sx-btn__dot" aria-hidden="true" />
                  {primary.label}
                </Link>
              )}
              {secondary &&
                (secondary.href.startsWith('#') ? (
                  <a href={secondary.href} className="sx-btn sx-btn--ghost" data-cursor={secondary.cursor ?? 'Explore'}>
                    {secondary.label}
                    <Arrow />
                  </a>
                ) : (
                  <Link href={secondary.href} className="sx-btn sx-btn--ghost" data-cursor={secondary.cursor ?? 'Explore'}>
                    {secondary.label}
                    <Arrow />
                  </Link>
                ))}
            </div>
          )}
          {children && (
            <div className="sx-page-hero__extra" data-hero-item>
              {children}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** Closing call to action on the calm silk sheet. */
export function PageCTA({
  eyebrow,
  title,
  lead,
  cta,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead: string;
  cta: Cta;
}) {
  return (
    <section className="sx-page-cta" data-silk-zone="calm" data-nav-tone="dark">
      <div className="sx-silk-fallback sx-silk-fallback--calm" aria-hidden="true" />
      <div className="sx-wrap sx-contact__inner">
        <p className="sx-eyebrow" data-reveal>
          {eyebrow}
        </p>
        <h2 className="sx-page-cta__title" data-reveal>
          {title}
        </h2>
        <p className="sx-contact__support" data-reveal>
          {lead}
        </p>
        <div data-reveal>
          <Link href={cta.href} className="sx-btn sx-btn--primary sx-btn--lg" data-cursor={cta.cursor ?? "Let's talk"}>
            <span className="sx-btn__dot" aria-hidden="true" />
            {cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

function Arrow() {
  return (
    <svg className="sx-arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
