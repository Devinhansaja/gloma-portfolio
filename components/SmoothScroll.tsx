"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const Ctx = createContext<Lenis | null>(null);
export const useLenis = () => useContext(Ctx);

/**
 * Lenis drives scrolling; GSAP's ticker drives Lenis — one RAF loop, no conflicts.
 * ScrollTrigger is updated on every Lenis scroll event so pins/scrubs stay exact.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const raf = useRef<(t: number) => void>(null);

  useEffect(() => {
    document.documentElement.classList.remove("no-js");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (prefersReducedMotion()) return;

    const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, touchMultiplier: 1.4, autoRaf: false });
    l.on("scroll", ScrollTrigger.update);
    raf.current = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(raf.current);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    (window as unknown as { __lenis: Lenis }).__lenis = l;

    let t: ReturnType<typeof setTimeout>;
    const onResize = () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 200); };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      window.removeEventListener("resize", onResize);
      if (raf.current) gsap.ticker.remove(raf.current);
      l.destroy();
      setLenis(null);
    };
  }, []);

  return <Ctx.Provider value={lenis}>{children}</Ctx.Provider>;
}

export function scrollToTop(immediate = true) {
  const l = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (l) l.scrollTo(0, { immediate, force: true });
  else window.scrollTo(0, 0);
}
