"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, useAnimationFrame, useInView, useReducedMotion } from "motion/react";

/* A hero with a lamp in it. The frame shows a charred, black branch, and
   wherever the light falls the same branch comes back covered in moss and
   small wildflowers.

   Two photos of the same branch lie on top of each other, framed pixel for
   pixel the same. A radial mask on the upper one is the beam. Only the mask
   moves, never the images: a mask is one property, and the browser can hand
   it to the compositor.

   The beam does not wait for a pointer. Until somebody moves, it wanders
   along the branch on a slow path of its own, so the section shows what it
   is on a phone and on a preview card too. The path is written in image
   coordinates and mapped through object-cover every frame, so it stays on
   the wood at any width; on a narrow screen it only travels the part of the
   branch that is in view. After the first touch it follows and stays
   followed: a beam that snaps back to its own circuit while you are
   steering it feels broken.

   Position comes in as CSS variables, written straight to the node. Two
   numbers per frame through React state would be sixty renders a second.

   The headline sinks a little into the dark towards the edges of the frame,
   the way the lamp light would fall off. The one button is a round, pale
   stone with a slightly uneven rim, and hovering it lets flowers loose: the
   same thing the beam does to the branch, done to the button. They are the
   real flower heads from the flowering photo, cut out into one small sprite,
   so they have the same light, colour and texture as the branch behind.

   Everything arrives from the direction it belongs to: the headline rises
   word by word out of its own crop, the paragraph comes from the left, the
   button from below. Under reduced motion all of it is there at once, the
   beam parks on the flowers and the button only changes its tone, without
   any flowers.

   Adapted for Gloma International: the copy and the button are Gloma's,
   the stone is warmed to the Gloma gold. */

const GROUND = "#07080a";

const CHARRED = "/media/hero/branch-charred.webp";
const CHARRED_SET = undefined;
const BLOOM = "/media/hero/branch-bloom.webp";
const BLOOM_SET = undefined;
/* Both photos share this aspect ratio, needed to map image points onto the stage. */
const IMAGE_RATIO = 2720 / 1536;

/* The upper side of the flowering wood, where the flowers sit, measured on
   the photo (0 to 1 on both axes), from the lower left up to the right. */
const BRANCH: [number, number][] = [
  [0.16, 0.78],
  [0.3, 0.67],
  [0.42, 0.56],
  [0.52, 0.44],
  [0.62, 0.34],
  [0.74, 0.31],
  [0.86, 0.26],
];
/* Where the beam rests before anyone moves and under reduced motion: on the
   densest flowers, just right of the headline. */
const REST: [number, number] = [0.58, 0.37];

const LINES = [
  ["Brands", "left", "in", "the", "dark."],
  ["We", "bring", "them", "to", "life."],
];

/* The beam: full strength in the middle, then several soft steps out to
   nothing. A hard circle looks like a hole cut out, not like light. */
const BEAM =
  "radial-gradient(circle var(--r, 0px) at var(--sx,50%) var(--sy,44%), #000 0%, #000 32%, rgba(0,0,0,0.72) 52%, rgba(0,0,0,0.36) 70%, rgba(0,0,0,0.1) 86%, transparent 100%)";

/* The headline is brightest where it faces the beam (its lower right) and
   sinks into the dark towards the outer frame. Never below half strength, so
   every word still reads. */
const HEADLINE_FADE =
  "radial-gradient(125% 150% at 80% 85%, #000 36%, rgba(0,0,0,0.78) 62%, rgba(0,0,0,0.5) 100%)";

/* What flies out of the button: the social platforms Gloma runs pages and
   campaigns on, plus a heart. Small glyphs drawn in a 24-unit box, white on
   each platform's own colour. */
