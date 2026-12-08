"use client";
import { useRef, type ElementType, type ReactNode, type CSSProperties } from "react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { motionStore } from "@/lib/motion-store";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

type Mode = "lines" | "words" | "chars";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** lines = LineMaskReveal, words = WordReveal, chars = CharacterReveal */
  mode?: Mode;
  /** "scroll" waits for the element to enter the viewport, "load" plays when the page is uncovered */
  trigger?: "scroll" | "load";
  delay?: number;
  stagger?: number;
  duration?: number;
  start?: string;
  id?: string;
};

/**
 * SplitTextReveal — masked line / word / character reveal built on GSAP SplitText.
 * Text stays real, selectable and readable by assistive tech (aria handled by SplitText).
 */
export function Reveal({
  as: Tag = "div",
  children,
  className,
  style,
  mode = "lines",
  trigger = "scroll",
  delay = 0,
  stagger,
  duration = 1.15,
  start = "top 88%",
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) { el.style.visibility = "visible"; return; }

    let split: SplitText | null = null;
    let tween: gsap.core.Tween | null = null;
    let st: ScrollTrigger | null = null;
    let un: () => void = () => {};
    let played = false;

    const build = () => {
      split = SplitText.create(el, {
        type: mode === "lines" ? "lines" : mode === "words" ? "lines,words" : "lines,words,chars",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        aria: "auto",
        onSplit(self) {
          const targets = mode === "lines" ? self.lines : mode === "words" ? self.words : self.chars;
          gsap.set(el, { visibility: "visible" });
          tween?.kill();
          tween = gsap.fromTo(
            targets,
            { yPercent: mode === "chars" ? 105 : 115, rotate: mode === "lines" ? 2.5 : 0 },
            {
              yPercent: 0,
              rotate: 0,
              duration,
              delay,
              ease: "gloma.out",
              stagger: stagger ?? (mode === "lines" ? 0.09 : mode === "words" ? 0.035 : 0.018),
              paused: !played,
            },
          );
          // autoSplit re-splits after fonts load / resize: keep finished state
          if (played) tween.progress(1);
          return tween;
        },
      });
    };

    build();

    let safety: ReturnType<typeof setTimeout> | undefined;
    const play = () => {
      played = true;
      tween?.play();
      // Safety net: if animation frames are throttled (background tab, low-power mode),
      // never leave text hidden — jump to the end state.
      safety = setTimeout(() => { if (tween && tween.progress() < 1) tween.progress(1); }, (delay + duration) * 1000 + 2500);
    };
    if (trigger === "load") {
      un = motionStore.whenReady(play);
    } else {
      st = ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => (motionStore.ready ? play() : (un = motionStore.whenReady(play))) });
    }

    return () => {
      clearTimeout(safety);
      un();
      st?.kill();
      tween?.kill();
      split?.revert();
    };
  }, [mode, trigger, delay, stagger, duration, start]);

  return (
    <Tag ref={ref} className={className} style={{ visibility: "hidden", ...style }} id={id}>
      {children}
    </Tag>
  );
}
