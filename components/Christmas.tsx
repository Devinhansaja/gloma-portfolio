"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/*
 * The Christmas season: snow, Santa's sleigh and a switch to turn them off.
 * It turns itself on from 1 December and off when 31 December ends, by the clock in Colombo,
 * so it comes back by itself every year and nothing needs to be removed by hand.
 * The date is checked in the browser, so a page built earlier still follows today's date.
 */

const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", month: "numeric", day: "numeric" });
function inSeason(d = new Date()) {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, Number(x.value)]));
  return p.month === 12; // 1–31 December
}

function useSeason() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => setOn(inSeason());
    check();
    const t = setInterval(check, 60_000); // a page left open past midnight on the 31st switches off
    return () => clearInterval(t);
  }, []);
  return on;
}

/* ---------- on and off, remembered for next time ---------- */
const KEY = "gloma-christmas";
const listeners = new Set<() => void>();
const read = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
function setEffects(next: boolean) {
  try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* storage unavailable */ }
  listeners.forEach((n) => n());
}
const useEffectsOn = () => useSyncExternalStore((n) => { listeners.add(n); return () => { listeners.delete(n); }; }, read, () => false);

function useReducedMotion() {
  return useSyncExternalStore(
    (n) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", n); return () => m.removeEventListener("change", n); },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

/* ---------- snow ---------- */
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    type Flake = { x: number; y: number; r: number; v: number; s: number; gold: boolean };
    let w = 0, h = 0, flakes: Flake[] = [], raf = 0, last = performance.now();
    const make = (y: number): Flake => ({ x: Math.random() * w, y, r: 0.8 + Math.random() * 2.2, v: 16 + Math.random() * 32, s: Math.random() * Math.PI * 2, gold: Math.random() < 0.28 });
    const resize = () => {
      if (innerWidth === w && Math.abs(innerHeight - h) < 120 && flakes.length) return; // a phone's toolbar moved
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.min(80, Math.round(w / 15)) }, () => make(Math.random() * h));
    };
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.mode !== "light";
      for (const f of flakes) {
        f.y += f.v * dt; f.s += dt;
        if (f.y > h + 5) Object.assign(f, make(-5));
        ctx.fillStyle = f.gold ? "rgba(219,178,108,.75)" : dark ? "rgba(255,255,255,.7)" : "rgba(120,110,95,.45)";
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.s) * 14, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);
    return () => { removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className="xmas-snow" aria-hidden="true" />;
}

/* ---------- Santa's sleigh: flies through the section on screen, behind its words ---------- */
const EVERY = 22_000;
const SPARKS = [0, 1, 2, 3, 4, 5, 6, 7];
let lastStart = Date.now() - EVERY + 4_000; // the first flight comes soon after the page opens

const positioned = (el: Element) => getComputedStyle(el).position !== "static";
const hasWords = (el: Element) => (el.textContent ?? "").trim().length > 20;

/** The section in the middle of the screen, as the box the sleigh should fly inside. */
function findHost(): HTMLElement | null {
  const probe = document.elementsFromPoint(innerWidth / 2, innerHeight * 0.45)
    .find((el) => el.closest("main, footer") && !el.closest(".xmas-sky"));
  if (!probe) return null;
  let host = probe.closest<HTMLElement>("main > *, main > .cr-root > *, footer");
  if (!host) return null;
  // a tall section that holds a sticky stage: fly inside the stage, which stays on screen
  const stage = [...host.querySelectorAll<HTMLElement>("*")].find((el) => {
    if (getComputedStyle(el).position !== "sticky") return false;
    const r = el.getBoundingClientRect();
    return r.top <= innerHeight * 0.3 && r.bottom >= innerHeight * 0.6;
  });
  if (stage) host = stage;
  // step into the box under the middle of the screen while it fills most of what is seen,
  // such as a wrapper or a rounded card that carries the background picture
  const seen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
  };
  for (;;) {
    const inner = [...host.children].find((k) => k.contains(probe) && k instanceof HTMLElement && !/^(IMG|VIDEO|CANVAS|PICTURE|IFRAME|A|BUTTON)$/.test(k.tagName));
    if (!inner || seen(inner) < seen(host) * 0.7) break;
    host = inner as HTMLElement;
  }
  const r = host.getBoundingClientRect();
  return r.height > 160 && r.bottom > 120 && r.top < innerHeight - 120 ? host : null;
}

