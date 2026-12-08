"use client";
import { useEffect, useState } from "react";
import { services } from "@/lib/content";
import { site } from "@/lib/site";
import { prefersReducedMotion } from "@/lib/gsap";
import { TLink } from "../PageTransition";
import { Reveal } from "../anim/Reveal";
import { DotButton } from "../ui/DotButton";

/**
 * Black services section. The intro line cycles through the service names;
 * each row is an accordion (one open at a time) whose detail column slides
 * open with a grid-rows transition. The showreel poster sits behind in greyscale.
 */
export function ServicesDark({ heading = true }: { heading?: boolean }) {
  const [open, setOpen] = useState(0);
  const [word, setWord] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => setWord((w) => (w + 1) % services.length), 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="sdark" data-header-tone="light" aria-labelledby={heading ? "sdark-title" : undefined}>
      {site.showreel.poster && (
        <div className="sdark-bg" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.showreel.poster} alt="" />
        </div>
      )}
      <div className="wrap">
        {heading && (
          <div className="sdark-head">
            <Reveal as="h2" id="sdark-title" className="serif-lg sdark-h">Services</Reveal>
            <p className="sdark-intro">
              Move your business forward with{" "}
              <span className="word-swap" aria-hidden="true">
                {services.map((s, i) => (
                  <span key={s.slug} className={i === word ? "is-on" : i === (word - 1 + services.length) % services.length ? "is-out" : ""}>{s.title}</span>
                ))}
              </span>
              <span className="sr-only">{services.map((s) => s.title).join(", ")}</span>
            </p>
          </div>
        )}
        <ul className="sdark-list">
          {services.map((s, i) => {
            const isOpen = open === i;
            return (
              <li key={s.slug} className={`sdark-row ${isOpen ? "is-open" : ""}`}>
                <div className="sdark-left">
                  <h3 className="sdark-title">
                    <button type="button" aria-expanded={isOpen} aria-controls={`svc-${s.slug}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                      <span>{s.title}</span>
                      <i className="sdark-plus" aria-hidden="true" />
                    </button>
                  </h3>
                  <p className="sdark-tag">{s.tagline}</p>
                </div>
                <div id={`svc-${s.slug}`} className="sdark-body" role="region" aria-label={s.title}>
                  <div className="sdark-body-inner">
                    <p>{s.short}</p>
                    <p className="sdark-items">{s.items.join(" · ")}</p>
                    <TLink href={`/services/${s.slug}`} label={s.title} className="pill-outline" tabIndex={isOpen ? 0 : -1}>
                      Explore the service <span aria-hidden="true">→</span>
                    </TLink>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {heading && <div className="sdark-cta"><DotButton href="/services" tone="light">All services</DotButton></div>}
      </div>
    </section>
  );
}
