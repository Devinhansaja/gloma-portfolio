"use client";
import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

/**
 * HorizontalGallery — on desktop the section pins and vertical scroll drives the
 * track sideways; each item gets a subtle skew/lift from scroll velocity.
 * On touch/small screens it becomes a native snap-scrolling row.
 */
export function HorizontalGallery({ children, head }: { children: ReactNode; head?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current, tr = track.current;
    if (!el || !tr || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const dist = () => tr.scrollWidth - window.innerWidth;
      const tween = gsap.to(tr, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      const items = tr.querySelectorAll<HTMLElement>(".prod .media");
      items.forEach((m) => {
        gsap.fromTo(m, { yPercent: 8, rotate: 1.5 }, {
          yPercent: -4, rotate: 0, ease: "none",
          scrollTrigger: { trigger: m, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={root} className="hgal-root" style={{ paddingBlock: "clamp(4rem, 8vw, 7rem)", minHeight: "100svh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "clamp(2rem,4vw,3.5rem)" }}>
      {head}
      <div className="hgal" data-lenis-prevent-touch>
        <div ref={track} className="hgal-track">{children}</div>
      </div>
    </div>
  );
}
