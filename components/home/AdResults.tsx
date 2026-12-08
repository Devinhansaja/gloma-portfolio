"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { adResults as d, adCreatives } from "@/lib/content";
import { Reveal } from "../anim/Reveal";

const fmt = (n: number) => n.toLocaleString("en-US");
const money = (n: number) => `${d.currency} ${n.toFixed(2)}`;
const Thumb = ({ name }: { name: string }) => {
  const src = adCreatives[name];
  return src
    ? <img className="ads-thumb" src={src} alt={`${name} ad creative`} data-zoom={src} data-cursor="View" loading="lazy" />
    : <span className="ads-thumb is-empty" aria-hidden="true" />;
};

/**
 * Meta ad results: six headline totals that count up, two ranked bar tables
 * (reach, conversations) whose bars grow in, and three highlight cards.
 * Every figure comes from `adResults` in content.ts, sourced from Ads Manager.
 */
export function AdResults() {
  const root = useRef<HTMLElement>(null);
  const maxReach = Math.max(...d.byReach.map((r) => r.reach));
  const maxConv = Math.max(...d.byConversations.map((r) => r.conversations));

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const timers: number[] = [];
    // play a paused tween when its trigger scrolls in; force-finish it shortly after in case frames are throttled
    const onEnter = (tw: gsap.core.Animation, trigger: Element | string, start = "top 85%") =>
      ScrollTrigger.create({
        trigger, start, once: true,
        onEnter: () => { tw.play(); timers.push(window.setTimeout(() => { if (tw.progress() < 1) tw.progress(1); }, (tw.totalDuration() + 1.5) * 1000)); },
      });
    const ctx = gsap.context(() => {
      // count-up on the headline totals, formatted like the final figure
      el.querySelectorAll<HTMLElement>("[data-count]").forEach((n) => {
        const target = Number(n.dataset.count);
        const final = n.textContent ?? "";
        const decimals = final.match(/\.(\d+)/)?.[1].length ?? 0;
        const unit = final.match(/[KM]$/)?.[0] ?? "";
        const prefix = final.match(/^[A-Z]+\s/)?.[0] ?? "";
        const scale = unit === "M" ? 1e6 : unit === "K" ? 1e3 : 1;
        const o = { v: 0 };
        const tw = gsap.to(o, {
          v: target / scale, duration: 1.8, ease: "power3.out", paused: true,
          onUpdate: () => { n.textContent = `${prefix}${o.v.toFixed(decimals)}${unit}`; },
          onComplete: () => { n.textContent = final; },
        });
        onEnter(tw, n, "top 90%");
      });
      onEnter(gsap.from(".ads-stat", { y: 40, opacity: 0, duration: 0.9, stagger: 0.07, ease: "gloma.out", paused: true }), ".ads-stats");
      el.querySelectorAll<HTMLElement>(".ads-table").forEach((t) => {
        onEnter(gsap.from(t.querySelectorAll(".ads-bar i"), { scaleX: 0, duration: 1.2, stagger: 0.08, ease: "gloma.inOut", paused: true }), t, "top 80%");
      });
      onEnter(gsap.from(".ads-hl", { y: 50, opacity: 0, duration: 0.9, stagger: 0.1, ease: "gloma.out", paused: true }), ".ads-hls");
    }, el);
    return () => { timers.forEach(clearTimeout); ctx.revert(); };
  }, []);

  return (
    <section ref={root} className="ads" aria-labelledby="ads-title" data-zoom-group>
      <div className="wrap">
        <div className="ads-head">
          <div>
            <p className="show-eyebrow">Meta ads results</p>
            <Reveal as="h2" id="ads-title" className="serif-lg">2 million+ people <em>reached.</em></Reveal>
          </div>
          <p>Lifetime performance of the Facebook &amp; Instagram campaigns we run for our clients, straight from {d.platform}.</p>
        </div>

        <ul className="ads-stats">
          {d.totals.map((t) => (
            <li key={t.label} className={`ads-stat ${t.accent ? "is-accent" : ""}`}>
              <p className="ads-stat-label">{t.label}</p>
              <p className="ads-stat-value"><span data-count={t.value}>{t.short}</span></p>
              <p className="ads-stat-note">{t.money ? `${d.currency} ${fmt(t.value)}` : fmt(t.value)} {t.note}</p>
            </li>
          ))}
        </ul>

        <div className="ads-tables">
          <figure className="ads-table">
            <figcaption>
              <h3>Top campaigns by reach</h3>
              <p>Unique people who saw each campaign</p>
            </figcaption>
            <table>
              <thead><tr><th scope="col">Campaign</th><th scope="col">People reached</th><th scope="col" className="num">Impressions</th></tr></thead>
              <tbody>
                {d.byReach.map((r) => (
                  <tr key={r.name}>
                    <th scope="row"><span className="ads-camp"><Thumb name={r.name} /><span><span className="ads-name">{r.name}</span><span className="ads-obj">{r.objective}</span></span></span></th>
                    <td><span className="ads-bar"><i style={{ width: `${(r.reach / maxReach) * 100}%` }} /><b>{fmt(r.reach)}</b></span></td>
                    <td className="num">{fmt(r.impressions)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>

          <figure className="ads-table">
            <figcaption>
              <h3>Top campaigns by results</h3>
              <p>Messaging conversations started by customers</p>
            </figcaption>
            <table>
              <thead><tr><th scope="col">Campaign</th><th scope="col">Conversations</th><th scope="col" className="num">Cost each</th></tr></thead>
              <tbody>
                {d.byConversations.map((r) => (
                  <tr key={r.name}>
                    <th scope="row"><span className="ads-camp"><Thumb name={r.name} /><span><span className="ads-name">{r.name}</span><span className="ads-obj">{r.objective}</span></span></span></th>
                    <td><span className="ads-bar"><i style={{ width: `${(r.conversations / maxConv) * 100}%` }} /><b>{fmt(r.conversations)}</b></span></td>
                    <td className="num">{money(r.costPer)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        </div>

        <ul className="ads-hls">
          {d.highlights.map((h) => (
            <li key={h.tag} className="ads-hl">
              <p className="ads-hl-tag">{h.tag}</p>
              {adCreatives[h.name] && (
                <img className="ads-hl-img" src={adCreatives[h.name]} alt={`${h.name} ad creative`} data-zoom={adCreatives[h.name]} data-cursor="View" loading="lazy" />
              )}
              <div className="ads-hl-body">
                <h3>{h.name}</h3>
                <p className="ads-obj">{h.objective} campaign</p>
                <p className="ads-hl-value">{h.value}</p>
                <p className="ads-hl-unit">{h.unit}</p>
                <dl>
                  {h.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
              </div>
            </li>
          ))}
        </ul>

        <p className="ads-source">Source: {d.platform}, {d.scope.toLowerCase()} · Data as of {d.asOf} · Amounts in {d.currency}</p>
      </div>
    </section>
  );
}