const SOCIAL: { name: string; bg: string; svg: string }[] = [
  { name: "facebook", bg: "#1877F2", svg: '<path fill="#fff" d="M14 8h2.5V4.8H14c-2.6 0-4 1.7-4 4.1V11H7.8v3.2H10V21h3.3v-6.8h2.6l.4-3.2h-3V9.2c0-.8.3-1.2 1.1-1.2z"/>' },
  { name: "instagram", bg: "linear-gradient(45deg,#f9a825 0%,#e1306c 50%,#5b51d8 100%)", svg: '<rect x="4.5" y="4.5" width="15" height="15" rx="4.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16.6" cy="7.4" r="1.2" fill="#fff"/>' },
  { name: "youtube", bg: "#FF0000", svg: '<path fill="#fff" d="M9.8 8.2v7.6l6.5-3.8z"/>' },
  { name: "tiktok", bg: "#111111", svg: '<path fill="#fff" d="M12.4 3.9h2.7c.2 1.8 1.4 3 3.2 3.2v2.8c-1.2 0-2.3-.4-3.2-1v6a4.7 4.7 0 1 1-4.7-4.7v2.9a1.8 1.8 0 1 0 2 1.8z"/>' },
  { name: "linkedin", bg: "#0A66C2", svg: '<path fill="#fff" d="M6.2 9.5h2.9V18H6.2zM7.6 5a1.6 1.6 0 1 1 0 3.3 1.6 1.6 0 0 1 0-3.3zM11 9.5h2.8v1.2c.5-.8 1.5-1.4 2.9-1.4 2.6 0 3.2 1.7 3.2 4V18H17v-4.2c0-1 0-2.2-1.4-2.2s-1.6 1-1.6 2.1V18H11z"/>' },
  { name: "heart", bg: "#B98A42", svg: '<path fill="#fff" d="M12 19.5s-7-4.2-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.2-7 9.4-7 9.4z"/>' },
];

// Few and good: a dozen in the first burst, then a sparse trickle.
const MAX_FLOWERS = 24;
const BURST = 12;
const TRICKLE = 2;
const TRICKLE_EVERY = 460;
// Pixels per second squared. Light enough that they hang in the air a moment.
const GRAVITY = 200;
// A petal falls at a walking pace, not like a stone.
const FALL_MAX = 74;

type Flower = {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  born: number;
  life: number;
  sway: number;
  flutter: number;
  phase: number;
  depth: number;
};

const STYLES = `
@media (max-height: 600px) and (min-width: 560px) {
  .spotlight-hero .spotlight-layout { padding: 18px 32px; }
  .spotlight-hero .spotlight-heading { padding: 22px 0 16px; }
  .spotlight-hero .spotlight-heading h1 { font-size: clamp(30px,5vw,54px); }
  .spotlight-hero .spotlight-layout p { font-size: 13px; max-width: 45ch; line-height: 1.45; }
  .spotlight-hero .spotlight-action { margin-top: 16px; }
  .spotlight-hero .brd-cta { width: 100px; height: 100px; font-size: 12px; }
}

/* The button: a gold square with softened corners. Hover lifts it a little,
   warms the gold and nudges the arrow up and to the right. */
.brd-cta {
  border-radius: 16px;
  background: linear-gradient(150deg, #d6ab68 0%, #b98a42 55%, #9c6f30 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 14px 34px -14px rgba(185, 138, 66, 0.65);
  transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 450ms ease, filter 450ms ease;
}
.brd-cta:hover, .brd-cta:focus-visible {
  transform: translateY(-3px);
  filter: brightness(1.08);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 20px 44px -14px rgba(185, 138, 66, 0.8);
}
.brd-cta:focus-visible { outline: 2px solid rgba(185, 138, 66, 0.85); outline-offset: 5px; }
.brd-cta .brd-arrow {
  align-self: flex-end; display: grid; place-items: center;
  width: 34px; height: 34px; border-radius: 10px;
  background: #15160f; color: #e6c587;
  transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1);
}
.brd-cta:hover .brd-arrow, .brd-cta:focus-visible .brd-arrow { transform: translate(3px, -3px); }
/* One social icon in flight: a round chip in the platform's colour. */
.gl-chip {
  position: absolute; left: 0; top: 0; display: grid; place-items: center;
  border-radius: 50%;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16), 0 8px 18px rgba(0, 0, 0, 0.4);
}
.gl-chip svg { width: 60%; height: 60%; display: block; }
@media (prefers-reduced-motion: reduce) {
  .brd-cta, .brd-cta .brd-arrow { transition: none; }
  .brd-cta:hover, .brd-cta:focus-visible { transform: none; }
}
`;

// Soft curve, no overshoot.
const EASE = [0.22, 1, 0.36, 1] as const;

