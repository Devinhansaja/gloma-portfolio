"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { clientLogos, projectGallery, publishedProjects } from "@/lib/content";
import { MediaView } from "../MediaView";
import { CampaignList } from "../CampaignList";
import { Reveal } from "../anim/Reveal";
import { DotButton } from "../ui/DotButton";

/** The client's real images as a Lightbox list (clicking a logo previews them). */
const shotsOf = (p: (typeof publishedProjects)[number]) => {
  const list = (p.shots ?? []).flatMap((m) => (m.type === "image" ? [{ src: m.src, alt: m.alt }] : []));
  return list.length ? JSON.stringify(list) : undefined;
};

/**
 * Brands Gloma has worked on, filterable by industry, in a draggable strip.
 * Picking a brand opens a showcase below: the work done for that client
 * (gallery images/videos), its ad campaigns with reported results, and links
 * to the case study and live site.
 */
export function Clients() {
  const industries = ["All", ...Array.from(new Set(publishedProjects.map((p) => p.industry)))];
  const [active, setActive] = useState("All");
  const [selected, setSelected] = useState(publishedProjects[0]?.slug);
  const strip = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const first = useRef(true);

  const items = publishedProjects.filter((p) => active === "All" || p.industry === active);
  const project = publishedProjects.find((p) => p.slug === selected) ?? items[0];
  const embeds = project ? projectGallery(project).slice(0, 5) : [];
  const social = embeds.length > 0 && embeds.every((m) => m.type === "facebook");
  // reels show as their thumbnails here, so a click opens the preview instead of playing inline
  const thumbs = social && project?.shots?.some((m) => m.type === "image") ? project.shots.slice(0, 5) : null;
  const gallery = thumbs ?? embeds;

  const pickIndustry = (ind: string) => {
    setActive(ind);
    const next = publishedProjects.filter((p) => ind === "All" || p.industry === ind);
    if (!next.some((p) => p.slug === selected)) setSelected(next[0]?.slug);
  };
  const hold = useRef({ hover: false, focus: false, until: 0 });
  const loop = items.length >= 3; // repeat the list so the strip can run forever
  const scrollBy = (dir: number) => {
    hold.current.until = performance.now() + 1200; // let the smooth scroll finish before auto-scroll resumes
    strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.6, behavior: "smooth" });
  };

  // auto-scroll the brand strip right to left; pauses on hover, focus, drag and when off-screen
  useEffect(() => {
    const el = strip.current;
    if (!el || !loop || prefersReducedMotion()) return;
    let raf = 0, last = 0, pos = el.scrollLeft, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const span = () => {
      const lis = el.querySelectorAll<HTMLElement>("li");
      const dup = lis[items.length];
      return dup ? dup.offsetLeft - lis[0].offsetLeft : 0;
    };
    const tick = (t: number) => {
      const dt = last ? Math.min(t - last, 64) : 0;
      last = t;
      const h = hold.current;
      const half = span();
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft; // user scrolled or dragged
      if (half > 0) {
        if (visible && !document.hidden && !h.hover && !h.focus && !drag.current && t > h.until) pos += dt * 0.045;
        if (pos >= half) pos -= half;
        else if (pos < 1 && t > h.until) pos += half;
        if (Math.abs(el.scrollLeft - pos) >= 0.5) el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [loop, items.length, active]);

  // animate the showcase in whenever the selected client changes
  useIsoLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (first.current) { first.current = false; return; }
    if (prefersReducedMotion()) return;
    let tl: gsap.core.Timeline | undefined;
    const ctx = gsap.context(() => {
      tl = gsap.timeline()
        .fromTo(".show-info > *", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "gloma.out" }, 0)
        .fromTo(".show-item", { clipPath: "inset(100% 0% 0% 0% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 0.9, stagger: 0.07, ease: "gloma.inOut" }, 0)
        .fromTo(".camp", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "gloma.out" }, 0.2);
    }, el);
    // never leave the showcase hidden if animation frames are throttled
    const safety = setTimeout(() => { if (tl && tl.progress() < 1) tl.progress(1); }, 2500);
    return () => { clearTimeout(safety); ctx.revert(); };
  }, [project?.slug]);

  return (
    <section className="clientele" aria-labelledby="clients-title">
      <div className="wrap">
        <div className="clientele-head">
          <Reveal as="h2" id="clients-title" className="serif-lg">Brands we&apos;ve <em>built with</em></Reveal>
          <p>From local businesses to our own ventures. Pick a brand to preview the work and see what we did for them.</p>
        </div>
        <div className="clientele-filters" role="group" aria-label="Filter by industry">
          {industries.map((ind) => (
            <button key={ind} type="button" aria-pressed={active === ind} onClick={() => pickIndustry(ind)}>
              <span className="fdot-wrap" aria-hidden="true"><span className="fdot-ping" /><span className="fdot-core" /></span>
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div className="clientele-rail">
        <div
          ref={strip}
          className="clientele-strip"
          onPointerEnter={(e) => { if (e.pointerType === "mouse") hold.current.hover = true; }}
          onFocus={() => { hold.current.focus = true; }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) hold.current.focus = false; }}
          onPointerDown={(e) => { if (e.pointerType !== "mouse" || !strip.current) return; drag.current = { x: e.clientX, left: strip.current.scrollLeft, moved: false }; }}
          onPointerMove={(e) => { const d = drag.current; if (!d || !strip.current) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; strip.current.scrollLeft = d.left - dx; }}
          onPointerUp={() => { setTimeout(() => { drag.current = null; }, 0); }}
          onPointerLeave={() => { drag.current = null; hold.current.hover = false; }}
          onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); } }}
        >
          <ul>
            {(loop ? [...items, ...items] : items).map((p, i) => (
              <li key={`${p.slug}-${i}`} aria-hidden={i >= items.length || undefined}>
                <button type="button" className="client-tile" aria-pressed={project?.slug === p.slug} aria-controls="client-showcase" tabIndex={i >= items.length ? -1 : undefined} onClick={() => setSelected(p.slug)}
                  data-zoom-set={shotsOf(p)} data-cursor={shotsOf(p) ? "Preview" : undefined}>
                  {clientLogos[p.slug] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={`client-logo${clientLogos[p.slug].round ? " client-logo--round" : ""}`} src={clientLogos[p.slug].src} alt="" loading="lazy" draggable={false} />
                  )}
                  <span className="client-name">{p.title}</span>
                  <span className="client-ind">{p.industry}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="clientele-arrows">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll brands left"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll brands right"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button>
        </div>
      </div>

      {project && (
        <div ref={panel} id="client-showcase" className="wrap show" aria-live="polite">
          <div className="show-info">
            <p className="show-eyebrow">{project.industry}</p>
            <h3 className="show-title">{project.title}</h3>
            <p className="show-summary">{project.summary}</p>
            <ul className="show-tags">{project.categories.map((c) => <li key={c}>{c}</li>)}</ul>
            <div className="show-ctas">
              <DotButton href={`/work/${project.slug}`}>View case study</DotButton>
              {project.liveUrl && <DotButton href={project.liveUrl} external>Visit live site</DotButton>}
            </div>
          </div>
          <div data-zoom-group className={social ? "show-gallery show-gallery--social" : `show-gallery show-gallery--${Math.min(gallery.length, 5)}`}>
            {gallery.map((m, i) => (
              <div key={`${project.slug}-${i}`} className="show-item">
                <MediaView media={m} sizes="(max-width: 900px) 100vw, 40vw" />
                {m.type !== "facebook" && "caption" in m && m.caption && <span className="show-cap">{m.caption}</span>}
              </div>
            ))}
          </div>
          {project.campaigns && project.campaigns.length > 0 && (
            <div className="show-camps">
              <p className="show-eyebrow">Ad campaigns</p>
              <CampaignList campaigns={project.campaigns} compact />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
