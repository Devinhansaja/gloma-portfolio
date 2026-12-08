"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Shot = { src: string; alt: string };
type LenisLike = { stop?: () => void; start?: () => void; isStopped?: boolean };

/**
 * Click-to-preview for screenshots. Any <img data-zoom="/full/src.jpg"> opens here;
 * images inside the same [data-zoom-group] can be stepped through with ← →.
 */
export function Lightbox() {
  const [shots, setShots] = useState<Shot[]>([]);
  const [idx, setIdx] = useState(-1);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = idx >= 0;

  const close = useCallback(() => {
    setIdx(-1);
    opener.current?.focus?.();
  }, []);
  const step = useCallback((d: number) => setIdx((i) => (shots.length ? (i + d + shots.length) % shots.length : i)), [shots.length]);

  // delegated click on any zoomable image
  useEffect(() => {
    const collect = (img: HTMLElement) => {
      const scope = img.closest("[data-zoom-group]") ?? document;
      const list = Array.from(scope.querySelectorAll<HTMLElement>("img[data-zoom]")).filter((el) => !el.closest("[aria-hidden='true']"));
      const seen = new Set<string>();
      const out: Shot[] = [];
      for (const el of list) {
        const src = el.getAttribute("data-zoom")!;
        if (seen.has(src)) continue;
        seen.add(src);
        out.push({ src, alt: el.getAttribute("alt") || "" });
      }
      return out;
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      // a trigger carrying its own image list (e.g. a Work card's media button)
      const set = (e.target as Element)?.closest?.("[data-zoom-set]") as HTMLElement | null;
      if (set) {
        try {
          const list = JSON.parse(set.getAttribute("data-zoom-set") || "[]") as Shot[];
          if (list.length) {
            e.preventDefault();
            opener.current = set;
            setShots(list);
            setIdx(0);
            return;
          }
        } catch { /* fall through */ }
      }
      const img = (e.target as Element)?.closest?.("img[data-zoom]") as HTMLElement | null;
      if (!img || img.closest("a")) return;
      e.preventDefault();
      const list = collect(img);
      opener.current = img;
      setShots(list);
      setIdx(Math.max(0, list.findIndex((s) => s.src === img.getAttribute("data-zoom"))));
    };
    const onKey = (e: KeyboardEvent) => {
      const img = e.target as HTMLElement;
      if ((e.key === "Enter" || e.key === " ") && img?.matches?.("img[data-zoom]")) {
        e.preventDefault();
        img.click();
      }
    };
    // make zoomable images keyboard reachable
    const prep = () => document.querySelectorAll<HTMLElement>("img[data-zoom]:not([tabindex])").forEach((el) => {
      if (el.closest("a") || el.closest("[aria-hidden='true']")) return;
      el.tabIndex = 0;
      el.setAttribute("role", "button");
    });
    prep();
    const mo = new MutationObserver(prep);
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { mo.disconnect(); document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, []);

  // keys, scroll lock while open
  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
    const wasStopped = !!lenis?.isStopped;
    lenis?.stop?.();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
      if (!wasStopped) lenis?.start?.();
    };
  }, [open, close, step]);

  if (!open || !shots[idx]) return null;
  const s = shots[idx];
  const many = shots.length > 1;

  return (
    <div className="lb" data-lenis-prevent role="dialog" aria-modal="true" aria-label={s.alt || "Image preview"} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="lb-bar">
        {many ? <span className="lb-count mono">{idx + 1} / {shots.length}</span> : <span />}
        <button ref={closeBtn} type="button" className="lb-btn" onClick={close} aria-label="Close preview">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div className="lb-stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={s.src} className="lb-img" src={s.src} alt={s.alt} />
      </div>
      {s.alt && <p className="lb-cap">{s.alt}</p>}
      {many && (
        <>
          <button type="button" className="lb-btn lb-nav lb-prev" onClick={() => step(-1)} aria-label="Previous image">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="lb-btn lb-nav lb-next" onClick={() => step(1)} aria-label="Next image">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </>
      )}
    </div>
  );
}
