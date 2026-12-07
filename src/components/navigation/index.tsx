'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';
import { Container } from '../layout';
import { Logo } from '../brand/Logo';
import { servicesData } from '../../config/services';
import { solutionsData } from '../../config/solutions';
import { caseStudiesData } from '../../config/work';
import { ChevronDown, ArrowRight, LinkedInIcon } from '../icons';

export interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface NavbarProps {
  brandName?: string;
  tagline?: string;
  items?: NavItem[];
  ctaText?: string;
  onCtaClick?: () => void;
  className?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  brandName = 'SOLVIXBIT',
  tagline = 'Technology That Solves.',
  ctaText = 'Start a Project',
  onCtaClick,
  className,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname() || '/';
  const isHome = pathname === '/';
  // Dark or light glass, from whatever section is under the bar ([data-nav-tone]).
  const [onDark, setOnDark] = useState(isHome);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const touchOpenRef = useRef<string | null>(null);

  // Touch screens have no hover: the first tap on Services/Solutions/Work opens its
  // menu, a second tap on the same label follows the link.
  const touchToggle = (key: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia('(hover: none)').matches) return;
    if (touchOpenRef.current !== key) {
      e.preventDefault();
      touchOpenRef.current = key;
      if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
      setActiveDropdown(key);
    }
  };

  // Tapping or clicking anywhere outside the bar closes an open menu.
  useEffect(() => {
    if (!activeDropdown) {
      touchOpenRef.current = null;
      return;
    }
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setActiveDropdown(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [activeDropdown]);

  // Liquid glass: hide on scroll down, return on scroll up (rAF-throttled, passive).
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const readTone = () => {
      const probeY = 40;
      const els = document.elementsFromPoint(window.innerWidth / 2, probeY);
      const under = els.find((el) => !headerRef.current?.contains(el));
      const toned = under?.closest<HTMLElement>('[data-nav-tone]');
      setOnDark(toned?.dataset.navTone === 'dark');
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        readTone();
        if (Math.abs(y - lastY) > 6) {
          setHidden(y > lastY && y > 160);
          lastY = y;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    // Re-read after the new route's content has painted.
    const t = window.setTimeout(readTone, 60);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(t);
    };
  }, [pathname]);

  // Refraction is only enabled where backdrop-filter accepts an SVG filter (Chromium).
  useEffect(() => {
    // Chromium-based browsers (Chrome, Edge, Opera, Samsung Internet) support SVG filters in backdrop-filter.
    const chromium = /Chrome\//.test(navigator.userAgent);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (chromium && !reduced && CSS.supports('backdrop-filter', 'blur(1px)')) {
      document.documentElement.classList.add('sb-refraction');
    }
  }, []);

  // Close menus on route change.
  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setMobileSection(null);
  }, [pathname]);

  // Mobile sheet: Escape closes, focus is trapped inside, page scroll is locked.
  useEffect(() => {
    if (!mobileOpen) return;
    const menu = menuRef.current;
    const focusables = () =>
      Array.from(
        headerRef.current?.querySelectorAll<HTMLElement>('#sb-mobile-menu a, #sb-mobile-menu button, .sb-mobile-toggle') ?? []
      );
    focusables().find((el) => menu?.contains(el))?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  // Keyboard users can open dropdowns by focusing the trigger, and leave them with Escape.
  const focusProps = (key: string) => ({
    onFocus: () => handleMouseEnter(key),
    onBlur: (e: React.FocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) handleMouseLeave();
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        setActiveDropdown(null);
        (e.currentTarget.querySelector('a') as HTMLElement | null)?.focus();
      }
    },
  });

  const handleMouseEnter = (menuKey: string) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setActiveDropdown(menuKey);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className={cn(
        'sb-navbar sb-glass-nav sb-liquid',
        onDark && 'sb-liquid--dark',
        scrolled && 'is-scrolled',
        hidden && !mobileOpen && !activeDropdown && 'is-hidden',
        mobileOpen && 'is-open',
        className
      )}
      onMouseLeave={handleMouseLeave}
    >
      {/* Liquid glass refraction map (used only where supported; see .sb-refraction). */}
      <svg className="sb-liquid__defs" aria-hidden="true" focusable="false" width="0" height="0">
        <filter id="sb-liquid-refract" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="1" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <Container>
        <div className="sb-navbar__inner">
          <Link
            href="/"
            aria-label="SOLVIXBIT home"
            style={{
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <Logo height={48} className="sb-navbar__logo" theme={onDark ? 'dark' : 'light'} />
          </Link>

          {/* Desktop Navigation with Dropdowns */}
          <nav className="sb-navbar__nav" aria-label="Main Navigation">
            {/* 1. Services with Dropdown */}
            <div
              style={{ position: 'relative' }}
              onMouseEnter={() => handleMouseEnter('services')}
              {...focusProps('services')}
            >
              <Link
                href="/services"
                className={cn('sb-navbar__link', activeDropdown === 'services' && 'sb-navbar__link--active', isActive('/services') && 'is-current')}
                aria-current={isActive('/services') ? 'page' : undefined}
                aria-haspopup="true"
                aria-expanded={activeDropdown === 'services'}
                onClick={touchToggle('services')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span>Services</span>
                <ChevronDown
                  size={12}
                  style={{
                    transform: activeDropdown === 'services' ? 'rotate(180deg)' : 'none',
                    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    opacity: 0.7,
                  }}
                />
              </Link>

              {activeDropdown === 'services' && (
                <div
                  className="sb-dropdown-menu"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: '-20px',
                    width: '560px',
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.12), 0 0 1px 1px rgba(0, 0, 0, 0.05)',
                    padding: '20px',
                    zIndex: 150,
                    animation: 'sb-fade-in 180ms ease forwards',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-family-mono)', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>
                    SPECIALIZED SERVICES
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                    {servicesData.map((service) => (
                      <Link
                        key={service.slug}
                        href={`/services/${service.slug}`}
                        onClick={() => setActiveDropdown(null)}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                          padding: '10px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          color: '#000000',
                          transition: 'background-color 150ms ease',
                        }}
                        className="sb-dropdown-item"
                      >
                        <span style={{ fontSize: '1.25rem' }}>{service.icon}</span>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>
                            {service.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '2px' }}>
                            {service.kicker}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #F3F4F6', marginTop: '14px', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Link href="/services" onClick={() => setActiveDropdown(null)} style={{ fontSize: '0.8rem', fontWeight: 600, color: '#598BFF', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }} className="sb-link-arrow">
                      <span>Explore All 9 Engineering Services</span>
                      <ArrowRight size={13} className="sb-btn__arrow" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Solutions with Dropdown */}
            <div
              style={{ position: 'relative' }}
              onMouseEnter={() => handleMouseEnter('solutions')}
              {...focusProps('solutions')}
            >
              <Link
                href="/solutions"
                className={cn('sb-navbar__link', activeDropdown === 'solutions' && 'sb-navbar__link--active', isActive('/solutions') && 'is-current')}
                aria-current={isActive('/solutions') ? 'page' : undefined}
                aria-haspopup="true"
                aria-expanded={activeDropdown === 'solutions'}
                onClick={touchToggle('solutions')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span>Solutions</span>
                <ChevronDown
                  size={12}
                  style={{
                    transform: activeDropdown === 'solutions' ? 'rotate(180deg)' : 'none',
                    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    opacity: 0.7,
                  }}
                />
              </Link>

              {activeDropdown === 'solutions' && (
                <div
                  className="sb-dropdown-menu"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: '-20px',
                    width: '480px',
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.12), 0 0 1px 1px rgba(0, 0, 0, 0.05)',
                    padding: '20px',
                    zIndex: 150,
                    animation: 'sb-fade-in 180ms ease forwards',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-family-mono)', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>
                    STRATEGIC PROBLEM DOMAINS
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {solutionsData.slice(0, 4).map((sol) => (
                      <Link
                        key={sol.slug}
                        href={`/solutions/${sol.slug}`}
                        onClick={() => setActiveDropdown(null)}
                        style={{
                          display: 'block',
                          padding: '10px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          color: '#000000',
                          transition: 'background-color 150ms ease',
                        }}
                        className="sb-dropdown-item"
                      >
                        <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>
                          {sol.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '2px' }}>
                          {sol.summary.slice(0, 75)}...
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #F3F4F6', marginTop: '12px', paddingTop: '10px' }}>
                    <Link href="/solutions" onClick={() => setActiveDropdown(null)} style={{ fontSize: '0.8rem', fontWeight: 600, color: '#598BFF', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }} className="sb-link-arrow">
                      <span>Explore All 10 Solutions</span>
                      <ArrowRight size={13} className="sb-btn__arrow" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Work with Dropdown */}
            <div
              style={{ position: 'relative' }}
              onMouseEnter={() => handleMouseEnter('work')}
              {...focusProps('work')}
            >
              <Link
                href="/work"
                className={cn('sb-navbar__link', activeDropdown === 'work' && 'sb-navbar__link--active', isActive('/work') && 'is-current')}
                aria-current={isActive('/work') ? 'page' : undefined}
                aria-haspopup="true"
                aria-expanded={activeDropdown === 'work'}
                onClick={touchToggle('work')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span>Work</span>
                <ChevronDown
                  size={12}
                  style={{
                    transform: activeDropdown === 'work' ? 'rotate(180deg)' : 'none',
                    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    opacity: 0.7,
                  }}
                />
              </Link>

              {activeDropdown === 'work' && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: '-20px',
                    width: '460px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.12), 0 0 1px 1px rgba(0, 0, 0, 0.05)',
                    padding: '20px',
                    zIndex: 150,
                    animation: 'sb-fade-in 180ms ease forwards',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-family-mono)', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>
                    FEATURED CASE STUDIES
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {caseStudiesData.map((caseStudy) => (
                      <Link
                        key={caseStudy.slug}
                        href={`/work/${caseStudy.slug}`}
                        onClick={() => setActiveDropdown(null)}
                        style={{
                          display: 'block',
                          padding: '10px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          color: '#000000',
                          transition: 'background-color 150ms ease',
                        }}
                        className="sb-dropdown-item"
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827' }}>
                            {caseStudy.client}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: '#598BFF', fontWeight: 600 }}>
                            {caseStudy.metrics[0]?.value}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '2px' }}>
                          {caseStudy.title}
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #F3F4F6', marginTop: '12px', paddingTop: '10px' }}>
                    <Link href="/work" onClick={() => setActiveDropdown(null)} style={{ fontSize: '0.8rem', fontWeight: 600, color: '#598BFF', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }} className="sb-link-arrow">
                      <span>Explore Full Portfolio Showcase</span>
                      <ArrowRight size={13} className="sb-btn__arrow" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Insights */}
            <Link href="/insights" className={cn('sb-navbar__link', isActive('/insights') && 'is-current')} aria-current={isActive('/insights') ? 'page' : undefined}>
              Insights
            </Link>

            {/* 5. About */}
            <Link href="/about" className={cn('sb-navbar__link', isActive('/about') && 'is-current')} aria-current={isActive('/about') ? 'page' : undefined}>
              About
            </Link>

            {/* 6. Contact */}
            <Link href="/contact" className={cn('sb-navbar__link', isActive('/contact') && 'is-current')} aria-current={isActive('/contact') ? 'page' : undefined}>
              Contact
            </Link>
          </nav>

          {/* Right Header Action Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Link
              href="/start-a-project"
              onClick={onCtaClick ? (e) => { e.preventDefault(); onCtaClick(); } : undefined}
              className="sb-btn sb-btn--sm sb-btn--primary sb-desktop-cta"
              style={{ textDecoration: 'none', alignItems: 'center', gap: '8px' }}
            >
              <span>{ctaText}</span>
              <ArrowRight size={14} className="sb-btn__arrow" />
            </Link>

            <button
              ref={toggleRef}
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="sb-mobile-menu"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="sb-btn sb-btn--outline sb-btn--sm sb-mobile-toggle"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                {mobileOpen ? (
                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                ) : (
                  <path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div
          id="sb-mobile-menu"
          ref={menuRef}
          className="sb-mobile-menu"
        >
          <nav aria-label="Mobile navigation" className="sb-mnav">
            {[
              {
                key: 'services',
                label: 'Services',
                href: '/services',
                all: 'All 9 services',
                items: servicesData.map((x) => ({ label: x.title, href: `/services/${x.slug}` })),
              },
              {
                key: 'solutions',
                label: 'Solutions',
                href: '/solutions',
                all: 'All 10 solutions',
                items: solutionsData.map((x) => ({ label: x.title, href: `/solutions/${x.slug}` })),
              },
              {
                key: 'work',
                label: 'Work',
                href: '/work',
                all: 'All concept work',
                items: caseStudiesData.map((x) => ({ label: x.title, href: `/work/${x.slug}` })),
              },
            ].map((group) => {
              const open = mobileSection === group.key;
              return (
                <div key={group.key} className={cn('sb-mnav__group', open && 'is-open')}>
                  <div className="sb-mnav__row">
                    <Link
                      href={group.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn('sb-mnav__link', isActive(group.href) && 'is-current')}
                      aria-current={isActive(group.href) ? 'page' : undefined}
                    >
                      {group.label}
                    </Link>
                    <button
                      type="button"
                      className="sb-mnav__toggle"
                      aria-expanded={open}
                      aria-controls={`sb-mnav-${group.key}`}
                      aria-label={`${open ? 'Hide' : 'Show'} ${group.label} pages`}
                      onClick={() => setMobileSection(open ? null : group.key)}
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                  <div id={`sb-mnav-${group.key}`} className="sb-mnav__panel" hidden={!open}>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={pathname === item.href ? 'page' : undefined}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link href={group.href} onClick={() => setMobileOpen(false)} className="sb-mnav__all">
                          {group.all} <ArrowRight size={14} />
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              );
            })}
            {[
              { label: 'Insights & Blog', href: '/insights' },
              { label: 'About', href: '/about' },
              { label: 'Contact', href: '/contact' },
            ].map((l) => (
              <div key={l.href} className="sb-mnav__group">
                <div className="sb-mnav__row">
                  <Link
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn('sb-mnav__link', isActive(l.href) && 'is-current')}
                    aria-current={isActive(l.href) ? 'page' : undefined}
                  >
                    {l.label}
                  </Link>
                </div>
              </div>
            ))}
          </nav>
          <Link
            href="/start-a-project"
            onClick={() => setMobileOpen(false)}
            className="sb-btn sb-btn--lg sb-btn--primary"
            style={{ width: '100%', textDecoration: 'none', marginTop: '8px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <span>Start a Project</span>
            <ArrowRight size={16} className="sb-btn__arrow" />
          </Link>
        </div>
      )}
    </header>
  );
};

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface FooterProps {
  brandName?: string;
  tagline?: string;
  columns?: FooterColumn[];
  copyrightYear?: number;
  className?: string;
}

const defaultFooterColumns: FooterColumn[] = [
  {
    title: 'Services',
    links: [
      { label: 'Software Development', href: '/services/software-development' },
      { label: 'AI & Automation', href: '/services/ai-automation' },
      { label: 'SaaS & Digital Products', href: '/services/saas-development' },
      { label: 'Headless Web & Ecommerce', href: '/services/web-ecommerce' },
      { label: 'Connected Systems & APIs', href: '/services/api-integrations' },
      { label: 'Cloud & Infrastructure', href: '/services/cloud-integrations' },
      { label: 'Data & Decision Systems', href: '/services/data-analytics' },
      { label: 'Security & Quality', href: '/services/security-quality' },
      { label: 'Mobile & Cross-Platform', href: '/services/mobile-engineering' },
    ],
  },
  {
    title: 'Solutions',
    links: [
      { label: 'Enterprise Modernization', href: '/solutions/enterprise-scale' },
      { label: 'AI & Process Automation', href: '/solutions/operational-automation' },
      { label: 'Zero-to-One Startup MVP', href: '/solutions/startup-mvp' },
      { label: 'Headless Global Commerce', href: '/solutions/high-conversion-commerce' },
      { label: 'Connected Systems & APIs', href: '/solutions/connected-systems-api-integration' },
      { label: 'Data Intelligence Systems', href: '/solutions/data-intelligence-decision-systems' },
      { label: 'Cloud Engineering & Reliability', href: '/solutions/cloud-engineering-reliability' },
      { label: 'Application Security & Quality', href: '/solutions/application-security-quality' },
      { label: 'B2B Portals & Platforms', href: '/solutions/b2b-portals-workflow-platforms' },
      { label: 'Digital Experience Platforms', href: '/solutions/digital-experience-conversion' },
      { label: 'Explore All 10 Solutions →', href: '/solutions' },
    ],
  },
  {
    title: 'Insights & Company',
    links: [
      { label: 'Insights & Blog', href: '/insights' },
      { label: 'Where to Start with AI', href: '/insights/where-should-your-business-start-with-ai-automation' },
      { label: 'MVP to Scalable SaaS', href: '/insights/from-mvp-to-scalable-saas-what-to-build-first' },
      { label: 'Concept Work', href: '/work' },
      { label: 'About SOLVIXBIT', href: '/about' },
    ],
  },
  {
    title: 'Project Discovery',
    links: [
      { label: 'Start a Project Consultation', href: '/start-a-project' },
      { label: 'hello@solvixbit.com', href: 'mailto:hello@solvixbit.com' },
      { label: 'LinkedIn Company Page', href: 'https://www.linkedin.com/company/solvixbit/' },
      { label: 'Contact Hub', href: '/contact' },
      { label: 'Engineering SLA: < 24h', href: '/start-a-project' },
    ],
  },
];

export const Footer: React.FC<FooterProps> = ({
  brandName = 'SOLVIXBIT',
  columns,
  copyrightYear = 2026,
  className,
}) => {
  const activeColumns = columns && columns.length > 0 ? columns : defaultFooterColumns;

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <footer className={cn('sb-footer sx-foot', className)} data-nav-tone="dark">
      <div className="sx-wrap">
        {/* Lead row: brand + direct line */}
        <div className="sx-foot__lead">
          <div className="sx-foot__brand">
            <Link href="/" aria-label="SOLVIXBIT home" className="sx-foot__logo">
              <Logo height={52} theme="dark" />
            </Link>
            <p className="sx-foot__about">
              Creative technology &amp; engineering partner. We build bespoke digital products, AI workflows, and high-performance web systems that solve real business problems.
            </p>
            <p className="sx-foot__status sx-mono">
              <span className="sx-dot" aria-hidden="true" /> Available for Project Bookings
            </p>
          </div>

          <div className="sx-foot__direct">
            <p className="sx-foot__ask">Have a project in mind?</p>
            <a href="mailto:hello@solvixbit.com" className="sx-foot__mail">
              <span className="sx-foot__mailtext">hello@solvixbit.com</span>
              <span className="sx-foot__mailgo" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 16 16" focusable="false">
                  <path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </a>
            <div className="sx-foot__actions">
              <Link href="/start-a-project" className="sx-btn sx-btn--primary">
                <span className="sx-btn__dot" aria-hidden="true" />
                Start a Project
              </Link>
              <a
                href="https://www.linkedin.com/company/solvixbit/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect on LinkedIn: SOLVIXBIT company page (opens in a new tab)"
                className="sx-foot__social"
              >
                <LinkedInIcon size={16} />
                <span>Connect on LinkedIn</span>
              </a>
            </div>
          </div>
        </div>

        {/* Link columns */}
        <nav className="sx-foot__cols" aria-label="Footer">
          {activeColumns.map((col) => (
            <div key={col.title} className="sx-foot__col">
              <p className="sx-foot__title sx-mono">{col.title}</p>
              <ul>
                {col.links.map((link) => {
                  const isExternal = link.href.startsWith('http') || link.href.startsWith('mailto:');
                  const label = link.label.replace(/\s*→$/, '');
                  const more = label !== link.label;
                  return (
                    <li key={`${link.label}-${link.href}`}>
                      {isExternal ? (
                        <a
                          href={link.href}
                          className="sx-foot__link"
                          {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        >
                          {label}
                        </a>
                      ) : (
                        <Link href={link.href} className={cn('sx-foot__link', more && 'sx-foot__link--more')}>
                          {label}
                          {more && <span aria-hidden="true"> →</span>}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom bar */}
        <div className="sx-foot__bar">
          <p>
            &copy; {copyrightYear} {brandName}. All rights reserved. Technology that solves.
          </p>
          <ul className="sx-foot__mini">
            <li><Link href="/services">Services</Link></li>
            <li><Link href="/solutions">Solutions</Link></li>
            <li><Link href="/work">Work</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
          <button type="button" className="sx-foot__top" onClick={toTop}>
            Back to top
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="sx-foot__mark" aria-hidden="true">
        <span>SOLVIXBIT</span>
      </div>
    </footer>
  );
};
