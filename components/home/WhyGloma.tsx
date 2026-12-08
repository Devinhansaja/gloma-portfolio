"use client";
import { useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { websites } from "@/lib/content";

/** Live sites shown in the intro strip (screenshots in /media/sites). */
const strip = ["gloma-loan", "bizonline", "pettah-mall"]
  .map((slug) => websites.find((w) => w.slug === slug))
  .filter((w) => w !== undefined);

const pillars = ["Strategy-led thinking", "Design that converts", "Engineering that scales", "AI where it earns its place", "One accountable team"];

const copy = {
  title: "Why Gloma?",
  lead: "Creativity that performs. Technology that scales — under one roof.",
  body: "Most businesses juggle an agency for marketing, a studio for design and a developer for software. We bring those disciplines together and measure our work by the growth it creates.",
};

/**
 * Pinned for 170vh. First a statement with a strip of work and the five
 * pillars; then a gold circle grows from the centre and "Why Gloma?" is
 * revealed — the copy inside the circle is a second, clipped layer, so the
 * text changes colour exactly at the circle's edge.
 */
export function WhyGloma() {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const clip = (r: number) => `circle(${r}vmax at 50% 50%)`;
      gsap.set([".why-circle", ".why-copy--in"], { clipPath: clip(0) });
      gsap.set(".why-copy--out", { opacity: 0, y: 40 });
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .to(".why-intro", { opacity: 0, yPercent: -12, ease: "none", duration: 0.3 }, 0.05)
        .to(".why-copy--out", { opacity: 1, y: 0, ease: "none", duration: 0.25 }, 0.2)
        .to([".why-circle", ".why-copy--in"], { clipPath: clip(90), ease: "power1.in", duration: 0.55 }, 0.4);
    }, el);
    return () => ctx.revert();
  }, []);

  const text = (inside: boolean) => (
    <div className={`why-copy ${inside ? "why-copy--in" : "why-copy--out"}`} aria-hidden={inside || undefined}>
      <div className="why-copy-inner">
        {inside ? <p className="why-title">{copy.title}</p> : <h2 id="why-title" className="why-title">{copy.title}</h2>}
        <p className="why-lead">{copy.lead}</p>
        <p className="why-small">{copy.body}</p>
      </div>
    </div>
  );

  return (
    <section ref={root} className="why" aria-labelledby="why-title">
      <div className="why-pin">
        <div className="wrap why-intro">
          <div className="why-intro-head">
            <h2 className="serif-lg">Work built to <em>perform.</em></h2>
            <p>Built for ambitious businesses. Shaped by strategy, design and engineering working as one.</p>
          </div>
          <div className="why-strip" data-zoom-group>
            {strip.map((s) => (
              <div key={s.name} className="why-strip-card why-strip-card--site">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt={`${s.name} home page`} width={1520} height={735} data-zoom={s.image} data-cursor="Preview" />
                <span className="why-strip-name" aria-hidden="true">{s.name}</span>
              </div>
            ))}
          </div>
          <ul className="why-pillars">
            {pillars.map((p) => <li key={p}><i aria-hidden="true" />{p}</li>)}
          </ul>
        </div>
        {text(false)}
        <div className="why-circle" aria-hidden="true" />
        {text(true)}
      </div>
    </section>
  );
}
