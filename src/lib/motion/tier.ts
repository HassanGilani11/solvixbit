/**
 * SOLVIXBIT motion quality tiers.
 *
 * Decided once per visit on the client and cached on <html data-motion-tier>.
 *  - high:     full silk (DPR <= 1.5), cursor interaction, pinned storytelling
 *  - standard: reduced-resolution silk, no cursor dent, lighter effects
 *  - low:      no WebGL; static silk still, CSS-only reveals
 *  - static:   prefers-reduced-motion; instant states, no scroll-linked motion
 *
 * A runtime watchdog (see `reportSlowFrames`) can only ever step DOWN a tier.
 */

export type MotionTier = 'high' | 'standard' | 'low' | 'static';

const ORDER: MotionTier[] = ['static', 'low', 'standard', 'high'];
let cached: MotionTier | null = null;
const listeners = new Set<(tier: MotionTier) => void>();

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    const ok = !!gl;
    // Release the probe context straight away.
    (gl as WebGL2RenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function hasFinePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function detectMotionTier(): MotionTier {
  if (cached) return cached;
  if (typeof window === 'undefined') return 'static';

  if (prefersReducedMotion()) return setTier('static');

  const nav = navigator as NavigatorWithHints;
  const memory = nav.deviceMemory ?? 8; // Safari/Firefox don't expose it: assume capable.
  const cores = nav.hardwareConcurrency ?? 4;
  const saveData = !!nav.connection?.saveData;
  const slowNet = /(^|-)2g$/.test(nav.connection?.effectiveType ?? '');
  const fine = hasFinePointer();

  if (saveData || slowNet || !hasWebGL2()) return setTier('low');
  if (!fine && (memory < 4 || cores < 4)) return setTier('low');
  if (fine && memory >= 8 && cores >= 8) return setTier('high');
  return setTier('standard');
}

function setTier(tier: MotionTier): MotionTier {
  cached = tier;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.motionTier = tier;
  }
  listeners.forEach((fn) => fn(tier));
  return tier;
}

/** Step down one tier (never up). Called by render loops that miss their frame budget. */
export function downgradeMotionTier(): MotionTier {
  const current = detectMotionTier();
  const idx = ORDER.indexOf(current);
  // Never fall below 'low' at runtime: 'static' is reserved for the user's own reduced-motion choice.
  const next = ORDER[Math.max(1, idx - 1)];
  return next === current ? current : setTier(next);
}

export function onMotionTierChange(fn: (tier: MotionTier) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * Tracks frame times and downgrades the tier when frames stay slow.
 * Returns a function to feed each frame's delta (ms); it returns true when it downgraded.
 */
export function createFrameWatchdog(budgetMs = 24, windowMs = 2000) {
  let slowFor = 0;
  return (deltaMs: number): boolean => {
    // Ignore huge gaps (tab switches, debugger pauses).
    if (deltaMs > 250) return false;
    slowFor = deltaMs > budgetMs ? slowFor + deltaMs : Math.max(0, slowFor - deltaMs * 2);
    if (slowFor > windowMs) {
      slowFor = 0;
      downgradeMotionTier();
      return true;
    }
    return false;
  };
}