/* Height of the branch at a point along it, straight lines between the measured points. */
function branchY(x: number) {
  if (x <= BRANCH[0][0]) return BRANCH[0][1];
  for (let i = 1; i < BRANCH.length; i++) {
    const [x1, y1] = BRANCH[i];
    if (x <= x1) {
      const [x0, y0] = BRANCH[i - 1];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return BRANCH[BRANCH.length - 1][1];
}

export interface SpotlightRevealHeroProps {
  charredImage?: string;
  bloomImage?: string;
  charredSrcSet?: string;
  bloomSrcSet?: string;
  imageAspectRatio?: number;
  spotlightSize?: number;
  speed?: number;
  ctaHref?: string;
}
export function SpotlightRevealHero({ charredImage = CHARRED, bloomImage = BLOOM, charredSrcSet, bloomSrcSet, imageAspectRatio = IMAGE_RATIO, spotlightSize = 1, speed = 1, ctaHref = "/contact" }: SpotlightRevealHeroProps = {}) {
  const reduced = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  /* Target and actual kept apart: the inertia lies in between, and it is what makes the
     cone feel heavy instead of stuck to the cursor. Both in stage fractions. */
  const target = useRef({ x: 0.58, y: 0.37 });
  const current = useRef({ x: 0.58, y: 0.37 });
  const grabbed = useRef(false);
  const start = useRef<number | null>(null);
  /* The run-in waits for the flowering photo: a beam that grows over nothing is over
     before there is anything to see in it. */
  const bloomLoaded = useRef(false);
  const bloomImg = useRef<HTMLImageElement>(null);
  /* Size of the stage. As a ref, not as state: the value is needed in every frame and
     must not re-render anything. */
  const size = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      size.current = { w: entry.contentRect.width, h: entry.contentRect.height };
    });
    observer.observe(el);
    // Already decoded from the cache before React attached onLoad.
    if (bloomImg.current?.complete && bloomImg.current.naturalWidth > 0) {
      bloomLoaded.current = true;
    }
    return () => observer.disconnect();
  }, []);

  /* The frame loop only does work while the component is on screen.

     framer's useAnimationFrame runs in every frame of the document, whether
     anyone can see the result or not. The hook has to be called
     unconditionally, so the guard sits in the body: the loop keeps ticking,
     but it stops touching the DOM. */
  const viewRef = useRef<HTMLElement>(null);
  const inView = useInView(viewRef, { amount: 0.05 });
  useAnimationFrame((t) => {
    if (!inView) return;
    const el = stage.current;
    const { w, h } = size.current;
    if (!el || !w || !h) return;

    /* object-cover with the image centred: the photo is scaled until it covers the stage,
       the overflow is split evenly on both sides. */
    const shownW = Math.max(w, h * imageAspectRatio);
    const shownH = shownW / imageAspectRatio;
    const offX = (w - shownW) / 2;
    const offY = (h - shownH) / 2;
    const toStage = (xi: number, yi: number) => ({
      x: (offX + xi * shownW) / w,
      y: (offY + yi * shownH) / h,
    });

    if (!reduced && start.current === null) {
      if (!bloomLoaded.current) return;
      start.current = t;
    }

    /* The light goes on: the cone grows out of nothing and travels in from the left as it
       does. That is the entrance of the section itself, everything else in the picture only
       follows after. Under reduced motion it is there at once. */
    const run =
      reduced || start.current === null
        ? 1
        : Math.max(0, Math.min(1, (t - start.current - 250) / 1600));
    const e = 1 - Math.pow(1 - run, 3);
    const full = Math.max(190, Math.min(400, w * 0.27)) * Math.max(0.25, spotlightSize);

    if (reduced && !grabbed.current) {
      const rest = toStage(REST[0], REST[1]);
      target.current.x = rest.x;
      target.current.y = rest.y;
    } else if (!grabbed.current) {
      /* Along the branch, only over the part of it that is in view: on a phone the stage
         is a tall slit out of the middle of the photo. */
      const visibleFrom = -offX / shownW;
      const visibleTo = (w - offX) / shownW;
      const margin = (visibleTo - visibleFrom) * 0.12;
      /* Upright, the lower part of the branch lies under the dark surface for the
         text, so the beam keeps to the upper flowers there. */
      const from = Math.max(h > w ? 0.5 : 0.22, visibleFrom + margin);
      const to = Math.min(0.76, visibleTo - margin);
      /* Two sines with unequal periods, so the round does not visibly repeat. */
      const xi = from + (to - from) * (0.5 + 0.5 * Math.sin(t * speed / 5200));
      const yi = branchY(xi) + Math.sin(t * speed / 2300) * 0.05;
      const wander = toStage(xi, yi);
      /* During the run-in it moves from the left edge towards this path, after that it is
         only the path. */
      target.current.x = -0.08 + (wander.x + 0.08) * e;
      target.current.y = 0.6 + (wander.y - 0.6) * e;
    }
    /* During the run-in the curve leads, after it the inertia. Both together would visibly
       trail the cone. */
    const k = (reduced && !grabbed.current) || run < 1 ? 1 : 0.075;
    current.current.x += (target.current.x - current.current.x) * k;
    current.current.y += (target.current.y - current.current.y) * k;
    el.style.setProperty("--sx", `${(current.current.x * 100).toFixed(2)}%`);
    el.style.setProperty("--sy", `${(current.current.y * 100).toFixed(2)}%`);
    el.style.setProperty("--r", `${(full * e).toFixed(1)}px`);
  });

  const lead = (clientX: number, clientY: number) => {
    if (reduced) return;
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    grabbed.current = true;
    target.current.x = (clientX - r.left) / r.width;
    target.current.y = (clientY - r.top) / r.height;
  };

  /* The flowers from the button. A couple of dozen spans at most, moved by
     one frame loop that only runs while any of them are in the air. They live
     outside React: a state update per flower per frame would re-render the
     whole hero. */
  const cta = useRef<HTMLAnchorElement>(null);
  const field = useRef<HTMLSpanElement>(null);
  const flowers = useRef<Flower[]>([]);
  const loop = useRef(0);
  const lastFrame = useRef(0);
  const trickle = useRef<number | undefined>(undefined);
  const lastIcon = useRef(-1);

  const fly = (now: number) => {
    const dt = Math.min(0.05, (now - lastFrame.current) / 1000);
    lastFrame.current = now;
    const alive: Flower[] = [];
    for (const f of flowers.current) {
      const age = (now - f.born) / 1000;
      if (age >= f.life) {
        f.el.remove();
        continue;
      }
      // Not yet out: a burst leaves the stone one after another, not as one shot.
      if (age < 0) {
        alive.push(f);
        continue;
      }
      f.vy += GRAVITY * dt;
      // Air: the sideways push dies faster than the fall, and the fall has a
      // ceiling, so they sink instead of dropping.
      f.vx *= 1 - 1.3 * dt;
      f.vy *= 1 - 1.1 * dt;
      if (f.vy > FALL_MAX) f.vy += (FALL_MAX - f.vy) * Math.min(1, 5 * dt);
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.spin *= 1 - 0.4 * dt;
      f.rot += f.spin * dt;
      // A petal does not fall straight; it rocks from side to side once it slows down.
      const drift = Math.sin(age * f.sway + f.phase) * 9 * Math.min(1, age * 1.2);
      // Turning about its own axis: the flower narrows and widens again, never flips over.
      const turn = 0.9 + 0.1 * Math.cos(age * f.flutter + f.phase);
      const open = 1 - Math.pow(1 - Math.min(1, age / 0.35), 3);
      const k = age / f.life;
      const fade = Math.min(1, age / 0.14) * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4);
      f.el.style.transform = `translate3d(${(f.x + drift).toFixed(1)}px, ${f.y.toFixed(1)}px, 0) rotate(${f.rot.toFixed(1)}deg) scale(${(0.55 + 0.45 * open).toFixed(3)}) scaleX(${turn.toFixed(3)})`;
      f.el.style.opacity = (fade * (0.72 + 0.28 * f.depth)).toFixed(3);
      alive.push(f);
    }
    flowers.current = alive;
    loop.current = alive.length ? requestAnimationFrame(fly) : 0;
  };

  const release = (count: number) => {
    const layer = field.current;
    const button = cta.current;
    if (reduced || !layer || !button) return;
    /* The button's own pixels, not its screen size: in a scaled preview the
       flowers would otherwise start beside it. */
    const w = button.offsetWidth;
    const h = button.offsetHeight;
    const now = performance.now();
    const n = Math.min(count, MAX_FLOWERS - flowers.current.length);
    for (let i = 0; i < n; i++) {
      // Never the same icon twice in a row.
      let pick = Math.floor(Math.random() * SOCIAL.length);
      if (pick === lastIcon.current) pick = (pick + 1) % SOCIAL.length;
      lastIcon.current = pick;
      const icon = SOCIAL[pick];
      /* Depth: near ones are larger, faster and sharp; far ones small, a
         little slower, softer and fainter. That is what gives the cloud room. */
      const depth = Math.random();
      const size = 22 + 16 * Math.pow(depth, 0.85);
      const el = document.createElement("span");
      el.className = "gl-chip";
      el.style.width = el.style.height = `${size.toFixed(1)}px`;
      el.style.marginLeft = el.style.marginTop = `${(-size / 2).toFixed(1)}px`;
      el.style.background = icon.bg;
      el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon.svg}</svg>`;
      el.style.zIndex = String(Math.round(depth * 10));
      if (depth < 0.3) el.style.filter = `blur(${(((0.3 - depth) / 0.3) * 0.9).toFixed(2)}px)`;
      /* They start under the stone, around its upper half, and come out over
         the rim in the direction they started from. Leaning to the right, into
         the open dark, and under the paragraph, which lies above them. */
      const theta = -Math.PI * (0.08 + Math.random() * 0.68);
      const x = w / 2 + Math.cos(theta) * w * 0.26;
      const y = h / 2 + Math.sin(theta) * h * 0.26;
      const angle = theta + (Math.random() - 0.5) * 0.6;
      const speed = (235 + Math.random() * 105) * (0.8 + 0.3 * depth);
      const rot = (Math.random() - 0.5) * 30;
      el.style.opacity = "0";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(0.55)`;
      layer.appendChild(el);
      flowers.current.push({
        el,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot,
        spin: (Math.random() - 0.5) * 50,
        born: now + (count > TRICKLE ? i * 26 : i * 120),
        life: 2.5 + Math.random() * 0.8,
        sway: 2.2 + Math.random() * 2,
        flutter: 3 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
        depth,
      });
    }
    if (!loop.current && flowers.current.length) {
      lastFrame.current = now;
      loop.current = requestAnimationFrame(fly);
    }
  };

  const stopTrickle = () => {
    window.clearInterval(trickle.current);
    trickle.current = undefined;
  };

  const bloom = () => {
    release(BURST);
    stopTrickle();
    trickle.current = window.setInterval(() => release(TRICKLE), TRICKLE_EVERY);
  };

  useEffect(
    () => () => {
      window.clearInterval(trickle.current);
      cancelAnimationFrame(loop.current);
      for (const f of flowers.current) f.el.remove();
      flowers.current = [];
    },
    [],
  );

  /* Same props in both cases, only the values change: the reduced-motion setting is not
     known on the first render, and dropping the props then would strand the hidden state. */
  const entrance = (delay: number, origin: { x?: number; y?: number }) => ({
    initial: reduced ? false : { opacity: 0, ...origin },
    whileInView: { opacity: 1, x: 0, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: reduced ? { duration: 0 } : { duration: 0.85, ease: EASE, delay },
  });

  return (
    <section
      ref={viewRef}
      className="spotlight-hero relative w-full min-w-0 overflow-hidden"
      style={{ background: GROUND }}
    >
      <style>{STYLES}</style>
      <div
        ref={stage}
        data-slot="spotlight-stage"
        onPointerMove={(e) => {
          /* Over the button the beam stays where it was: the button has
             flowers of its own, and the branch should keep its light meanwhile. */
          if ((e.target as Element).closest(".brd-cta")) return;
          lead(e.clientX, e.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) lead(t.clientX, t.clientY);
        }}
        className="relative min-h-[100svh] w-full touch-pan-y select-none"
        /* Before the first frame: parked on the flowers, so the server picture and a
           still under reduced motion already show both states. */
        style={
          {
            "--sx": "58%",
            "--sy": "37%",
            "--r": reduced ? "390px" : "0px",
          } as CSSProperties
        }
      >
        {/* The charred branch at the bottom. */}
        <img
          src={charredImage}
          srcSet={charredSrcSet ?? (charredImage === CHARRED ? CHARRED_SET : undefined)}
          sizes="100vw"
          alt=""
          aria-hidden
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover select-none"
        />

        {/* The same branch in flower above it, visible only inside the beam. */}
        <img
          ref={bloomImg}
          src={bloomImage}
          srcSet={bloomSrcSet ?? (bloomImage === BLOOM ? BLOOM_SET : undefined)}
          sizes="100vw"
          alt=""
          aria-hidden
          draggable={false}
          onLoad={() => {
            bloomLoaded.current = true;
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
          style={{ maskImage: BEAM, WebkitMaskImage: BEAM }}
        />

        {/* The glow of the lamp. It lies over both pictures and turns the cut-out into a
            cone of light rather than a window. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle calc(var(--r, 0px) * 1.15) at var(--sx,50%) var(--sy,44%), rgba(238,240,222,0.09) 0%, rgba(238,240,222,0.035) 45%, rgba(0,0,0,0) 72%)",
          }}
        />

        {/* Darkening at the edges, so the text carries everywhere and the cone pulls
            inwards. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 55% 40%, rgba(7,8,10,0) 0%, rgba(7,8,10,0.5) 64%, rgba(7,8,10,0.88) 100%)",
          }}
        />

        {/* A fixed ground for the text row at the bottom. The beam travels down the thick
            end of the branch, and at some point it stands right behind the paragraph:
            without this surface the text then lies on bright moss. Only darken, never
            lighten, so the flowers keep their colour. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 max-md:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(7,8,10,0.94) 0%, rgba(7,8,10,0.76) 15%, rgba(7,8,10,0.3) 33%, rgba(7,8,10,0) 47%)",
          }}
        />
        {/* Narrow, the paragraph wraps into many short lines and the text block reaches
            further up the picture. So the surface reaches further up too and leaves the
            headline zone clear. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(7,8,10,0.94) 0%, rgba(7,8,10,0.86) 34%, rgba(7,8,10,0.55) 48%, rgba(7,8,10,0.2) 62%, rgba(7,8,10,0) 74%)",
          }}
        />

        <div className="spotlight-layout relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-between px-6 py-12 md:px-14 md:py-20">
          <div className="spotlight-heading pt-10 pb-14 md:pt-16 md:pb-16">
            <motion.p
              {...entrance(0.1, { y: 14 })}
              className="m-0 mb-6 font-[family-name:var(--font-sans)] text-[11px] font-medium tracking-[0.14em] text-[#B98A42] uppercase"
            >
              Gloma International · Sri Lanka
            </motion.p>
            {/* The width hangs on the headline itself, not on the box around it: ch
                counts with the font size of the element, and the box has body text size.
                Set on the box, every line broke after one word. */}
            <h1
              className="m-0 max-w-[19ch] font-[family-name:var(--font-serif)] text-[clamp(2.9rem,7vw,6.2rem)] leading-[0.94] font-normal italic tracking-[-0.015em] text-white"
              style={{ maskImage: HEADLINE_FADE, WebkitMaskImage: HEADLINE_FADE }}
            >
              {LINES.map((line, z) => (
                <span key={z} className="block">
                  {line.map((word, w) => (
                    /* Every word in a window of its own: lifted as a block the line reads
                       like a slab driving in, word by word like set type. */
                    <span
                      key={`${z}-${w}`}
                      className="inline-block overflow-hidden pr-[0.12em] pb-[0.08em] not-last:mr-[0.12em]"
                    >
                      <motion.span
                        className="inline-block"
                        initial={reduced ? false : { y: "105%" }}
                        animate={{ y: "0%" }}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : {
                                duration: 0.95,
                                ease: EASE,
                                delay: 0.22 + (z * 3 + w) * 0.06,
                              }
                        }
                      >
                        {word.endsWith(".") ? (
                          <>
                            {word.slice(0, -1)}
                            <span className="text-[#B98A42]">.</span>
                          </>
                        ) : (
                          word
                        )}
                        {w < line.length - 1 ? " " : ""}
                      </motion.span>
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>

          <div>
            <motion.p
              {...entrance(0.5, { x: -60 })}
              className="relative z-10 m-0 max-w-[44ch] font-[family-name:var(--font-sans)] text-[15px] leading-relaxed text-white/75"
            >
              Gloma International is a digital studio for strategy, brand, websites, software
              and AI systems. We take the work that sits unseen and put it in the light, where
              attention online turns into real business results.
            </motion.p>

            <motion.div {...entrance(0.62, { y: 34 })} className="spotlight-action relative z-0 mt-9">
              {/* The flowers fly in a layer under the button, so they seem to come out of
                  it rather than appear on top of the label. */}
              <span className="relative inline-flex">
                <span
                  ref={field}
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-0 overflow-visible"
                />
                <a
                  ref={cta}
                  data-slot="spotlight-cta"
                  href={ctaHref}
                  onPointerEnter={bloom}
                  onPointerLeave={stopTrickle}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) release(BURST);
                  }}
                  className="brd-cta relative z-10 flex size-[124px] flex-col items-start justify-between p-4 text-left font-[family-name:var(--font-sans)] text-[15px] leading-[1.1] font-semibold tracking-[-0.01em] text-[#15160f] no-underline md:size-[144px] md:p-5 md:text-[17px]"
                >
                  <span className="block">
                    Start a<br />
                    project
                  </span>
                  <span aria-hidden className="brd-arrow">
                    <ArrowUpRight size={18} strokeWidth={2.2} />
                  </span>
                </a>
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpotlightRevealHero;
