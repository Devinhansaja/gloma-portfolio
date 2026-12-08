"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { site } from "@/lib/site";
import { publishedProjects } from "@/lib/content";
import { ProjectArt } from "../ProjectArt";
import { ReelModal } from "./ReelModal";

/**
 * About — pinned for 155vh. Title and copy sit at the top while the showreel
 * grows from a small framed window into a full-bleed frame. "Play with sound"
 * unmutes the inline video; the corner button opens the full player.
 */
export function AboutSplit() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [open, setOpen] = useState(false);
  const src = site.showreel.src;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || window.matchMedia("(max-width: 767px)").matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .fromTo(".about-frame", { clipPath: "inset(46% 31% 6% 31% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power1.inOut" }, 0)
        .fromTo(".about-frame video, .about-frame .art", { scale: 1.25 }, { scale: 1, ease: "none" }, 0)
        .to(".about-head", { opacity: 0, yPercent: -30, ease: "none", duration: 0.35 }, 0.45);
    }, el);
    return () => ctx.revert();
  }, []);

  // play only while on screen
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.1 });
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
    <section ref={root} className="about" aria-labelledby="about-title">
      <div className="about-pin">
        <div className="wrap about-head">
          <h2 id="about-title" className="serif-lg">About <em>us</em></h2>
          <p>
            Gloma International is a multidisciplinary digital business. We bring together creativity, technology and intelligence to build businesses for a changing world — from brand strategy and digital marketing to advanced software and AI-powered systems, designed for long-term growth.
          </p>
        </div>
        <div className="about-frame" data-header-tone="light">
          {src ? (
            <video ref={video} src={src} poster={site.showreel.poster || undefined} muted loop playsInline preload="metadata" aria-label="Gloma International showreel" />
          ) : (
            <ProjectArt art={publishedProjects[0].art} />
          )}
          {src && (
            <>
              <button className="about-sound" onClick={toggleSound} aria-pressed={!muted}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M11 5 6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
                  {muted ? <path d="m22 9-6 6M16 9l6 6" strokeLinecap="round" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" strokeLinecap="round" />}
                </svg>
                {muted ? "Play with sound" : "Mute"}
              </button>
              <button className="about-max" onClick={() => { video.current?.pause(); setOpen(true); }} aria-label="Open the showreel full screen" aria-haspopup="dialog">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </>
          )}
        </div>
      </div>
      {src && <ReelModal open={open} onClose={() => setOpen(false)} />}
    </section>
  );
}
