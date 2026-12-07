'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * ArticleToc — sticky contents list that tracks the section being read,
 * plus a thin reading-progress bar pinned under the top edge of the viewport.
 */
export function ArticleToc({ items: raw }: { items: { id?: string; title: string }[] }) {
  const items = React.useMemo(
    () => raw.filter((i): i is { id: string; title: string } => !!i.id),
    [raw]
  );
  const [active, setActive] = useState(items[0]?.id ?? '');
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    const body = document.querySelector<HTMLElement>('[data-article-body]');
    if (!body || !bar.current) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = body.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / Math.max(1, total)));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="sx-progress" aria-hidden="true">
        <div ref={bar} className="sx-progress__bar" />
      </div>
      {items.length > 0 && (
        <nav aria-label="Table of contents" className="sx-toc">
          <p className="sx-toc__label sx-mono">In this article</p>
          <ol>
            {items.map((item, i) => (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined}>
                  <span className="sx-mono">{String(i + 1).padStart(2, '0')}</span>
                  {item.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </>
  );
}
