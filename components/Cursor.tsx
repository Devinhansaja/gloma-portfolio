"use client";
import { useEffect, useRef } from "react";
import { gsap, isTouch, prefersReducedMotion } from "@/lib/gsap";

/**
 * SmoothCursorInteraction — a labelled disc follows the pointer over any
 * element with data-cursor="Label" (project media, journal cards, reel).
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || isTouch() || prefersReducedMotion()) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3" });
    let active: Element | null = null;
    const move = (e: PointerEvent) => {
      xTo(e.clientX); yTo(e.clientY);
      const t = (e.target as Element)?.closest?.("[data-cursor]") ?? null;
      if (t !== active) {
        active = t;
        if (t) {
          el.textContent = t.getAttribute("data-cursor") || "View";
          gsap.to(el, { scale: 1, opacity: 1, duration: 0.5, ease: "gloma.out" });
        } else gsap.to(el, { scale: 0, opacity: 0, duration: 0.4, ease: "gloma.out" });
      }
    };
    const hide = () => { active = null; gsap.to(el, { scale: 0, opacity: 0, duration: 0.3 }); };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    return () => { window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", hide); };
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true" />;
}
