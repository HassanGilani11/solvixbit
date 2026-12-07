'use client';

/**
 * PointerFX — the cursor layer for the silk zones (hero and contact).
 *
 * - A glass ring and a signal dot follow the pointer with spring lag; the ring
 *   swells and shows a label over links and buttons, and pulses on click.
 * - Buttons in the zones are magnetic: they lean toward the cursor and settle back.
 *
 * Only on fine pointers (mouse/trackpad) and the high/standard motion tiers.
 * Touch, low and reduced-motion get nothing extra: content is never cursor-dependent.
 * All movement is transform-only via gsap.quickTo, so it never triggers React renders.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { detectMotionTier, hasFinePointer } from '../../lib/motion/tier';

export function PointerFX() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!ring || !dot || !label) return;

    const tier = detectMotionTier();
    if (!hasFinePointer() || tier === 'low' || tier === 'static') return;

    const zones = Array.from(document.querySelectorAll<HTMLElement>('[data-silk-zone]'));
    if (!zones.length) return;

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3.out' });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });

    let inZone = false;
    let overTarget: HTMLElement | null = null;

    const show = (on: boolean) => {
      if (on === inZone) return;
      inZone = on;
      document.documentElement.classList.toggle('sx-cursor-on', on);
      gsap.to([ring, dot], { autoAlpha: on ? 1 : 0, duration: 0.3, overwrite: 'auto' });
    };

    const setTarget = (el: HTMLElement | null) => {
      if (el === overTarget) return;
      overTarget = el;
      ring.classList.toggle('is-target', !!el);
      label.textContent = el ? el.dataset.cursor || (el.tagName === 'A' ? 'Open' : 'Go') : '';
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = e.target as HTMLElement;
      const zone = zones.find((z) => z.contains(t));
      // Glass elements (nav, chat) sit above the zones: hide the cursor over them.
      const blocked = t.closest('.sb-navbar, .sb-chat-launcher, .sb-chat-panel');
      show(!!zone && !blocked);
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);
      setTarget(zone && !blocked ? (t.closest('a, button') as HTMLElement | null) : null);
    };

    const onDown = () => {
      if (!inZone) return;
      gsap.fromTo(ring, { scale: 0.82 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    };

    const onLeaveWindow = () => show(false);

    // Magnetic buttons inside the zones.
    const magnets = zones.flatMap((z) => Array.from(z.querySelectorAll<HTMLElement>('.sx-btn')));
    const cleanups = magnets.map((btn) => {
      const mx = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
      const my = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
      const move = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        mx(dx * 0.22);
        my(dy * 0.32);
        btn.style.setProperty('--sx-mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      };
      const leave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
      };
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', leave);
      return () => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerleave', leave);
        gsap.set(btn, { clearProps: 'transform' });
      };
    });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      cleanups.forEach((fn) => fn());
      document.documentElement.classList.remove('sx-cursor-on');
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="sx-cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="sx-cursor-label" />
      </div>
      <div ref={dotRef} className="sx-cursor-dot" aria-hidden="true" />
    </>
  );
}
