# Reference animation inventory — afternow.co

Inspected on 2026-12-07 in the Claude desktop built-in browser (Chromium) at 1440×900.
Brave was not available to the agent; behaviour below is what was actually observed there.
Timings are estimates from frame sampling (≈1 s screenshot intervals) and DOM inspection,
not from reading the reference source code. Nothing from the reference was copied — Gloma's
implementation is original code following the observed *behaviour*.

## Stack observed
- Lenis smooth scroll (`html.lenis` class present). ScrollTrigger-style `pin-spacer` wrappers.
- One grotesk family (Messina Sans 400/600/700) + a mono companion (Messina Sans Mono) for labels/tags.
- White canvas, near-black text, black pill buttons with mono uppercase labels and a "→".

| # | Element | Trigger | Duration / easing (est.) | Transformation | Responsive notes |
|---|---------|---------|--------------------------|----------------|------------------|
| 1 | Loader | Page load | ~0.8–1.2 s, expo-out | Full white screen, wordmark at left-centre + black dot at right; overlay leaves, content shows | Same on all sizes |
| 2 | Nav entrance | After loader | ~0.6 s, stagger | Logo left, links + black "Contact" pill + grid toggle right | Links collapse into toggle on small screens |
| 3 | Nav on scroll | Scroll > 0 | ~0.3 s | Links group gains a frosted translucent pill background so it reads over media | — |
| 4 | Full menu | Toggle click | ~0.6 s | Full-screen white panel; big stacked links right column (sub-services greyed and indented), case-study cards bottom-left, social chips bottom | Single column on mobile |
| 5 | Hero media card | Timed | ~1.2 s per item, hard cut | Small centred card (~33% width) cycles project visuals (UI shots, logos, illustrations) | Card larger on mobile |
| 6 | Hero scroll | Scroll, pinned ~1–1.5 viewports, scrubbed | Linear scrub | Card scales from small to ~95% width / full height; rounded corners kept; headline (bottom-left, ~54 px) fades to light grey | Pin shortened on mobile |
| 7 | Intro statement | Enters viewport | ~0.8 s | Large paragraph (≈32 px) left + black pill CTA right | Stacks on mobile |
| 8 | Work grid | Scroll into view | ~0.8 s, staggered | Asymmetric rows: 1 large (≈50%) + 2 tall cards; then 3 equal; coloured or photographic cards with centred client wordmark; title, one-line description, mono uppercase tag chips under each | 1 column on mobile |
| 9 | Card hover | Pointer | ~0.6 s ease-out | Media zooms slightly inside its rounded mask | Disabled on touch |
| 10 | Clients section | Scroll | — | Mono section label left, large statement, pill CTA; testimonial card with case study image, metrics ("3 projects", "1+ years"), prev/next arrows | — |
| 11 | Logo marquee | Continuous | Linear loop | Monochrome client logos | — |
| 12 | Services | Scroll into view | Stagger | Five equal grey panels (Strategy/Brand/Website/Product/Development) with title top, description bottom | Horizontal scroll / stack on mobile |
| 13 | Journal | Scroll | Stagger | Four colourful article cards with mono tags | 1–2 columns on mobile |
| 14 | Footer | Scroll | ~1 s | White page slides away to black footer: "Let's explore what's next" headline, newsletter, legal links, oversized wordmark bottom-right | Stacked |
| 15 | Page transition | Link click | ~0.6 s | Content swaps with fade; header stays persistent | — |
| 16 | Case study | Load + scroll | Sticky | Left sticky column: date, title, summary, tag chips, meta table (Industry/Growth stage), "See live website"; later becomes a section index (Challenge / Strategy / Brand / Website / Product / Outcome). Right column: stacked large rounded media panels, some animated | Sidebar becomes header on mobile |

## Behaviours that could NOT be verified
- Exact easing curves and durations (sampled, not instrumented).
- Hover-triggered video previews (none observed on hovered cards in the inspected session).
- Tablet/mobile layouts were not sampled frame-by-frame; Gloma's mobile compositions are designed independently.

## How Gloma maps these (original implementation)
- Loader → `components/Loader.tsx`: wordmark rises through a clip mask, accent dot pulses, panel wipes up (expo.inOut). No artificial delay beyond the ~1.1 s reveal; skipped for reduced motion and on subsequent navigations.
- Hero (#5, #6) → `components/home/Hero.tsx`: card cycles Gloma project art; ScrollTrigger pin + scrub scales the card to full-bleed and greys the headline.
- Nav (#2–#4) → `components/Header.tsx` + `MenuOverlay`: frosted pill after scroll, dark/light adaptation via `data-theme` sections, full-screen menu with line-masked links.
- Work (#8, #9) → `ProjectCard` with mask reveal, inner parallax and hover zoom + arrow.
- Services (#12) → interactive accordion with cursor-following preview (Gloma-specific evolution of the panels).
- Footer (#14) → dark CTA footer with oversized "GLOMA" wordmark that rises letter by letter.
- Page transitions (#15) → full-screen panel wipe with route label (`PageTransition`), back/forward supported.
- Case study (#16) → sticky sidebar + scrolling media narrative (`app/work/[slug]`).
