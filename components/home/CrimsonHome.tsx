"use client";
/*
 * Home page sections in the "Crimson Reach" layout, recoloured in Gloma gold.
 * Layout and scroll choreography adapted from the Crimson Reach Template by
 * Kedhareswer Naidu (MIT licence, https://kedhar.pages.dev). All copy, numbers,
 * logos and pictures here are Gloma's own: nothing is invented.
 *
 * One rAF-throttled scroll listener writes transforms straight to the DOM:
 * the manifesto inks in word by word, a branch picture splits into three
 * panels that flip into "journey" cards, the "Featured Work" title shrinks
 * onto a carousel, counters roll in, and the closing card grows into place.
 */
import * as React from "react";
import { site, whatsappHref } from "@/lib/site";
import { clientLogos, managedPages, projects, websites } from "@/lib/content";
import { ServiceRows } from "@/components/ServiceRows";
import { TLink } from "@/components/PageTransition";

// #region motion (pure helpers)
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const wordLevel = (i: number, n: number, r: number) => clamp(r * (n + 4) - i, 0, 1);
const loopOffset = (i: number, active: number, n: number) => {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
};

/** the wide picture cuts into three panels, each flips into a card, then they fan out */
function journeyFrame(p: number, w: number, h: number, reduced: boolean) {
  const phone = w < 760;
  const F = phone ? w * 0.92 : Math.min(1100, w * 0.78);
  const H0 = phone ? Math.min(h * 0.36, F * 0.62) : Math.min(520, h * 0.6);
  const Hs = phone ? H0 : Math.min(464, h * 0.53);
  const g = phone ? 8 : 36;
  const cw = phone ? Math.min(w * 0.46, 210) : (F - 2 * g) / 3;
  const ch = phone ? cw * 1.41 : Hs;
  const fan = phone ? w * 0.27 : cw * 0.98;
  const split = reduced ? 1 : easeInOut(seg(p, 0.26, 0.4));
  const tilt = reduced ? 1 : easeInOut(seg(p, 0.6, 0.76));
  const panels = [0, 1, 2].map((i) => {
    const flip = reduced ? 1 : easeInOut(seg(p, 0.43 + i * 0.03, 0.62 + i * 0.03));
    const gap = g * split;
    const pw = (F - 2 * gap) / 3;
    const pwF = mix(pw, cw, flip);
    const phF = mix(mix(H0, Hs, split), ch, flip);
    const x = mix((i - 1) * (pw + gap), (i - 1) * fan, flip) * (1 + 0.04 * tilt);
    return {
      x, y: [26, 0, 12][i] * tilt * (phone ? 0.6 : 1), w: pwF, h: phF,
      ry: 180 * flip, rz: [-12, 0, 8][i] * tilt, cut: split,
      bgX: -(i * (F / 3) + (F / 3 - pwF) / 2),
    };
  });
  return { F, H0, panels, titleO: reduced ? 1 : mix(0.3, 1, seg(p, 0.2, 0.4)) };
}

function featuredFrame(p: number, big: number, reduced: boolean) {
  const t = reduced ? 1 : easeInOut(seg(p, 0.46, 0.84));
  const c = reduced ? 1 : easeOut(seg(p, 0.6, 0.94));
  return { scale: mix(big, 1, t), lift: 1 - t, carY: 1 - c, carO: c, subO: reduced ? 1 : seg(p, 0.8, 0.94) };
}
// #endregion

const MANIFESTO =
  "We bring strategy, brand, websites, software and AI together under one roof, so the work your customers never see turns into results everyone can measure.";

const JOURNEY = [
  { tone: "silver", title: "Starting\nfrom zero", body: "A new business, product or idea that needs a brand, a website and a plan from the very first sketch." },
  { tone: "gold", title: "Ready to\nscale up", body: "You have customers. Now the brand, the systems and the marketing need to keep pace with the growth." },
  { tone: "dark", title: "Need it\ndone fast", body: "You know exactly what you need, a site, a campaign or an automation, and want it built and launched quickly." },
];

/** Real numbers only: counted from the site's own data and the Meta Ads lifetime report. */
const STATS = [
  { n: websites.length, suffix: "", label: "Websites live", body: "Marketplaces, export businesses, schools and fintech platforms, built and launched by our team." },
  { n: managedPages.length, suffix: "", label: "Brand pages we run", body: "Facebook pages we plan, film, post and advertise for, every week." },
  { n: 2, suffix: "M+", label: "People reached with our ads", body: "Unique people reached by the Meta campaigns we run for clients, lifetime results from Ads Manager." },
];

