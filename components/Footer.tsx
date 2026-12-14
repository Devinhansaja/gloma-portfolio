"use client";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { nav, site, whatsappHref } from "@/lib/site";
import { TLink } from "./PageTransition";
import { DotButton } from "./ui/DotButton";
import { Reveal } from "./anim/Reveal";
import { ChristmasCredit } from "./Christmas";

export function Footer() {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const word = el.querySelector(".fword");
      gsap.fromTo(word, { yPercent: 30, scale: 0.92, opacity: 0.2 }, { yPercent: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: word, start: "top bottom", end: "center center", scrub: 0.8 } });
      gsap.fromTo(".fglow", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: word, start: "top bottom", end: "center center", scrub: 0.8 } });
    }, el);
    return () => ctx.revert();
  }, []);

  // the home page ends on its own closing card, so the footer skips its call to action there
  const home = usePathname() === "/";
  const year = new Date().getFullYear();
  const c = site.contact;
  return (
    <footer ref={root} className={home ? "mfooter mfooter--home" : "mfooter"} data-header-tone="light">
      {!home && <div className="mfooter-cta">
        <div className="wrap mfooter-cta-inner">
          <Reveal as="h2" className="serif-xl balance">Let&apos;s build something <em>extraordinary.</em></Reveal>
          <p className="mfooter-lead">Tell us where you want your business to go. We&apos;ll come back with a clear next step.</p>
          <div className="mfooter-btns">
            <DotButton href="/contact" tone="light">Start a project</DotButton>
            {whatsappHref && <a className="mfooter-alt" href={whatsappHref} target="_blank" rel="noopener noreferrer">or message us on WhatsApp</a>}
            {!whatsappHref && c.phone && <a className="mfooter-alt" href={`tel:${c.phone.replace(/\s/g, "")}`}>or call {c.phone}</a>}
          </div>
        </div>
      </div>}

      <div className="mfooter-mark" aria-hidden="true">
        <div className="fglow" />
        <div className="fword">GLOMA<span className="fdot" /></div>
      </div>

      <div className="wrap mfooter-bottom">
        <nav aria-label="Footer" className="mfooter-links">
          {nav.map((n) => <TLink key={n.href} href={n.href} className="flink"><i aria-hidden="true" />{n.label}</TLink>)}
          <TLink href="/contact" className="flink"><i aria-hidden="true" />Contact</TLink>
        </nav>
        {(c.email || c.phone || c.address) && (
          <p className="mfooter-contact">
            {c.phone && <a className="ulink" href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>}
            {c.email && <a className="ulink" href={`mailto:${c.email}`}>{c.email}</a>}
            {c.address && (c.mapUrl ? <a className="ulink" href={c.mapUrl} target="_blank" rel="noopener noreferrer">{c.address}</a> : <span>{c.address}</span>)}
          </p>
        )}
        {site.social.length > 0 && (
          <p className="mfooter-contact">
            <span>Connect with us</span>
            {site.social.map((s) => <a key={s.href} className="ulink" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
          </p>
        )}
        <p className="mfooter-legal">
          <span>© {year} {site.legalName}. All rights reserved.</span>
          <TLink href="/privacy" className="ulink">Privacy policy</TLink>
        </p>
        <ChristmasCredit />
      </div>
    </footer>
  );
}
