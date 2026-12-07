'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { detectMotionTier } from '../../../lib/motion/tier';

const SilkSurface = dynamic(() => import('./SilkSurface'), { ssr: false });

/**
 * Mounts the silk canvas only after the page has painted and gone idle,
 * and only on tiers that can afford it. The headline is always the LCP element.
 */
export function SilkLoader() {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    const tier = detectMotionTier();
    if (tier === 'low' || tier === 'static') return;

    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      if (ric) ric(() => !cancelled && setMount(true), { timeout: 1200 });
      else setTimeout(() => !cancelled && setMount(true), 300);
    };

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', start);
    };
  }, []);

  return mount ? <SilkSurface /> : null;
}
