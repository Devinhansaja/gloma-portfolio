"use client";
import { useRef, type ReactNode, type CSSProperties } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

type Dir = "up" | "down" | "left" | "right" | "center";
const from: Record<Dir, string> = {
  up: "inset(100% 0% 0% 0% round var(--radius))",
  down: "inset(0% 0% 100% 0% round var(--radius))",
  left: "inset(0% 0% 0% 100% round var(--radius))",
  right: "inset(0% 100% 0% 0% round var(--radius))",
  center: "inset(12% 12% 12% 12% round var(--radius))",
};

/**
 * ImageMaskReveal + ParallaxMedia in one wrapper:
 *  - clip-path mask opens in the given direction when the media enters
 *  - inner layer counter-scales and drifts with scroll (parallax)
 */
export function MediaReveal({
  children,
  className = "",
  style,
  dir = "up",
  parallax = 8,
  delay = 0,
  label,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  dir?: Dir;
  parallax?: number;
  delay?: number;
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const inner = el.querySelector<HTMLElement>(".media-inner");
    const ctx = gsap.context(() => {
      gsap.set(el, { clipPath: from[dir] });
      if (inner) gsap.set(inner, { scale: 1.25 });
      const tl = gsap.timeline({ paused: true, delay });
      tl.to(el, { clipPath: "inset(0% 0% 0% 0% round var(--radius))", duration: 1.4, ease: "gloma.inOut" }, 0);
      if (inner) tl.to(inner, { scale: 1, duration: 1.8, ease: "gloma.out" }, 0);
      ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => { tl.play(); setTimeout(() => { if (tl.progress() < 1) tl.progress(1); }, 4000); } });
      if (inner && parallax) {
        gsap.fromTo(inner, { yPercent: -parallax }, { yPercent: parallax, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      }
    }, el);
    return () => ctx.revert();
  }, [dir, parallax, delay]);
  return (
    <div ref={ref} className={`media ${className}`} style={style} aria-label={label} role={label ? "img" : undefined}>
      <div className="media-inner">{children}</div>
    </div>
  );
}
