'use client';

/**
 * ProjectShowcase — concept studies, presented honestly.
 *
 * Every study is server-rendered in the HTML (no JS needed to read it).
 * With JS on wide screens it becomes a viewer: one study at a time, with
 * previous/next, an index, and the glass-shatter transition between images
 * (crossfade on low/static tiers). On small screens it's a swipeable row.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { playShatter } from './transition/glassShatter';
import { detectMotionTier } from '../../lib/motion/tier';

type Study = {
  index: string;
  slug: string;
  href: string;
  name: string;
  title: string;
  industry: string;
  year: string;
  brief: string;
  stack: string[];
  image: string;
};

export function ProjectShowcase({ studies }: { studies: Study[] }) {
  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const [busy, setBusy] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setEnhanced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const go = useCallback(
    async (next: number) => {
      if (busy || next === active) return;
      const target = (next + studies.length) % studies.length;
      const tier = detectMotionTier();
      const frame = frameRef.current;
      const outgoing = frame?.querySelector<HTMLImageElement>(`[data-study-img="${active}"] img`);

      // The destination becomes visible underneath first; the shatter plays over it.
      setActive(target);
      if (liveRef.current) {
        liveRef.current.textContent = `Concept study ${target + 1} of ${studies.length}: ${studies[target].title}`;
      }
      if (frame && outgoing && (tier === 'high' || tier === 'standard')) {
        setBusy(true);
        await playShatter(frame, outgoing, {
          cols: tier === 'high' ? 4 : 3,
          rows: tier === 'high' ? 3 : 2,
          origin: { x: next > active ? 0.7 : 0.3, y: 0.45 },
        });
        setBusy(false);
      }
    },
    [active, busy, studies]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!enhanced) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(active + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(active - 1);
    }
  };

  return (
    <section
      className={`sx-work${enhanced ? ' is-enhanced' : ''}`}
      aria-labelledby="sx-work-title"
      aria-roledescription={enhanced ? 'carousel' : undefined}
      onKeyDown={onKeyDown}
    >
      <div className="sx-wrap">
        <div className="sx-work__head">
          <div>
            <p className="sx-eyebrow" data-reveal>04 // Selected work</p>
            <h2 id="sx-work-title" className="sx-h2" data-reveal>Concept studies.</h2>
          </div>
          <p className="sx-work__note" data-reveal>
            Illustrative architectures that show how we approach real problems. Client names and scenarios are
            concepts, not engagements.
          </p>
        </div>

        <div className="sx-work__stage">
          <div className="sx-work__frame" ref={frameRef}>
            {studies.map((s, i) => (
              <div
                key={s.slug}
                className={`sx-work__img${i === active ? ' is-active' : ''}`}
                data-study-img={i}
                aria-hidden={enhanced && i !== active ? true : undefined}
              >
                <Image
                  src={s.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 58vw, 88vw"
                  priority={false}
                />
              </div>
            ))}
          </div>

          <div className="sx-work__list">
            {studies.map((s, i) => (
              <article
                key={s.slug}
                className={`sx-study${i === active ? ' is-active' : ''}`}
                aria-hidden={enhanced && i !== active ? true : undefined}
                // inert keeps hidden studies out of the tab order on wide screens
                {...(enhanced && i !== active ? { inert: true } : {})}
              >
                <div className="sx-study__media" aria-hidden="true">
                  <Image src={s.image} alt="" fill sizes="88vw" />
                </div>
                <p className="sx-study__label sx-mono">
                  <span className="sx-badge">Concept study</span> {s.industry}
                </p>
                <h3 className="sx-study__title">
                  <span className="sx-study__name">{s.name}</span>
                  {s.title}
                </h3>
                <p className="sx-study__brief">{s.brief}</p>
                <ul className="sx-chips" aria-label="Architecture stack">
                  {s.stack.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <Link href={s.href} className="sx-link">
                  Read the concept study <span className="sx-sr">: {s.title}</span>
                  <svg className="sx-arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </article>
            ))}
          </div>
        </div>

        {enhanced && (
          <div className="sx-work__nav">
            <div className="sx-work__dots" role="group" aria-label="Choose a concept study">
              {studies.map((s, i) => (
                <button
                  key={s.slug}
                  type="button"
                  className={`sx-work__dot${i === active ? ' is-active' : ''}`}
                  aria-pressed={i === active}
                  aria-label={`Concept study ${i + 1}: ${s.title}`}
                  onClick={() => go(i)}
                >
                  <span className="sx-mono">{s.index}</span>
                </button>
              ))}
            </div>
            <div className="sx-work__arrows">
              <button type="button" className="sx-round" aria-label="Previous concept study" onClick={() => go(active - 1)}>
                <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M13 8H3M7 4L3 8l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" className="sx-round" aria-label="Next concept study" onClick={() => go(active + 1)}>
                <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <Link href="/work" className="sx-link">
              All work <svg className="sx-arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          </div>
        )}
        <p ref={liveRef} className="sx-sr" aria-live="polite" />
      </div>
    </section>
  );
}
