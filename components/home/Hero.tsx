"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { motionStore } from "@/lib/motion-store";
import { site } from "@/lib/site";
import { services } from "@/lib/content";
import { TLink } from "../PageTransition";
import { ReelModal } from "./ReelModal";

/**
 * Hero — simple full-screen landing: the Gloma showreel plays muted behind a
 * dark scrim, a left-aligned headline, one line of copy, a call to action and
 * a services ticker along the bottom.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [open, setOpen] = useState(false);
  const { src, preview, poster } = site.showreel;
  const ticker = services.map((s) => s.title);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".sh-in", el);
      gsap.set(items, { opacity: 0, y: 28 });
      gsap.set(".sh-video", { scale: 1.1 });
      const un = motionStore.whenReady(() => {
        gsap.to(".sh-video", { scale: 1, duration: 2.4, ease: "power3.out" });
        gsap.to(items, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", delay: 0.15 });
      });
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } })
        .to(".sh-content", { yPercent: -18, opacity: 0.2, ease: "none" }, 0)
        .to(".sh-video", { yPercent: 10, ease: "none" }, 0);
      return () => un();
    }, el);
    return () => ctx.revert();
  }, []);

  // play only while on screen
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  return (
    <section ref={root} id="home" className="sh" aria-label="Introduction" data-header-tone="light">
      <div className="sh-media" aria-hidden="true">
        <video ref={video} className="sh-video" src={muted ? preview || src : src} poster={poster || undefined}
          autoPlay muted loop playsInline preload="auto" />
        <span className="sh-scrim" />
      </div>

      <div className="sh-content wrap">
        <p className="sh-eyebrow sh-in"><span aria-hidden="true">◆</span> Gloma International</p>
        <h1 className="sh-title sh-in">
          <span>Strategy<i>.</i></span>
          <span>Creative<i>.</i></span>
          <span>Technology<i>.</i></span>
        </h1>
        <p className="sh-copy sh-in">
          A digital studio in Sri Lanka building brands, websites, software and AI systems —
          <strong> we turn attention online into real business results.</strong>
        </p>
        <div className="sh-actions sh-in">
          <TLink href="/contact" label="Contact" className="sh-cta">Start a project <span aria-hidden="true">↗</span></TLink>
          <button type="button" className="sh-ghost" onClick={() => { video.current?.pause(); setOpen(true); }} aria-haspopup="dialog">
            <span className="sh-play" aria-hidden="true">▶</span> Watch the showreel
          </button>
          <button type="button" className="sh-sound" onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? "Play with sound" : "Mute"}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M11 5 6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
              {muted ? <path d="m22 9-6 6M16 9l6 6" strokeLinecap="round" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" strokeLinecap="round" />}
            </svg>
          </button>
        </div>
      </div>

      <div className="sh-ticker" aria-label="What we do">
        <div className="sh-track">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} aria-hidden={i >= ticker.length || undefined}>{t}<b aria-hidden="true">/</b></span>
          ))}
        </div>
      </div>
      <ReelModal open={open} onClose={() => { setOpen(false); video.current?.play().catch(() => {}); }} />
    </section>
  );
}
