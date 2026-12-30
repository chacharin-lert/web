# Personal Website — Design Spec

Date: 2026-08-23
Owner: Dr. Chacharin Lertyosbordin

## Purpose
A modern, continuous-scroll personal website presenting Dr. Chacharin Lertyosbordin's
academic profile, sourced entirely from the provided `.docx` files. Facebook-brand
blue/white palette, inspired by the composition style of `example-style.png`
(bold oversized headlines, colorful stacked blocks, rounded image cards) but
restyled to blue/white.

## Source content
- `About.docx` → bio, certificate programs, degree programs
- `Contribution.docx` → research statement, Google Scholar link, thesis/dissertation
- `Hall of fame.docx` → conference/award list 2022–2026, each with a Facebook post permalink
- `บทเรียนออนไลน์.docx` → Innovedex Lesson series + handbook titles (Thai/English)
- `อัตราค่าตอบแทน.docx` → consulting/speaking rate card (Thai)

## Tech approach
Static site: plain HTML/CSS/vanilla JS. No framework, no build step.
Chosen over React/Vite or a static-site generator because this is a single
content page that rarely changes structurally, needs to host anywhere for
free, and must embed the Facebook SDK `<script>` tag exactly as specified —
simplest path with zero build tooling.

File structure:
```
index.html
css/style.css
js/main.js
assets/images/         (empty placeholder folder for future photos)
assets/logos/          (empty placeholder folder for future institution logos)
```

## Structure (continuous scroll, single page, in order)
1. Hero — name, title, tagline, portrait image-slot, scroll cue
2. About — bio text + photo image-slots
3. Education & Certificates — timeline (Doctoral/Master/Bachelor at KMUTT;
   certs from MIT, Univ. of Missouri, Shibaura Institute of Technology) with
   institution-logo image-slot chips
4. Contribution / Research — Google Scholar link button, thesis & dissertation cards
5. Hall of Fame — grouped by year (2026 → 2022), each entry a card with a
   live embedded Facebook post (`fb-post` XFBML)
6. Online Lessons — resource card grid (Innovedex Lesson series + handbooks),
   bilingual titles where source has both
7. Rates (อัตราค่าตอบแทน) — pricing cards, kept in Thai
8. Footer — contact/social image-slots, back-to-top

## Language handling
Each section keeps its original source language (English for About/Contribution/
Hall of Fame, Thai for Lessons/Rates). No translation is introduced. Section
headers may carry small bilingual labels for orientation only.

## Visual design
- Palette: Facebook blue `#1877F2` primary, navy `#0B1E3D` text, white `#FFFFFF`
  base, light-blue tint `#EAF2FE` for alternating section backgrounds, `#E7F0FF`
  card fills.
- Typography: bold display headlines (weight 800–900, fluid clamp() sizing),
  clean sans-serif (Inter/Poppins via Google Fonts with system-font fallback).
- Components: rounded-corner image blocks with soft shadow, pill buttons/badges,
  alternating text/image blocks on desktop, card grids for Hall of Fame/Lessons/Rates.
- Motion: scroll-reveal fade/slide-in (IntersectionObserver), sticky header that
  gains a shadow on scroll, side progress-dot rail on desktop collapsing to a
  slim top progress bar on mobile.

## Image placeholders
Reusable `.img-slot` component: dashed border, photo icon, "Add image" label.
Sized per context — hero portrait (1:1), about photos (4:3), institution logo
chips (~80px, 1:1), lesson icons (1:1). Swapping in a real photo later means
replacing the element with an `<img>` (documented in an HTML comment at each slot).

## Facebook widget integration
- SDK script + `fb-root` div included exactly as specified by the user (v19.0, async, xfbml=1).
- Each Hall of Fame entry renders a real `fb-post` XFBML div with `data-href`
  set to its Facebook permalink.
- Parsing is deferred per section: an IntersectionObserver triggers
  `FB.XFBML.parse(container)` only when the Hall of Fame section nears the
  viewport, so the 13 embeds don't block initial page load.
- Fallback: if the SDK fails to load (ad blockers, offline), each card still
  shows its title/venue/date text plus a plain "View post on Facebook →" link.

## Responsive strategy
Mobile-first CSS, fluid type via `clamp()`, single-column stacking below 768px,
hamburger nav + slim top progress bar on mobile, two-column bold-block layout
restored at desktop widths (≥1024px). Verified breakpoints: 375px (iPhone SE/mini),
390–430px (iPhone Pro / Samsung Galaxy), 768px (tablet), 1024px+ (desktop/PC).
FB embeds use `data-width="auto"` for responsive sizing.

## Out of scope
- No backend, no CMS, no contact form submission handling (mailto/tel links only).
- No real photos/logos — placeholders only, per user's request to add them later.
- No translation of Thai-only sections into English.