/**
 * Put the sky into the host so it paints over the host's own background and pictures,
 * but under its words. When the background is made of picture layers with the words on
 * a layer after them, the sky goes in just before the words; otherwise it goes behind
 * everything in the host (z-index -1 inside an isolated host).
 */
function mountSky(host: HTMLElement) {
  const sky = document.createElement("div");
  sky.className = "xmas-sky";
  sky.setAttribute("aria-hidden", "true");
  const kids = [...host.children];
  const words = kids.findIndex((k, i) => positioned(k) && hasWords(k) && kids.slice(0, i).some((m) => positioned(m) && !hasWords(m)));
  const restore: (() => void)[] = [];
  const set = (prop: "position" | "isolation", value: string) => {
    const before = host.style[prop];
    host.style[prop] = value;
    restore.push(() => { host.style[prop] = before; });
  };
  if (!positioned(host)) set("position", "relative");
  // words that are not on a layer of their own would paint under the sky, so then it goes behind everything
  const looseWords = kids.some((k) => !positioned(k) && hasWords(k));
  if (words > 0 && !looseWords) {
    host.insertBefore(sky, kids[words]);
  } else {
    sky.classList.add("is-under");
    if (getComputedStyle(host).isolation !== "isolate") set("isolation", "isolate");
    host.prepend(sky);
  }
  return { sky, unmount: () => { sky.remove(); restore.forEach((f) => f()); } };
}

type Flight = { n: number; sky: HTMLElement; unmount: () => void; top: number; width: number; flip: boolean };

function Sleigh() {
  const [flight, setFlight] = useState<Flight | null>(null);
  useEffect(() => {
    if (flight) {
      const end = setTimeout(() => setFlight(null), 13_000); // in case the page changed mid-flight
      return () => { clearTimeout(end); flight.unmount(); };
    }
    const t = setInterval(() => {
      if (document.hidden || document.querySelector(".reel-modal, dialog[open]") || Date.now() - lastStart < EVERY) return;
      const host = findHost();
      if (!host) return;
      lastStart = Date.now();
      const r = host.getBoundingClientRect();
      // fly across the part of the host that can be seen
      const seenTop = Math.max(0, -r.top);
      const seenH = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      const top = Math.round(seenTop + seenH * (0.12 + Math.random() * 0.4));
      const { sky, unmount } = mountSky(host);
      setFlight((f) => ({ n: (f?.n ?? 0) + 1, sky, unmount, top: Math.min(top, r.height - 110), width: r.width, flip: Math.random() < 0.5 }));
    }, 1_000);
    return () => clearInterval(t);
  }, [flight]);
  if (!flight) return null;
  return createPortal(
    <div key={flight.n} className={flight.flip ? "xmas-sleigh is-flip" : "xmas-sleigh"}
      style={{ top: flight.top, ["--w" as string]: `${flight.width}px` }}
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) setFlight(null); }}>
      <div className="xmas-wave">
        {SPARKS.map((i) => <i key={i} style={{ ["--i" as string]: i }} />)}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/xmas/santa-sleigh.webp" alt="" width={480} height={216} />
      </div>
    </div>,
    flight.sky,
  );
}

export function ChristmasEffects() {
  const season = useSeason();
  const on = useEffectsOn();
  const reduced = useReducedMotion();
  if (!season) return null;
  return (
    <>
      {on && !reduced && <Snow />}
      {on && !reduced && <Sleigh />}
      <button type="button" className="xmas-toggle" aria-pressed={on} aria-label="Christmas effects"
        title={on ? "Turn off snow and Santa" : "Turn on snow and Santa"} onClick={() => setEffects(!on)}>
        <span aria-hidden="true">❄</span>
      </button>
    </>
  );
}

/** The 3D models' CC BY 4.0 licence asks for this credit wherever the picture is shown. */
export function ChristmasCredit() {
  const season = useSeason();
  if (!season) return null;
  const a = (href: string, text: string) => <a className="ulink" href={href} target="_blank" rel="noopener noreferrer">{text}</a>;
  return (
    <p className="xmas-credit">
      Season&apos;s greetings from GLOMA. Santa&apos;s sleigh is made from the 3D model{" "}
      {a("https://sketchfab.com/3d-models/stylized-christmas-characters-santas-sleigh-516e18053eb540839a9d9a1a6b721b81", "Stylized Christmas Characters & Santa's Sleigh")} by{" "}
      {a("https://sketchfab.com/willowboxart", "WillowBoxArt")}, licensed under {a("http://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}.
    </p>
  );
}
