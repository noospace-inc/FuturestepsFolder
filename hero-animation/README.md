# Hero Animation Backup

Standalone copy of the Future Step Global Edu Services (FSGES) hero animation files from `futurestep/src/components/`.

## Files
- `animated-hero.tsx` — Hero section layout, 4-second rotating headlines, CTAs, and stats row.
- `hero-scene.tsx` — Inline SVG scene (5-step staircase, flat-vector student character, world globe, graduation cap, confetti, and background circuit/orbit particles).
- `hero.js` — `HERO_CONFIG` (colors, durations, step labels, slides, stats), GSAP staircase timeline, step hover/click handlers, stat count-ups, and desktop background parallax.
- `hero.css` — Hero layout, responsive breakpoints (desktop/tablet/mobile), button/stat styles, and `prefers-reduced-motion` rules.
- `home-watermark.tsx` — Animated FS logo background watermark component.

## Dependencies
- `gsap` (`npm install gsap`)
- `public/assets/Logo.png` (used by `home-watermark.tsx`)
