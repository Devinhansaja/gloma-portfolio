"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, isTouch, prefersReducedMotion } from "@/lib/gsap";
import { services } from "@/lib/content";
import { ProjectArt } from "../ProjectArt";
import { TLink } from "../PageTransition";
import { Arrow } from "../ui/Arrow";

/**
 * SmoothAccordion — one service open at a time; height animates with GSAP,
 * content lines stagger in. A media preview follows the pointer over the list.
 */
export function ServicesAccordion() {
  const [open, setOpen] = useState<number>(0);
  const list = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const panels = el.querySelectorAll<HTMLElement>(".svc-panel");
    panels.forEach((p, i) => {
      const isOpen = i === open;
      if (first.current || prefersReducedMotion()) { gsap.set(p, { height: isOpen ? "auto" : 0 }); return; }
      gsap.to(p, { height: isOpen ? "auto" : 0, duration: 0.9, ease: "gloma.inOut", onComplete: () => window.dispatchEvent(new Event("resize")) });
      if (isOpen) gsap.fromTo(p.querySelectorAll("p, li, .more"), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.03, delay: 0.2, ease: "gloma.out" });
    });
    first.current = false;
  }, [open]);

  useEffect(() => {
    const el = list.current, pv = preview.current;
    if (!el || !pv || isTouch() || prefersReducedMotion()) return;
    const xTo = gsap.quickTo(pv, "x", { duration: 0.7, ease: "power3" });
    const yTo = gsap.quickTo(pv, "y", { duration: 0.7, ease: "power3" });
    const move = (e: PointerEvent) => { xTo(e.clientX + 24); yTo(e.clientY - 110); };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const pv = preview.current;
    if (!pv || isTouch()) return;
    gsap.to(pv, { opacity: hover === null ? 0 : 1, scale: hover === null ? 0.6 : 1, duration: 0.5, ease: "gloma.out" });
  }, [hover]);

  return (
    <div ref={list} className="svc-list" onPointerLeave={() => setHover(null)}>
      {services.map((s, i) => (
        <div key={s.slug} className="svc" data-open={open === i}>
          <h3>
            <button
              className="svc-btn"
              aria-expanded={open === i}
              aria-controls={`svc-${s.slug}`}
              id={`svc-btn-${s.slug}`}
              onClick={() => setOpen(open === i ? -1 : i)}
              onPointerEnter={() => setHover(i)}
            >
              <span className="mono no">{s.no}</span>
              <span className="t">{s.title}</span>
              <span className="svc-plus" aria-hidden="true" />
            </button>
          </h3>
          <div className="svc-panel" id={`svc-${s.slug}`} role="region" aria-labelledby={`svc-btn-${s.slug}`}>
            <div className="svc-panel-in">
              <p>{s.short}</p>
              <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
              <div className="more">
                <TLink href={`/services/${s.slug}`} label={s.title} className="btn btn--ghost">
                  <span className="btn-label"><span>Explore {s.title}</span><span aria-hidden="true">Explore {s.title}</span></span>
                  <Arrow />
                </TLink>
              </div>
            </div>
          </div>
        </div>
      ))}
      <div ref={preview} className="svc-preview" aria-hidden="true">
        {services.map((s, i) => (
          <div key={s.slug} style={{ position: "absolute", inset: 0, opacity: hover === i ? 1 : 0, transition: "opacity .4s" }}>
            <ProjectArt art={s.art} />
          </div>
        ))}
      </div>
    </div>
  );
}
