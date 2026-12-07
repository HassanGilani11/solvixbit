import React from 'react';

/**
 * Inner-page section primitives for the "Signal Through Silk" pages.
 * Every section paints its own opaque background (the silk canvas is fixed
 * behind the page) and tells the glass nav which tone it sits on.
 */

export type SecTone = 'paper' | 'white' | 'ink' | 'deep';

export function Sec({
  tone,
  id,
  className,
  label,
  children,
}: {
  tone: SecTone;
  id?: string;
  className?: string;
  label?: string;
  children: React.ReactNode;
}) {
  const dark = tone === 'ink' || tone === 'deep';
  return (
    <section
      id={id}
      aria-label={label}
      className={`sx-sec sx-sec--${tone}${className ? ` ${className}` : ''}`}
      data-nav-tone={dark ? 'dark' : 'light'}
    >
      <div className="sx-wrap">{children}</div>
    </section>
  );
}

export function SecHead({
  eyebrow,
  title,
  lead,
  aside,
  wide,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** Right-hand slot (link, note) on wide screens. */
  aside?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <header className={`sx-sechead${wide ? ' sx-sechead--wide' : ''}`}>
      <div className="sx-sechead__main">
        <p className="sx-eyebrow sx-sechead__eyebrow">
          <span className="sx-sechead__tick" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="sx-sechead__title">{title}</h2>
      </div>
      {(lead || aside) && (
        <div className="sx-sechead__side" data-reveal>
          {lead && <p className="sx-sechead__lead">{lead}</p>}
          {aside}
        </div>
      )}
    </header>
  );
}

export function ArrowIcon({ diagonal = false, size = 16 }: { diagonal?: boolean; size?: number }) {
  return (
    <svg className="sx-arrow" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {diagonal ? (
        <path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function Check() {
  return (
    <svg className="sx-check" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path d="M2.5 7.4l2.9 2.8 6.1-6.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
