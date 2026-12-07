# Homepage redesign: "Signal Through Silk"

Blueprint: https://claude.ai/artifact/BWJs72BhB1YDoXX4sjm8TF
Phase 0 audit: https://claude.ai/artifact/NUjDJ9uNP3wNQjknAtt6hN

## What changed

| Area | Files |
| --- | --- |
| New homepage (8 sections, server-rendered) | `src/app/page.tsx`, `src/components/experience/*` |
| Silk hero (one raw WebGL2 pass, no Three.js on the homepage) | `experience/silk/SilkSurface.tsx`, `silkShader.ts`, `SilkLoader.tsx` |
| Glass shatter (2D canvas, image element only) | `experience/transition/glassShatter.ts`, `ProjectShowcase.tsx` |
| Scroll storytelling (single GSAP scope) | `experience/HomeMotion.tsx` |
| Motion tiers + frame watchdog | `src/lib/motion/tier.ts` |
| Liquid glass navigation (site-wide) | `src/components/navigation/index.tsx`, `src/styles/navigation-glass.css` |
| Self-hosted brand fonts (replaces Google Fonts link) | `src/styles/fonts.css`, `public/fonts/*`, `src/app/layout.tsx` |
| SEO fixes: OG image, schema logo, removed fictional phone and dead SearchAction | `public/og-image.jpg`, `src/components/seo/StructuredData.tsx` |
| Low-tier / reduced-motion silk still | `public/images/silk-still.avif`, `.webp` |
| Accessible-name fixes | `ChatWidget.tsx`, `navigation/index.tsx` |

The previous homepage components in `src/components/home/` are no longer rendered but have not been deleted.
Remove them in a separate commit once the new homepage is approved.

## Decisions applied
- Process keeps the existing 5 stages.
- Work is presented as labelled "Concept studies" with no benchmark numbers; footer link renamed "Concept Work".
- Solution outcome percentages are not shown on the homepage.
- Final CTA links to the existing `/start-a-project` form (no duplicate form).
- Legal pages: none exist; not created.

## Measured (local production build, Lighthouse 12.8, software GPU)
| | Old homepage | New homepage |
| --- | --- | --- |
| First-load JS | 378 kB | 166 kB |
| Mobile performance | 46–47 | 83–85 |
| Mobile TBT | ~142 s | 0.35–0.39 s |
| Mobile LCP | 4.0 s | 3.0–3.2 s |
| Desktop performance | 59 | 100 |
| Desktop TBT | 15.2 s | 30–40 ms |
| CLS | 0 | 0 |

Re-measure with PageSpeed Insights on the preview URL before release.
