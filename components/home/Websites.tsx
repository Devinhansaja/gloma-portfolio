"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { websites, type Website } from "@/lib/content";
import { Reveal } from "../anim/Reveal";
import { TLink } from "../PageTransition";

/**
 * Websites we've built: browser-framed screenshots in a grid. "Live preview"
 * opens the real site inside a browser window on this page (desktop or phone
 * width) where the site allows embedding; clicking a screenshot opens it full
 * opens its details page (/websites/[slug]); every card links to the live site.
 */
export function Websites({ heading = true }: { heading?: boolean }) {
  const [live, setLive] = useState<Website | null>(null);
  return (
    <section className="sites" aria-labelledby={heading ? "sites-title" : undefined}>
      <div className="wrap">
        {heading && (
          <div className="sites-head">
            <div>
              <p className="show-eyebrow">Web design &amp; development</p>
              <Reveal as="h2" id="sites-title" className="serif-lg">Websites we&apos;ve <em>built.</em></Reveal>
            </div>
            <p>Live sites for businesses in Sri Lanka and abroad. Open any of them right here, or visit the real thing.</p>
          </div>
        )}
        <ul className="sites-grid">
          {websites.map((w) => (
            <li key={w.slug} className="site-card">
              <div className="site-browser">
                <div className="site-bar" aria-hidden="true">
                  <span className="site-dots"><i /><i /><i /></span>
                  <span className="site-url">{w.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
                </div>
                <TLink href={`/websites/${w.slug}`} label={w.name} className="site-shot" data-cursor="Open">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={w.image} alt={`${w.name} home page`} loading="lazy" width={1520} height={735} />
                  <span className="site-hover" aria-hidden="true">View details</span>
                </TLink>
              </div>
              <div className="site-info">
                <p className="site-cat">{w.category}</p>
                <h3 className="site-name"><TLink href={`/websites/${w.slug}`} label={w.name}>{w.name}</TLink></h3>
                <dl className="site-about">
                  <div><dt>What it is</dt><dd>{w.description}</dd></div>
                  <div><dt>Built to</dt><dd>{w.builtFor}</dd></div>
                </dl>
                <div className="site-actions">
                  <TLink href={`/websites/${w.slug}`} label={w.name} className="pill-dark">Details</TLink>
                  {w.embeddable && <button type="button" className="pill-line" onClick={() => setLive(w)}>Live preview</button>}
                  <a className="pill-line" href={w.url} target="_blank" rel="noopener noreferrer">Visit site <span aria-hidden="true">↗</span></a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <LivePreview site={live} onClose={() => setLive(null)} />
    </section>
  );
}

function LivePreview({ site, onClose }: { site: Website | null; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!site) return;
    setDevice("desktop");
    const prev = document.activeElement as HTMLElement | null;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    if (box.current && !prefersReducedMotion()) {
      gsap.fromTo(box.current, { y: 40, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "gloma.out" });
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      prev?.focus();
    };
  }, [site, onClose]);

  if (!mounted || !site) return null;
  return createPortal(
    <div className="live" role="dialog" aria-modal="true" aria-label={`${site.name} live preview`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className="live-box">
        <div className="live-bar">
          <span className="site-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="site-url live-url">{site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
          <div className="live-tools">
            <div className="live-seg" role="group" aria-label="Preview size">
              <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
              <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Phone</button>
            </div>
            <a className="live-open" href={site.url} target="_blank" rel="noopener noreferrer">Open site ↗</a>
            <button ref={closeBtn} type="button" className="live-close" onClick={onClose} aria-label="Close preview">✕</button>
          </div>
        </div>
        <div className="live-info">
          <div className="live-info-name"><span className="site-cat">{site.category}</span><strong>{site.name}</strong></div>
          <p><b>What it is</b>{site.description}</p>
          <p><b>Built to</b>{site.builtFor}</p>
        </div>
        <div className={`live-stage live-stage--${device}`}>
          <iframe key={site.slug} src={site.url} title={`${site.name} website`} loading="lazy" referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" />
        </div>
      </div>
    </div>,
    document.body,
  );
}
