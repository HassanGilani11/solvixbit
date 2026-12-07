'use client';

/**
 * HomeMotion — the homepage's single GSAP orchestrator.
 *
 * One useGSAP scope, one ScrollTrigger instance set, cleaned up on unmount.
 * Rules: transforms/opacity only, no React state in scroll callbacks, content
 * is never hidden before JS runs (hidden states are applied here, below the fold).
 */

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { detectMotionTier } from '../../lib/motion/tier';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

const EASE = 'expo.out';

export function HomeMotion() {
  const scopeRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const root = scopeRef.current?.closest('.sx-home') as HTMLElement | null;
    if (!root) return;

    const tier = detectMotionTier();
    root.classList.add('sx-motion-ready');
    if (tier === 'static') {
      root.classList.add('sx-motion-static');
      return;
    }

    const q = gsap.utils.selector(root);
    const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
    const allowPin = tier === 'high' || tier === 'standard';

    /* -- Process: pinned on wide screens, a scrolling timeline elsewhere.
       Created FIRST so every trigger further down the page accounts for the
       pin's extra scroll distance. -- */
    const stages = q('[data-stage]');
    const fill = q('[data-process-fill]')[0];
    const setActive = (progress: number) => {
      const n = stages.length;
      stages.forEach((s, i) => {
        s.classList.toggle('is-reached', progress >= i / n + 0.02);
        s.classList.toggle('is-current', progress >= i / n + 0.02 && progress < (i + 1) / n + 0.02);
      });
    };

    const mm = gsap.matchMedia();
    mm.add(
      {
        wide: '(min-width: 1024px)',
        narrow: '(max-width: 1023.98px)',
      },
      (ctx) => {
        const { wide } = ctx.conditions as { wide: boolean; narrow: boolean };
        const process = q('[data-process]')[0];
        if (!process || !fill) return;

        if (wide && allowPin) {
          gsap.set(fill, { scaleX: 0, transformOrigin: 'left center' });
          ScrollTrigger.create({
            trigger: process,
            pin: process.querySelector('.sx-process__pin'),
            start: 'top top',
            end: '+=150%',
            scrub: 0.4,
            onUpdate: (self) => {
              gsap.set(fill, { scaleX: self.progress });
              setActive(self.progress);
            },
          });
        } else {
          gsap.set(fill, { scaleY: 0, scaleX: 1, transformOrigin: 'center top' });
          ScrollTrigger.create({
            trigger: process.querySelector('.sx-process__track'),
            start: 'top 70%',
            end: 'bottom 60%',
            scrub: true,
            onUpdate: (self) => {
              gsap.set(fill, { scaleY: self.progress });
              setActive(self.progress);
            },
          });
        }
      }
    );


    /* -- Generic reveals: mask-and-lift, only for content not yet on screen.
       IntersectionObserver (not scroll events) so a jump via anchor link or
       keyboard still reveals everything it lands on. -- */
    const reveals = q('[data-reveal]').filter(belowFold);
    gsap.set(reveals, { y: 32, autoAlpha: 0 });
    const revealIO = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target);
        if (!entering.length) return;
        entering.forEach((el) => revealIO.unobserve(el));
        gsap.to(entering, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE, stagger: 0.06, overwrite: true });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    reveals.forEach((el) => revealIO.observe(el));

    /* -- Headline line reveals -- */
    q('[data-reveal-words]').forEach((el) => {
      if (!belowFold(el)) return;
      const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'sx-split-line' });
      gsap.from(split.lines, {
        yPercent: 105,
        duration: 1.0,
        ease: EASE,
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
      });
    });

    /* -- Pillar underlines -- */
    q('[data-underline]').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => el.classList.add('is-in'),
      });
    });

    /* -- Hero hand-off: headline drifts up slower than the page (scrubbed) -- */
    const heroInner = q('.sx-hero__inner')[0];
    if (heroInner) {
      gsap.to(heroInner, {
        yPercent: -18,
        autoAlpha: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: '.sx-hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }

    /* -- Statement thread: the silk becomes a single line down the margin -- */
    const thread = q('[data-thread]')[0];
    if (thread) {
      gsap.fromTo(
        thread,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.sx-statement', start: 'top 75%', end: 'bottom 60%', scrub: true },
        }
      );
    }

    /* -- What We Do: active index + illustrations draw in -- */
    const links = q('[data-solution-link]');
    q('[data-solution]').forEach((panel) => {
      const slug = panel.getAttribute('data-solution');
      const strokes = panel.querySelectorAll('.sx-draw');
      const card = panel.querySelector('.sx-panel__card');
      const num = panel.querySelector('.sx-panel__num');

      if (belowFold(panel)) {
        gsap.set(strokes, { strokeDashoffset: 1 });
        gsap.set(card, { y: 40, autoAlpha: 0 });
        gsap.set(num, { yPercent: 30, autoAlpha: 0 });
        gsap
          .timeline({ scrollTrigger: { trigger: panel, start: 'top 75%', once: true } })
          .to(num, { yPercent: 0, autoAlpha: 1, duration: 1.0, ease: EASE })
          .to(strokes, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.08 }, 0.1)
          .to(card, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE }, 0.2);
      }

      ScrollTrigger.create({
        trigger: panel,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (!self.isActive) return;
          links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('data-solution-link') === slug));
        },
      });
    });

    /* -- Final CTA: one considered pulse when it arrives (no loop) -- */
    const finalCta = q('[data-cta-final]')[0];
    if (finalCta) {
      ScrollTrigger.create({
        trigger: finalCta,
        start: 'top 85%',
        once: true,
        onEnter: () => finalCta.classList.add('is-arrived'),
      });
    }

    /* Layout settles once fonts and images are in. */
    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh, { once: true });

    return () => {
      revealIO.disconnect();
      mm.revert();
      window.removeEventListener('load', refresh);
    };
  });

  return <span ref={scopeRef} hidden />;
}
