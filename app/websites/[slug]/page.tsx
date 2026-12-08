import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { websites, publishedProjects } from "@/lib/content";
import { Reveal } from "@/components/anim/Reveal";
import { MediaReveal } from "@/components/anim/MediaReveal";
import { MediaView } from "@/components/MediaView";
import { TLink } from "@/components/PageTransition";
import { Arrow } from "@/components/ui/Arrow";

type Params = { params: Promise<{ slug: string }> };

const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

export function generateStaticParams() {
  return websites.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const w = websites.find((x) => x.slug === slug);
  if (!w) return {};
  return { title: `${w.name} — Website`, description: w.description, alternates: { canonical: `/websites/${w.slug}` }, openGraph: { title: w.name, description: w.description } };
}

/** One website we built: screenshot, what it is, what it was built to do, the live site and any linked case study. */
export default async function WebsitePage({ params }: Params) {
  const { slug } = await params;
  const idx = websites.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const w = websites[idx];
  const next = websites[(idx + 1) % websites.length];
  const project = publishedProjects.find((p) => p.slug === w.slug || (p.liveUrl && host(p.liveUrl) === host(w.url)));
  const shots = (project?.shots ?? []).filter((m) => m.type === "image" && m.src !== w.image);

  return (
    <article className="wrap">
      <div className="cs">
        <aside className="cs-side">
          <div className="cs-side-in">
            <div>
              <Reveal as="p" mode="chars" trigger="load" className="eyebrow">Website</Reveal>
              <Reveal as="h1" mode="lines" trigger="load" delay={0.05}>{w.name}</Reveal>
              <Reveal as="p" mode="lines" trigger="load" delay={0.15} className="sum">{w.description}</Reveal>
              <div className="chips"><span className="chip">{w.category}</span></div>
            </div>
            <div className="cs-meta mono">
              <div><span className="t-muted">Category</span><span style={{ textAlign: "right" }}>{w.category}</span></div>
              <div><span className="t-muted">Address</span><span>{host(w.url)}</span></div>
              <div><a href={w.url} target="_blank" rel="noopener noreferrer" className="ulink">Visit live website</a><Arrow dir="ne" /></div>
              {project && <div><TLink href={`/work/${project.slug}`} label={project.title} className="ulink">Read the case study</TLink><Arrow /></div>}
            </div>
          </div>
        </aside>

        <div className="cs-main" data-zoom-group>
          <MediaReveal className="ws-hero" dir="center" parallax={0} label={`${w.name} home page`}>
            <div className="site-browser">
              <div className="site-bar" aria-hidden="true">
                <span className="site-dots"><i /><i /><i /></span>
                <span className="site-url">{host(w.url)}</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ws-shot" src={w.image} alt={`${w.name} home page`} width={1520} height={735} data-zoom={w.image} data-cursor="View" />
            </div>
          </MediaReveal>

          <section className="cs-block">
            <p className="eyebrow lbl">What it is</p>
            <Reveal as="p" className="txt">{w.description}</Reveal>
          </section>

          <section className="cs-block">
            <p className="eyebrow lbl">Built to</p>
            <Reveal as="p" className="txt">{w.builtFor}</Reveal>
          </section>

          {shots.length > 0 && (
            <section className="cs-block">
              <p className="eyebrow lbl">More screens</p>
              <div className="cs-gallery" style={{ gridColumn: "3 / -1" }}>
                {shots.map((m, i) => <div key={i} className="cs-social-item"><MediaView media={m} /></div>)}
              </div>
            </section>
          )}

          {w.embeddable && (
            <section className="cs-block">
              <p className="eyebrow lbl">Live site</p>
              <div className="ws-live" style={{ gridColumn: "3 / -1" }}>
                <div className="site-bar">
                  <span className="site-dots" aria-hidden="true"><i /><i /><i /></span>
                  <span className="site-url">{host(w.url)}</span>
                </div>
                <iframe src={w.url} title={`${w.name} live website`} loading="lazy" referrerPolicy="no-referrer"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" />
              </div>
            </section>
          )}

          <div className="cs-block">
            <p className="eyebrow lbl">Visit</p>
            <div className="site-actions" style={{ gridColumn: "3 / -1" }}>
              <a className="pill-dark" href={w.url} target="_blank" rel="noopener noreferrer">Open {host(w.url)} <span aria-hidden="true">↗</span></a>
              <TLink href="/contact" label="Contact" className="pill-line">Want a site like this?</TLink>
            </div>
          </div>

          <TLink href={`/websites/${next.slug}`} label={next.name} className="cs-next" data-cursor="Next">
            <p className="eyebrow" style={{ marginBottom: "1rem" }}>Next website</p>
            <span className="t-display">{next.name} <Arrow /></span>
          </TLink>
        </div>
      </div>
    </article>
  );
}
