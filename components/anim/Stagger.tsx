"use client";
import { useRef, type ReactNode, type ElementType } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { motionStore } from "@/lib/motion-store";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

/**
 * StaggeredContentReveal — children rise from a soft offset with a stagger.
 * Used sparingly for groups (chips, meta rows, cards), never for headlines.
 */
export function Stagger({ children, as: Tag = "div", className, y = 40, stagger = 0.08, selector = ":scope > *", load = false }: {
  children: ReactNode; as?: ElementType; className?: string; y?: number; stagger?: number; selector?: string; load?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const items = el.querySelectorAll<HTMLElement>(selector);
    gsap.set(items, { y, opacity: 0 });
    let safety: ReturnType<typeof setTimeout> | undefined;
    const play = () => {
      const t = gsap.to(items, { y: 0, opacity: 1, duration: 1.1, stagger, ease: "gloma.out", overwrite: true });
      safety = setTimeout(() => { if (t.progress() < 1) t.progress(1); }, 3500);
    };
    let un = () => {};
    let st: ScrollTrigger | undefined;
    if (load) un = motionStore.whenReady(play);
    else st = ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => { un = motionStore.whenReady(play); } });
    return () => { clearTimeout(safety); un(); st?.kill(); gsap.set(items, { clearProps: "all" }); };
  }, [y, stagger, selector, load]);
  return <Tag ref={ref} className={className}>{children}</Tag>;
}
