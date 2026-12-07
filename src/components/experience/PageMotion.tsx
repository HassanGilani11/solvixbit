'use client';

/**
 * PageMotion — scroll choreography for main pages that use PageHero.
 *
 *  - [data-reveal]            the element rises in when it enters.
 *  - [data-stagger] > *       children rise in, staggered in reading order.
 *  - .sx-sec h2               section headings rise in.
 *  - [data-inview]            gets `.is-in` once visible (CSS drives timelines, rules).
 *  - [data-draw]              SVG `.sx-draw` strokes inside are drawn in.
 *
 * IntersectionObserver based, so anchor jumps reveal what they land on.
 * Nothing is hidden before JS runs; reduced-motion / static tier visitors get
 * the final state immediately.
 */

import { useEffect } from 'react';
import gsap from 'gsap';
import { usePathname } from 'next/navigation';
import { detectMotionTier } from '../../lib/motion/tier';

export function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    const tier = detectMotionTier();

    const inview = Array.from(main.querySelectorAll<HTMLElement>('[data-inview]'));
    if (tier === 'static') {
      inview.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;

    const rise = new Set<HTMLElement>();
    main.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      if (!el.closest('.sx-page-hero')) rise.add(el);
    });
    main.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
      Array.from(group.children).forEach((c) => c instanceof HTMLElement && rise.add(c));
    });
    main.querySelectorAll<HTMLElement>('.sx-sec h2').forEach((h) => {
      if (!h.closest('[data-reveal], [data-stagger], .sx-prose')) rise.add(h);
    });
    const targets = Array.from(rise).filter(belowFold);

    const draws = Array.from(main.querySelectorAll<HTMLElement>('[data-draw]'));
    const canDraw = tier === 'high' || tier === 'standard';

    const ctx = gsap.context(() => {
      if (targets.length) gsap.set(targets, { y: 40, autoAlpha: 0 });
      if (canDraw) {
        draws.filter(belowFold).forEach((d) => gsap.set(d.querySelectorAll('.sx-draw'), { strokeDashoffset: 1 }));
      }
    });

    const order = (a: Element, b: Element) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left;
    };

    const riseIO = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        if (!entering.length) return;
        entering.forEach((el) => riseIO.unobserve(el));
        entering.sort(order);
        ctx.add(() =>
          gsap.to(entering, {
            y: 0,
            autoAlpha: 1,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
            overwrite: true,
            clearProps: 'transform',
          })
        );
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    targets.forEach((el) => riseIO.observe(el));

    const markIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          markIO.unobserve(el);
          el.classList.add('is-in');
          if (canDraw && el.hasAttribute('data-draw')) {
            ctx.add(() =>
              gsap.to(el.querySelectorAll('.sx-draw'), {
                strokeDashoffset: 0,
                duration: 1.6,
                ease: 'power2.inOut',
                stagger: 0.12,
              })
            );
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px' }
    );
    new Set([...inview, ...draws]).forEach((el) => markIO.observe(el));

    return () => {
      riseIO.disconnect();
      markIO.disconnect();
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
