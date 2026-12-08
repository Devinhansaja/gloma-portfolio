# Gloma International — website

Next.js 15 (App Router) · React 19 · TypeScript · GSAP 3.15 (ScrollTrigger, SplitText, CustomEase) · Lenis · custom CSS.

```bash
npm install
npm run dev      # http://localhost:3217
npm run build && npm start
```

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_SITE_URL` — canonical URL for metadata, sitemap and Open Graph.
- `CONTACT_WEBHOOK_URL` — where enquiries are POSTed as JSON (Zapier, Make, n8n, Slack, CRM…).
  Without it, the form tells visitors their message was **not** sent. It never fakes a submission.

## Before going live — content to supply

Nothing in this build invents facts about Gloma. These are left empty or neutral on purpose:

| Where | What to add |
|---|---|
| `lib/site.ts` → `contact` | Verified email, phone, WhatsApp number, office address, map link. Empty fields are hidden. |
| `lib/site.ts` → `social` | Real social profile URLs. |
| `lib/site.ts` → `accent` | Set to the logo gold `#B98A42` (sampled from the showreel). Replace with the exact value from the brand guide if it differs. |
| `lib/site.ts` → `showreel` | A licensed or owned MP4 showreel. When `src` is set, the hero plays it muted and shows a "Play showreel" button that opens a full-screen player. |
| `lib/content.ts` → `projects` | Case-study copy describes scope only. Get each client's approval, add `year`, `liveUrl`, real `media` (images/videos in `/public`), verified `results` and `testimonial`. Set `published: false` to hide a project. |
| `lib/content.ts` → `products[].status` | Confirmed status (`"Live"`, `"Beta"`, `"In development"`, `"Coming soon"`). `null` shows no badge. Add `url` for live products. |
| `lib/content.ts` → `articles` | Three opinion and guidance pieces are included as a starting point. Review them, or replace them with your own. |
| `app/privacy/page.tsx` | Template text. Have it reviewed by legal counsel. |
| Logos and testimonials | Add only with permission. The marquee currently shows project names as text. |

Until real photography and video arrive, every project, service and product uses `ProjectArt`. This is original, abstract generative artwork in each brand's palette. It is deliberately not made to look like screenshots. To swap in a real asset, use a `Media` entry (`image` or `video`).

## Motion system (`components/anim`)

| Component | Role |
|---|---|
| `Reveal` | SplitTextReveal: masked line, word or character reveals (`mode`), triggered on load or on scroll |
| `ScrubText` | Progressive word colour and line drift, scrubbed to scroll |
| `MediaReveal` | ImageMaskReveal and ParallaxMedia: directional clip-path open, inner scale and parallax |
| `Magnetic` | MagneticButton |
| `Stagger` | StaggeredContentReveal for groups |
| `ThemeSection` | BackgroundColourTransition: the body eases to a dark or accent theme |
| `HorizontalGallery` | Pinned horizontal scroll on desktop; native snap row on touch |
| `LogoMarquee` | Infinite marquee that pauses on hover or focus |
| `../PageTransition` | Two-layer panel wipe with the destination label (`TLink`). Back and forward navigation work natively. |
| `../Loader`, `../Header`, `../Cursor`, `../ScrollProgress` | Intro, AnimatedNavigation and full menu, SmoothCursorInteraction, ScrollProgress |
| `../ui/Arrow` | AnimatedArrow |
| `../home/ServicesAccordion` | SmoothAccordion with a pointer-following preview |
| `../home/ReelModal` | VideoReveal: expanding full-screen player |

Lenis is driven by GSAP's ticker, so there is a single requestAnimationFrame loop, and it updates ScrollTrigger on every scroll. Every effect cleans up through `gsap.context` or `matchMedia`. `prefers-reduced-motion` disables smooth scroll, reveals, pinning and the marquee.

The observed reference behaviour and how each part maps to Gloma's components are written up in `docs/animation-inventory.md`.
