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
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - lastY) > 6) {
          setHidden(y > lastY && y > 160);
          lastY = y;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
        isHome && 'sb-liquid--dark',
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
            <Logo height={48} className="sb-navbar__logo" theme={isHome ? 'dark' : 'light'} />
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
  tagline = 'Technology That Solves.',
  columns,
  copyrightYear = 2026,
  className,
}) => {
  const activeColumns = columns && columns.length > 0 ? columns : defaultFooterColumns;

  return (
    <footer className={cn('sb-footer', className)}>
      <Container>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 'clamp(2rem, 5vw, 4rem)',
            alignItems: 'start',
          }}
        >
          {/* Brand Intro Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '340px' }}>
            <Link href="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
              <Logo height={55} theme="dark" />
            </Link>
            <p style={{ color: '#9CA3AF', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>
              Creative technology & engineering partner. We build bespoke digital products, AI workflows, and high-performance web systems that solve real business problems.
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                backgroundColor: '#111827',
                border: '1px solid #1F2937',
                borderRadius: '999px',
                width: 'fit-content',
                marginTop: '4px',
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#02C415', display: 'inline-block' }} />
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-family-mono)', color: '#E5E7EB', fontWeight: 500 }}>
                Available for Project Bookings
              </span>
            </div>

            {/* LinkedIn Company Page Link */}
            <div style={{ marginTop: '2px' }}>
              <a
                href="https://www.linkedin.com/company/solvixbit/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect on LinkedIn: SOLVIXBIT company page (opens in a new tab)"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '9px 16px',
                  backgroundColor: '#111827',
                  border: '1px solid #1F2937',
                  borderRadius: '10px',
                  color: '#E5E7EB',
                  textDecoration: 'none',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  transition: 'all 200ms ease',
                  width: 'fit-content',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#598BFF';
                  e.currentTarget.style.backgroundColor = '#161F33';
                  e.currentTarget.style.color = '#FFFFFF';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1F2937';
                  e.currentTarget.style.backgroundColor = '#111827';
                  e.currentTarget.style.color = '#E5E7EB';
                  e.currentTarget.style.transform = 'none';
                }}
              >
                <span style={{ color: '#598BFF', display: 'flex', alignItems: 'center' }}>
                  <LinkedInIcon size={16} />
                </span>
                <span>Connect on LinkedIn</span>
                <span style={{ color: '#9CA3AF', fontSize: '0.75rem' }}>↗</span>
              </a>
            </div>
          </div>

          {/* Structured Link Columns */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 'clamp(1.5rem, 3vw, 2.5rem)',
              gridColumn: 'span 2',
            }}
          >
            {activeColumns.map((col) => (
              <div key={col.title}>
                <div className="sb-footer__title">{col.title}</div>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {col.links.map((link) => {
                    const isExternal = link.href.startsWith('http') || link.href.startsWith('mailto:');
                    return (
                      <li key={`${link.label}-${link.href}`}>
                        {isExternal ? (
                          <a href={link.href} className="sb-footer__link">
                            {link.label}
                          </a>
                        ) : (
                          <Link href={link.href} className="sb-footer__link">
                            {link.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid #1F2937',
            marginTop: 'clamp(2.5rem, 5vw, 4rem)',
            paddingTop: 'var(--space-6)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            fontSize: 'var(--font-size-xs)',
            color: '#6B7280',
          }}
        >
          <div>
            &copy; {copyrightYear} {brandName}. All rights reserved. Technology that solves.
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/services" style={{ color: '#9CA3AF', textDecoration: 'none' }}>
              Services
            </Link>
            <span style={{ color: '#374151' }}>·</span>
            <Link href="/solutions" style={{ color: '#9CA3AF', textDecoration: 'none' }}>
              Solutions
            </Link>
            <span style={{ color: '#374151' }}>·</span>
            <Link href="/work" style={{ color: '#9CA3AF', textDecoration: 'none' }}>
              Work
            </Link>
            <span style={{ color: '#374151' }}>·</span>
            <Link href="/about" style={{ color: '#9CA3AF', textDecoration: 'none' }}>
              About
            </Link>
            <span style={{ color: '#374151' }}>·</span>
            <a
              href="https://www.linkedin.com/company/solvixbit/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#9CA3AF', textDecoration: 'none', transition: 'color 150ms ease' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#598BFF')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#9CA3AF')}
            >
              LinkedIn
            </a>
            <span style={{ color: '#374151' }}>·</span>
            <Link
              href="/contact"
              style={{
                color: '#598BFF',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Get in Touch</span>
              <ArrowRight size={12} className="sb-btn__arrow" />
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
};
