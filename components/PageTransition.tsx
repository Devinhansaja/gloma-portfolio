"use client";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode, type MouseEvent, type AnchorHTMLAttributes } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { motionStore } from "@/lib/motion-store";
import { scrollToTop } from "./SmoothScroll";

type Go = (href: string, label?: string) => void;
const Ctx = createContext<Go>(() => {});
export const useTransitionGo = () => useContext(Ctx);

const labelFor = (href: string) => {
  const seg = href.split("?")[0].split("#")[0].split("/").filter(Boolean);
  if (!seg.length) return "Home";
  const last = seg[seg.length - 1].replace(/-/g, " ");
  return last.charAt(0).toUpperCase() + last.slice(1);
};

/**
 * PageTransition — full-screen two-layer panel wipe (accent then ink) with the
 * destination name rising through a mask. Browser back/forward still works
 * natively; it simply uses the reveal half of the transition.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const busy = useRef(false);

  const go = useCallback<Go>((href, label) => {
    if (busy.current) return;
    const target = href.split("#")[0] || "/";
    if (target === window.location.pathname) { scrollToTop(false); return; }
    if (prefersReducedMotion() || !root.current) { router.push(href); return; }
    busy.current = true;
    pending.current = target;
    motionStore.setTransitioning(true);
    const el = root.current;
    const [a, b] = el.querySelectorAll<HTMLElement>(".pt-panel");
    const lbl = el.querySelector<HTMLElement>(".pt-label span")!;
    lbl.textContent = label || labelFor(href);
    router.prefetch(href);
    gsap.timeline({ onComplete: () => router.push(href) })
      .set(el, { visibility: "visible" })
      .fromTo(a, { yPercent: 100 }, { yPercent: 0, duration: 0.75, ease: "gloma.inOut" }, 0)
      .fromTo(b, { yPercent: 100 }, { yPercent: 0, duration: 0.75, ease: "gloma.inOut" }, 0.08)
      .fromTo(lbl, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "gloma.out" }, 0.45);
  }, [router]);

  // Reveal after the new route has rendered.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!pending.current) {
      // back/forward or first load: just make sure triggers are measured
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }
    pending.current = null;
    scrollToTop(true);
    document.body.dataset.theme = "light";
    const [a, b] = el.querySelectorAll<HTMLElement>(".pt-panel");
    const lbl = el.querySelector<HTMLElement>(".pt-label span")!;
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { gsap.set(el, { visibility: "hidden" }); busy.current = false; } })
        .to(lbl, { yPercent: -110, duration: 0.5, ease: "gloma.inOut" }, 0)
        .to(b, { yPercent: -100, duration: 0.85, ease: "gloma.inOut" }, 0.15)
        .to(a, { yPercent: -100, duration: 0.85, ease: "gloma.inOut" }, 0.24)
        .add(() => motionStore.setTransitioning(false), 0.45);
    });
  }, [pathname]);

  return (
    <Ctx.Provider value={go}>
      {children}
      <div ref={root} className="pt" aria-hidden="true">
        <div className="pt-panel pt-panel--accent" />
        <div className="pt-panel" />
        <div className="pt-label"><span /></div>
      </div>
    </Ctx.Provider>
  );
}

type TLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; label?: string; children: ReactNode };

/** Internal link that runs the page transition. External/modified clicks behave natively. */
export function TLink({ href, label, onClick, children, ...rest }: TLinkProps) {
  const go = useTransitionGo();
  const pathname = usePathname();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!href.startsWith("/") || rest.target === "_blank") return;
    e.preventDefault();
    go(href, label);
  };
  const current = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
  return (
    <Link href={href} onClick={handle} aria-current={current ? "page" : undefined} {...rest}>
      {children}
    </Link>
  );
}