const logoList = Object.entries(clientLogos).map(([slug, l]) => ({ ...l, name: projects.find((p) => p.slug === slug)?.title ?? slug }));

function Roll({ children }: { children: React.ReactNode }) {
  return (
    <span className="cr-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

function Laurel({ flip }: { flip?: boolean }) {
  return (
    <svg className="cr-laurel" viewBox="0 0 20 44" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M15 42C6 36 3 24 7 3" fill="none" stroke="currentColor" strokeWidth="1.2" />
      {[8, 15, 22, 29, 36].map((y, k) => (
        <ellipse key={k} cx={y > 30 ? 9 + (y - 30) / 3 : 5.6 + k * 0.2} cy={y} rx="3.2" ry="1.4" fill="currentColor" transform={`rotate(-38 ${6 + k * 0.4} ${y})`} />
      ))}
    </svg>
  );
}

function JIcon({ kind }: { kind: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className="cr-jicon" viewBox="0 0 24 24" aria-hidden="true">
      {kind === "silver" && <path {...p} d="M12 21V9m0 0c0-3 2-5 5-6-0 3-2 5-5 6zm0 3C12 9 10 7 7 6c0 3 2 5 5 6z" />}
      {kind === "gold" && <path {...p} d="M3 17l6-6 4 4 8-8M15 7h6v6" />}
      {kind === "dark" && <path {...p} d="M13 2L4 14h7l-1 8 9-12h-7z" />}
    </svg>
  );
}

function Odometer({ value, digits }: { value: number; digits: number }) {
  const s = String(value).padStart(digits, "0");
  return (
    <span className="cr-odo" aria-hidden="true">
      {s.split("").map((d, i) => (
        <span key={i} className="cr-odo-col">
          <span style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {"0123456789".split("").map((k) => <span key={k}>{k}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

/** `children` is shown between the featured work and the contact section. */
export function CrimsonHome({ children }: { children?: React.ReactNode }) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [work, setWork] = React.useState(0);
  const [counts, setCounts] = React.useState(STATS.map(() => 0));
  const [copied, setCopied] = React.useState(false);
  const words = React.useMemo(() => MANIFESTO.split(" "), []);
  const nW = websites.length;

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = (s: string) => root.querySelector(s) as HTMLElement | null;
    const $$ = (s: string) => Array.from(root.querySelectorAll(s)) as HTMLElement[];
    const manifesto = $(".cr-manifesto"), wordEls = $$(".cr-word");
    const journey = $(".cr-journey"), jtitle = $(".cr-jtitle"), panels = $$(".cr-panel"), fronts = $$(".cr-front"), flips = $$(".cr-flip");
    const feat = $(".cr-feat"), ftitle = $(".cr-ftitle"), fcar = $(".cr-fcar"), fsub = $(".cr-fsub");
    const contact = $(".cr-contact"), cta = $(".cr-cta"), ctaMedia = $(".cr-cta-media"), ctaText = $(".cr-cta-text");
    let raf = 0;
    let last = "";
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      const vw = root.clientWidth;
      if (manifesto) {
        const r = manifesto.getBoundingClientRect();
        const rev = reduced ? 1 : clamp((vh * 0.25 - r.top) / (r.height - vh * 0.6));
        wordEls.forEach((w, i) => (w.style.opacity = String(0.22 + 0.78 * wordLevel(i, wordEls.length, rev))));
      }
      if (journey) {
        const r = journey.getBoundingClientRect();
        const f = journeyFrame(-r.top / (r.height - vh), vw, vh, reduced);
        if (jtitle) jtitle.style.opacity = String(f.titleO);
        f.panels.forEach((q, i) => {
          const el = panels[i];
          if (!el) return;
          el.style.width = q.w + (q.cut < 0.02 ? 1 : 0) + "px";
          el.style.height = q.h + "px";
          el.style.transform = `translate(${q.x - q.w / 2}px,${q.y - q.h / 2}px) rotate(${q.rz}deg)`;
          if (flips[i]) flips[i].style.transform = `rotateY(${q.ry}deg)`;
          const fr = fronts[i];
          if (fr) {
            fr.style.backgroundSize = `${f.F}px ${f.H0}px`;
            fr.style.backgroundPosition = `${q.bgX}px 50%`;
            const rr = 10 * q.cut + "px";
            fr.style.borderRadius = i === 0 ? `10px ${rr} ${rr} 10px` : i === 2 ? `${rr} 10px 10px ${rr}` : rr;
          }
        });
      }
      if (feat && ftitle && fcar) {
        const r = feat.getBoundingClientRect();
        const f = featuredFrame(-r.top / (r.height - vh), vw < 760 ? 1.7 : 3.3, reduced);
        ftitle.style.transform = `translateY(${f.lift * (vh * 0.5 - 130)}px) scale(${f.scale})`;
        fcar.style.transform = `translateY(${f.carY * vh * 0.6}px)`;
        fcar.style.opacity = String(f.carO);
        if (fsub) fsub.style.opacity = String(f.subO);
      }
      if (contact) {
        const r = contact.getBoundingClientRect();
        const p = reduced ? 1 : clamp((vh - r.top) / (vh * 0.9));
        const next = STATS.map((s) => Math.round(s.n * easeOut(p)));
        const key = next.join(",") + (p > 0.35 ? "t" : "");
        if (key !== last) {
          last = key;
          setCounts(next);
          contact.classList.toggle("cr-in", p > 0.35);
        }
      }
      if (cta && ctaMedia && ctaText) {
        const r = cta.getBoundingClientRect();
        const p = reduced ? 1 : easeOut(clamp((vh - r.top) / (vh * 0.85)));
        cta.style.transform = `scale(${mix(0.9, 1, p)})`;
        cta.style.borderRadius = mix(40, 16, p) + "px";
        ctaMedia.style.transform = `scale(${mix(1.18, 1, p)})`;
        ctaText.style.filter = `blur(${mix(14, 0, seg(p, 0.35, 1))}px)`;
        ctaText.style.opacity = String(seg(p, 0.3, 0.9));
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  // play the closing card's reel only while it is on screen
  React.useEffect(() => {
    const v = rootRef.current?.querySelector<HTMLVideoElement>(".cr-cta-media");
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.1 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const email = site.contact.email;
  const copy = () => {
    navigator.clipboard?.writeText(email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div ref={rootRef} className="cr-root" data-header-tone="light">
      {/* manifesto */}
      <section className="cr-manifesto cr-dots" aria-label="About Gloma">
        <div className="cr-mstage">
          <p className="cr-mtext" aria-label={MANIFESTO}>
            {words.map((w, i) => (
              <span key={i} className="cr-word" aria-hidden="true">{w} </span>
            ))}
          </p>
          <div className="cr-trust">
            <div className="cr-badge">
              <Laurel />
              <span>Brands we<br />work with</span>
              <Laurel flip />
            </div>
            <div className="cr-marquee">
              <div className="cr-mtrack">
                {[0, 1].map((k) => (
                  <div key={k} className="cr-mset" aria-hidden={k === 1 || undefined}>
                    {[...logoList, ...logoList].map((l, i) => (
                      <span key={i} className="cr-mlogo">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={l.src} alt={k === 0 && i < logoList.length ? l.name : ""} className={l.round ? "is-round" : undefined} loading="lazy" />
                        <span>{l.name}</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* journey */}
      <section className="cr-journey cr-dots" aria-labelledby="cr-jtitle">
        <div className="cr-jstage">
          <h2 id="cr-jtitle" className="cr-h2 cr-jtitle"><em>Where</em> is your business today?</h2>
          <div className="cr-jcards">
            {JOURNEY.map((c, i) => (
              <div key={i} className="cr-panel">
                <div className="cr-flip">
                  <div className="cr-face cr-front" style={{ backgroundImage: "url(/media/hero/branch-bloom.webp)" }} />
                  <div className={`cr-face cr-back cr-tone-${c.tone}`}>
                    <div className="cr-back-in">
                      <JIcon kind={c.tone} />
                      <h3>{c.title}</h3>
                      <p>{c.body}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* services */}
      <section className="cr-services" aria-labelledby="cr-stitle">
        <header className="cr-head">
          <h2 id="cr-stitle" className="cr-h2 cr-h2-lg"><em>With</em> our services</h2>
          <p>One team for every stage of growth</p>
        </header>
        <ServiceRows />
        <TLink href="/contact" className="cr-btn cr-vision"><Roll>Start your project with us</Roll></TLink>
      </section>

      {/* featured work */}
      <section className="cr-feat" aria-labelledby="cr-ftitle">
        <div className="cr-fstage">
          <div className="cr-fhead">
            <h2 id="cr-ftitle" className="cr-ftitle"><em>Featured</em> Work</h2>
            <p className="cr-fsub">Websites we built, live and working for their owners</p>
          </div>
          <div className="cr-fcar">
            <div className="cr-ftrack">
              {websites.map((w, i) => {
                const d = loopOffset(i, work, nW);
                const center = d === 0;
                return (
                  <article
                    key={w.slug}
                    className="cr-work"
                    data-d={Math.abs(d) > 1 ? "far" : center ? "c" : "s"}
                    style={{ "--d": d } as React.CSSProperties}
                    aria-hidden={!center || undefined}
                    onClick={() => !center && setWork((((work + d) % nW) + nW) % nW)}
                  >
                    {center ? (
                      <a className="cr-work-img" href={w.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${w.name} website in a new tab`} data-cursor="Visit">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={w.image} alt={`${w.name} home page`} loading="lazy" width={1520} height={735} />
                        <span className="cr-visit" aria-hidden="true">Visit site ↗</span>
                      </a>
                    ) : (
                      <div className="cr-work-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={w.image} alt={`${w.name} home page`} loading="lazy" width={1520} height={735} />
                      </div>
                    )}
                    <h3>
                      {center ? <a href={w.url} target="_blank" rel="noopener noreferrer">{w.name}</a> : w.name}
                      <span> · {w.description}</span>
                    </h3>
                    <div className="cr-tags">
                      <span>{w.category}</span>
                      {center && <a className="cr-tag-link" href={w.url} target="_blank" rel="noopener noreferrer" tabIndex={-1}>{w.url.replace(/^https?:\/\//, "").replace(/\/$/, "")} ↗</a>}
                      {center && <TLink className="cr-tag-link" href={`/websites/${w.slug}`}>Project details</TLink>}
                    </div>
                  </article>
                );
              })}
              <button type="button" className="cr-arrow cr-prev" aria-label="Previous website" onClick={() => setWork((work - 1 + nW) % nW)}>←</button>
              <button type="button" className="cr-arrow cr-next" aria-label="Next website" onClick={() => setWork((work + 1) % nW)}>→</button>
            </div>
          </div>
        </div>
      </section>

      {children}

      {/* contact + numbers */}
      <section className="cr-contact" aria-labelledby="cr-ctitle">
        <header className="cr-head">
          <h2 id="cr-ctitle" className="cr-h2 cr-h2-lg"><em>Get</em> in touch</h2>
          <p>Tell us where you want your business to go</p>
        </header>
        <div className="cr-cgrid">
          <div className="cr-people">
            <div className="cr-person">
              <span className="cr-avatar cr-avatar-k">G.</span>
              <h3>Write<br />to us</h3>
              <p>Projects, quotes &amp; questions</p>
              <div className="cr-plinks">
                <a href={`mailto:${email}`}>✉ Email</a>
                <button type="button" onClick={copy}>{copied ? "✓ Copied" : "⧉ Copy"}</button>
              </div>
            </div>
            <div className="cr-person">
              <span className="cr-avatar cr-avatar-k">☏</span>
              <h3>Call or<br />chat</h3>
              <p>{site.contact.phone}</p>
              <div className="cr-plinks">
                <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`}>☎ Call</a>
                {whatsappHref && <a href={whatsappHref} target="_blank" rel="noopener noreferrer">◍ WhatsApp</a>}
              </div>
            </div>
          </div>
          <div className="cr-stats">
            {STATS.map((s, i) => (
              <div key={s.label} className="cr-stat">
                <span className="cr-num" aria-label={`${s.n}${s.suffix}`}>
                  <Odometer value={counts[i]} digits={String(s.n).length} />
                  {s.suffix && <span aria-hidden="true">{s.suffix}</span>}
                </span>
                <div>
                  <h3>{s.label}</h3>
                  <p>{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* closing card */}
      <section className="cr-ctawrap" aria-labelledby="cr-ctatitle">
        <div className="cr-cta">
          <video className="cr-cta-media" src={site.showreel.preview} poster={site.showreel.poster} muted loop playsInline preload="none" aria-hidden="true" />
          <span className="cr-cta-tint" />
          <div className="cr-cta-text">
            <p>Your brand, in the light</p>
            <h2 id="cr-ctatitle">Let&rsquo;s <em>grow</em> yours</h2>
            <TLink href="/contact" className="cr-btn"><Roll>Start a project</Roll></TLink>
          </div>
        </div>
      </section>
    </div>
  );
}
