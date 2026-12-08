"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "@/lib/gsap";
import { site } from "@/lib/site";
import { useLenis } from "../SmoothScroll";

/** VideoReveal — full-screen showreel player that scales open and closes smoothly. */
export function ReelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      lenis?.stop();
      gsap.set(el, { display: "grid" });
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo(vid.current, { scale: 0.6, clipPath: "inset(20% 20% 20% 20% round 14px)" }, { scale: 1, clipPath: "inset(0% 0% 0% 0% round 14px)", duration: 1, ease: "gloma.out" });
      vid.current?.play().catch(() => {});
      closeBtn.current?.focus();
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    } else if (el.style.display === "grid") {
      vid.current?.pause();
      gsap.to(vid.current, { scale: 0.7, opacity: 0, duration: 0.5, ease: "gloma.inOut" });
      gsap.to(el, { opacity: 0, duration: 0.5, delay: 0.1, onComplete: () => { gsap.set(el, { display: "none" }); gsap.set(vid.current, { opacity: 1 }); } });
      lenis?.start();
    }
  }, [open, onClose, lenis, mounted]);

  if (!mounted) return null;
  return createPortal(
    <div ref={ref} className="reel-modal" role="dialog" aria-modal="true" aria-label="Gloma showreel" style={{ display: "none" }}>
      <video ref={vid} src={site.showreel.src} poster={site.showreel.poster || undefined} controls playsInline preload="none" />
      <button ref={closeBtn} className="btn btn--light reel-close" onClick={onClose}>
        <span className="btn-label"><span>Close</span><span aria-hidden="true">Close</span></span>
      </button>
    </div>,
    document.body,
  );
}
