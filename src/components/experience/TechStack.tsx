'use client';

import React, { useRef, useState } from 'react';
import { CATEGORIES } from '../home/TechnologyMatrix';
import { Check } from './Sections';

/**
 * TechStack — the engineering ecosystem as a tabbed instrument panel.
 * WAI-ARIA tabs (arrow keys, Home/End). The panel re-mounts on change so its
 * contents play the CSS entrance.
 */
export function TechStack() {
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const cat = CATEGORIES[active];

  const onKey = (e: React.KeyboardEvent) => {
    const last = CATEGORIES.length - 1;
    let next = active;
    if (e.key === 'ArrowRight') next = active === last ? 0 : active + 1;
    else if (e.key === 'ArrowLeft') next = active === 0 ? last : active - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="sx-stack">
      <div className="sx-stack__tabs" role="tablist" aria-label="Technology disciplines" onKeyDown={onKey} data-reveal>
        {CATEGORIES.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`stack-tab-${c.id}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`stack-panel-${c.id}`}
            tabIndex={i === active ? 0 : -1}
            className="sx-stack__tab"
            onClick={() => setActive(i)}
          >
            <span className="sx-mono sx-stack__tabnum">{String(i + 1).padStart(2, '0')}</span>
            {c.shortName}
          </button>
        ))}
      </div>

      <div
        key={cat.id}
        id={`stack-panel-${cat.id}`}
        role="tabpanel"
        aria-labelledby={`stack-tab-${cat.id}`}
        className="sx-stack__panel"
        data-reveal
      >
        <div className="sx-stack__copy">
          <p className="sx-eyebrow sx-stack__badge">{cat.badge}</p>
          <h3 className="sx-stack__headline">{cat.headline}</h3>
          <p className="sx-stack__desc">{cat.description}</p>
          <ul className="sx-stack__metrics">
            {cat.metrics.map((m) => (
              <li key={m}>
                <Check />
                {m}
              </li>
            ))}
          </ul>
        </div>
        <ul className="sx-stack__grid" aria-label={`${cat.name} technologies`}>
          {cat.techs.map((t, i) => (
            <li key={t.name} className="sx-tech" style={{ ['--i' as string]: i, ['--brand' as string]: t.brandColor }}>
              <span className="sx-tech__icon" aria-hidden="true">
                {t.iconSvg}
              </span>
              <span className="sx-tech__name">{t.name}</span>
              <span className="sx-tech__role">{t.role}</span>
              <span className="sx-tech__tag sx-mono">{t.tag}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
