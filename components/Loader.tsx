"use client";
import { useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { motionStore } from "@/lib/motion-store";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

/**
 * Intro: wordmark letters rise through a mask, the accent dot pops,
 * then the panel wipes upward revealing the page. ~1.5 s total, no fake progress.
 */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || sessionStorage.getItem("gloma-intro")) {
      el.style.display = "none";
      motionStore.finishIntro();
      return;
    }
    sessionStorage.setItem("gloma-intro", "1");
    const letters = el.querySelectorAll(".loader-word span");
    const dot = el.querySelector(".loader-dot");
    const tl = gsap.timeline({ defaults: { ease: "gloma.out" } });
    tl.from(letters, { yPercent: 110, duration: 0.9, stagger: 0.04 })
      .from(dot, { scale: 0, duration: 0.8, ease: "back.out(2)" }, 0.25)
      .to(letters, { yPercent: -110, duration: 0.6, stagger: 0.02, ease: "gloma.inOut" }, 1.0)
      .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "gloma.inOut" }, 1.15)
      .add(() => motionStore.finishIntro(), 1.45)
      .set(el, { display: "none" });
    return () => { tl.kill(); };
  }, []);
  return (
    <div ref={ref} className="loader" aria-hidden="true" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
      <div className="loader-word">{"GLOMA".split("").map((c, i) => <span key={i}>{c}</span>)}</div>
      <div className="loader-dot" />
    </div>
  );
}
