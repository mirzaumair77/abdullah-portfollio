# Kairo Voss — Cinematic Video Editor Portfolio

A production-ready, Awwwards-style portfolio built with vanilla HTML5, CSS3,
and JavaScript only (no frameworks, no external animation libraries).

## Structure

```
/project
  index.html
  /assets
    /css/style.css
    /js/script.js
    /images   ← add your photos here
    /videos   ← add your hero background video here
    /icons    ← add favicon.png here
    /fonts
```

## Before you launch

This is a code-complete template. The following assets are referenced but not
included — swap in your own files with the same names, or update the paths:

- `assets/videos/hero-reel.mp4` — hero background reel (muted, looping)
- `assets/images/hero-poster.jpg` — fallback poster frame for the hero video
- `assets/images/kairo-portrait.jpg` — About section photo
- `assets/images/project-01.jpg` … `project-06.jpg` — portfolio thumbnails
- `assets/images/client-01.jpg` … `client-03.jpg` — testimonial avatars
- `assets/icons/favicon.png`

## Features implemented

- Mobile-first, semantic HTML5 with BEM naming throughout
- CSS custom properties for the full design token system
- Intersection-Observer-driven scroll reveals (fade, scale, blur, rotate,
  zoom, stagger, card cascade, image reveal, text reveal, line-drawing
  timeline connectors)
- Animated number counters, animated skill progress bars
- Sticky header that blurs + shrinks on scroll, with a scroll-styled
  progress bar (playhead) and active-link tracking
- Mobile menu with staggered link reveal
- Hero: video background, dark overlay, typing effect, floating shapes,
  mouse parallax, scroll indicator
- Filterable project grid, testimonial slider with autoplay, accordion FAQ,
  validated contact form, back-to-top button
- `prefers-reduced-motion` respected everywhere; all motion uses
  `transform`/`opacity` for hardware acceleration
- Responsive breakpoints at 480 / 768 / 992 / 1200 / 1440 / 1920px

## Customizing content

All copy, stats, skills and services live directly in `index.html` — search
for the relevant `<!-- SECTION -->` comment to edit.
