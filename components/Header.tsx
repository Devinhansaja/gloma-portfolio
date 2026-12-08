"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { motionStore } from "@/lib/motion-store";
import { nav, site, whatsappHref } from "@/lib/site";
import { hasSocial, publishedProjects, services } from "@/lib/content";
import { TLink } from "./PageTransition";
import { Button } from "./ui/Button";
import { ProjectArt } from "./ProjectArt";
import { useLenis } from "./SmoothScroll";
import { ThemeToggle } from "./ThemeToggle";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

/** AnimatedNavigation — entrance, scroll-state pill, tone adaptation and full menu. */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const lenis = useLenis();

  // entrance
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const bar = el.querySelector(".navbar");
    const items = el.querySelectorAll(".logo, .header-links a, .header .btn, .menu-toggle, .mode-toggle");
    gsap.set(bar, { yPercent: -160, scaleX: 0.92 });
    gsap.set(items, { opacity: 0, y: -8 });
    return motionStore.whenReady(() => {
      gsap.to(bar, { yPercent: 0, scaleX: 1, duration: 1.2, ease: "gloma.out", delay: 0.05 });
      gsap.to(items, { opacity: 1, y: 0, duration: 0.8, stagger: 0.04, ease: "gloma.out", delay: 0.35 });
    });
  }, []);

  // scrolled state + tone over dark sections / media
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      el.dataset.scrolled = String(window.scrollY > 40);
      el.style.pointerEvents = "none";
      const hit = document.elementFromPoint(window.innerWidth / 2, 30);
      el.style.pointerEvents = "";
      const tone = hit?.closest("[data-header-tone]")?.getAttribute("data-header-tone");
      el.dataset.tone = tone === "light" ? "light" : "dark";
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [pathname]);

  // menu timeline
  useIsoLayoutEffect(() => {
    const m = menuRef.current;
    if (!m) return;
    const ctx = gsap.context(() => {
      tl.current = gsap.timeline({ paused: true, defaults: { ease: "gloma.inOut" } })
        .set(m, { visibility: "visible" })
        .fromTo(m, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 })
        .fromTo(".menu-list .menu-main > span, .menu-subs a", { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.035, ease: "gloma.out" }, 0.3)
        .fromTo(".menu-card", { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.08, ease: "gloma.out" }, 0.35)
        .fromTo(".menu-foot > *", { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.04 }, 0.6);
    }, m);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!tl.current) return;
    if (open) { tl.current.timeScale(1).play(); lenis?.stop(); document.body.style.overflow = "hidden"; }
    else { tl.current.timeScale(1.6).reverse(); lenis?.start(); document.body.style.overflow = ""; }
  }, [open, lenis]);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".lb")) setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => setOpen(false);
  const menuLinks: { label: string; href: string; sub?: boolean }[] = [
    { label: "Home", href: "/" },
    { label: "Work", href: "/work" },
    { label: "Services", href: "/services" },
    ...services.map((s) => ({ label: s.title, href: `/services/${s.slug}`, sub: true })),
    ...(hasSocial ? [{ label: "Social media", href: "/social" }] : []),
    { label: "Products", href: "/products" },
    { label: "About", href: "/about" },
    { label: "Insights", href: "/insights" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <>
      <header ref={ref} className="header" data-scrolled="false" data-tone="dark">
        <div className="navbar">
          <TLink href="/" className="logo" aria-label={`${site.name} — home`} onClick={close}>
            GLOMA<span className="logo-dot" aria-hidden="true" />
          </TLink>
          <nav aria-label="Main" className="header-links">
            <TLink href="/" className="nav-pill">Home</TLink>
            {nav.map((n) => (
              <TLink key={n.href} href={n.href} className="nav-pill">{n.label}</TLink>
            ))}
            <TLink href="/contact" className="nav-pill">Contact</TLink>
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <Button href="/contact" magnetic={false}>Let&apos;s talk</Button>
            <button
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <i aria-hidden="true"><b /><b /><b /><b /></i>
            </button>
          </div>
        </div>
      </header>

      <div ref={menuRef} id="site-menu" className="menu" role="dialog" aria-modal="true" aria-label="Site menu" aria-hidden={!open} data-lenis-prevent>
        <div className="menu-cards">
          {publishedProjects.slice(0, 2).map((p) => {
            const shots = (p.shots ?? []).flatMap((m) => (m.type === "image" ? [{ src: m.src, alt: m.alt }] : []));
            const visual = p.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="cover-shot" src={p.cover} alt="" loading="lazy" />
            ) : (
              <ProjectArt art={p.art} />
            );
            const label = <span className="t" style={{ color: p.cover ? "#fff" : p.art.fg }}>{p.title}</span>;
            if (!shots.length) {
              return (
                <TLink key={p.slug} href={`/work/${p.slug}`} className="menu-card" onClick={close} tabIndex={open ? 0 : -1}>
                  <span className="chip">Case study</span>
                  {visual}
                  {label}
                </TLink>
              );
            }
            return (
              <div key={p.slug} className="menu-card">
                <button type="button" className="menu-card-zoom" data-zoom-set={JSON.stringify(shots)} tabIndex={open ? 0 : -1} aria-label={`Preview ${p.title} images`}>
                  {visual}
                  <span className="pcard-count" aria-hidden="true">{shots.length > 1 ? `${shots.length} images` : "Preview"}</span>
                </button>
                <TLink href={`/work/${p.slug}`} className="chip menu-card-link" onClick={close} tabIndex={open ? 0 : -1}>Case study ↗</TLink>
                {label}
              </div>
            );
          })}
        </div>
        <nav className="menu-list" aria-label="Full">
          {menuLinks.filter((l) => !l.sub).map((l, i) => {
            const current = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <div key={l.href} className="menu-item">
                <TLink href={l.href} className="menu-main" aria-current={current ? "page" : undefined} onClick={close} tabIndex={open ? 0 : -1} style={{ overflow: "clip" }}>
                  <span style={{ display: "inline-flex", alignItems: "baseline", gap: ".6em" }}>
                    <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>{l.label}
                  </span>
                </TLink>
                {l.href === "/services" && (
                  <div className="menu-subs">
                    {menuLinks.filter((x) => x.sub).map((x) => (
                      <TLink key={x.href} href={x.href} className="sub" aria-current={pathname === x.href ? "page" : undefined} onClick={close} tabIndex={open ? 0 : -1}>
                        <span>{x.label}</span>
                      </TLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="menu-foot">
          {site.contact.phone && <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} tabIndex={open ? 0 : -1}>{site.contact.phone}</a>}
          {whatsappHref && <a href={whatsappHref} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>WhatsApp</a>}
          {site.contact.email && <a href={`mailto:${site.contact.email}`} tabIndex={open ? 0 : -1}>{site.contact.email}</a>}
          {site.social.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>{s.label}</a>)}
          <TLink href="/privacy" onClick={close} tabIndex={open ? 0 : -1}>Privacy</TLink>
        </div>
      </div>
    </>
  );
}
