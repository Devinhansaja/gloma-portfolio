"use client";
import { useRef, type ElementType } from "react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

/**
 * Progressive text colour change tied to scroll position, with each line
 * drifting up slightly as it lights. Used for large editorial statements.
 */
export function ScrubText({ text, as: Tag = "p", className }: { text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const split = SplitText.create(el, { type: "lines,words", wordsClass: "w", autoSplit: true, aria: "auto",
        onSplit(self) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 45%", scrub: 0.6 } });
          tl.fromTo(self.words, { color: "color-mix(in srgb, currentColor 18%, transparent)" }, { color: "var(--fg)", stagger: 0.08, ease: "none" }, 0);
          tl.fromTo(self.lines, { y: 24 }, { y: 0, stagger: 0.08, ease: "none" }, 0);
          return tl;
        } });
      return () => split.revert();
    }, el);
    return () => ctx.revert();
  }, [text]);
  return <Tag ref={ref} className={className}>{text}</Tag>;
}
