import React from 'react';
import type { SolutionVisual as Kind } from './content';

/**
 * Line illustrations for the four lead solutions. Every stroke uses
 * pathLength=1 so GSAP can draw it in with stroke-dashoffset.
 * Drawn with the `</>` mark's 45° geometry. Decorative: hidden from AT.
 */
export function SolutionVisual({ kind }: { kind: Kind }) {
  const common = {
    className: 'sx-visual',
    viewBox: '0 0 400 300',
    'aria-hidden': true,
    focusable: false,
  } as const;
  const line = { pathLength: 1, className: 'sx-draw' };

  if (kind === 'layers') {
    // Monolith deconstructed into stacked, offset service layers.
    return (
      <svg {...common}>
        <path {...line} d="M70 210 L200 150 L330 210 L200 270 Z" />
        <path {...line} d="M70 170 L200 110 L330 170 L200 230 Z" />
        <path {...line} d="M70 130 L200 70 L330 130 L200 190 Z" className="sx-draw sx-draw--accent" />
        <path {...line} d="M200 70 L200 30" />
        <path {...line} d="M70 130 L70 210 M330 130 L330 210 M200 190 L200 270" />
        <circle {...line} cx="200" cy="30" r="6" className="sx-draw sx-draw--signal" />
      </svg>
    );
  }
  if (kind === 'flow') {
    // Documents entering, agents routing, a human-in-the-loop checkpoint.
    return (
      <svg {...common}>
        <path {...line} d="M40 90 H120 M40 150 H120 M40 210 H120" />
        <path {...line} d="M120 90 C170 90 170 150 210 150 M120 210 C170 210 170 150 210 150 M120 150 H210" />
        <rect {...line} x="210" y="120" width="70" height="60" rx="10" className="sx-draw sx-draw--accent" />
        <path {...line} d="M280 150 H360" />
        <path {...line} d="M245 180 V240 H320 V200" />
        <circle {...line} cx="360" cy="150" r="8" className="sx-draw sx-draw--signal" />
      </svg>
    );
  }
  if (kind === 'arc') {
    // Zero to one: a trajectory rising off a baseline through release markers.
    return (
      <svg {...common}>
        <path {...line} d="M40 250 H360" />
        <path {...line} d="M60 250 C140 245 200 210 250 150 S330 50 350 40" className="sx-draw sx-draw--accent" />
        <path {...line} d="M130 250 V236 M200 250 V214 M260 250 V140" />
        <circle {...line} cx="350" cy="40" r="8" className="sx-draw sx-draw--signal" />
        <path {...line} d="M60 250 L60 230" />
      </svg>
    );
  }
  // Headless commerce: a decoupled storefront grid fed by one API line.
  return (
    <svg {...common}>
      <rect {...line} x="60" y="60" width="80" height="70" rx="8" />
      <rect {...line} x="160" y="60" width="80" height="70" rx="8" className="sx-draw sx-draw--accent" />
      <rect {...line} x="260" y="60" width="80" height="70" rx="8" />
      <path {...line} d="M100 130 V180 H300 V130 M200 130 V180" />
      <path {...line} d="M200 180 V240" />
      <rect {...line} x="150" y="240" width="100" height="30" rx="15" />
      <circle {...line} cx="200" cy="255" r="5" className="sx-draw sx-draw--signal" />
    </svg>
  );
}
