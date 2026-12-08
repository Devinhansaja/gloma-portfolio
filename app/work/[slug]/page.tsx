import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedProjects } from "@/lib/content";
import { Reveal } from "@/components/anim/Reveal";
import { Stagger } from "@/components/anim/Stagger";
import { MediaReveal } from "@/components/anim/MediaReveal";
import { MediaView } from "@/components/MediaView";
import { ProjectArt } from "@/components/ProjectArt";
import { CaseToc } from "@/components/CaseToc";
import { TLink } from "@/components/PageTransition";
import { Arrow } from "@/components/ui/Arrow";
import { CampaignList } from "@/components/CampaignList";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = publishedProjects.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${p.title} — Case study`, description: p.summary, alternates: { canonical: `/work/${p.slug}` }, openGraph: { title: p.title, description: p.summary } };
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const idx = publishedProjects.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const p = publishedProjects[idx];
  const next = publishedProjects[(idx + 1) % publishedProjects.length];
  const toc = [{ id: "intro", title: "Introduction" }, ...p.sections.map((s) => ({ id: s.id, title: s.title })), ...(p.gallery?.length ? [{ id: "featured", title: "Featured work" }] : []), ...(p.results.length ? [{ id: "results", title: "Results" }] : []), ...(p.campaigns?.length ? [{ id: "campaigns", title: "Ad campaigns" }] : [])];

  return (
    <article className="wrap">
      <div className="cs">
        <aside className="cs-side">
          <div className="cs-side-in">
            <div>
              <Reveal as="p" mode="chars" trigger="load" className="eyebrow">Case study</Reveal>
              <Reveal as="h1" mode="lines" trigger="load" delay={0.05}>{p.title}</Reveal>
              <Reveal as="p" mode="lines" trigger="load" delay={0.15} className="sum">{p.summary}</Reveal>
              <Stagger className="chips" load y={16}>{p.categories.map((c) => <span key={c} className="chip">{c}</span>)}</Stagger>
            </div>
            <CaseToc items={toc} />
            <div className="cs-meta mono">
              <div><span className="t-muted">Industry</span><span>{p.industry}</span></div>
              {p.year && <div><span className="t-muted">Year</span><span>{p.year}</span></div>}
              <div><span className="t-muted">Services</span><span style={{ textAlign: "right" }}>{p.categories.length}</span></div>
              {p.liveUrl && <div><a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="ulink">See live website</a><Arrow dir="ne" /></div>}
            </div>
          </div>
        </aside>

        <div className="cs-main" data-zoom-group>
          <MediaReveal className="cs-hero" dir="center" parallax={5} label={`${p.title} key visual`}>
            {p.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="cover-shot" src={p.cover} alt={`${p.title} website`} data-zoom={p.cover} data-cursor="View" />
            ) : (
              <ProjectArt art={p.art} sub={p.categories.join(" · ")} />
            )}
          </MediaReveal>

          <section id="intro" className="cs-block">
            <p className="eyebrow lbl">Introduction</p>
            <Reveal as="p" className="txt">{p.intro}</Reveal>
          </section>

          {p.sections.map((s) => (
            <section key={s.id} id={s.id}>
              <div className="cs-block">
                <p className="eyebrow lbl">{s.title}</p>
                <Reveal as="p" className="txt">{s.body}</Reveal>
              </div>
              {s.media && s.media.length === 1 && (
                <MediaReveal className="cs-wide" dir="up"><MediaView media={s.media[0]} /></MediaReveal>
              )}
              {s.media && s.media.length > 1 && (
                <div className="cs-media-row">
                  {s.media.map((m, i) => <MediaReveal key={i} dir={i ? "right" : "left"} delay={i * 0.1}><MediaView media={m} sizes="(max-width: 900px) 100vw, 35vw" /></MediaReveal>)}
                </div>
              )}
            </section>
          ))}

          {p.results.length > 0 && (
            <section id="results" className="cs-block">
              <p className="eyebrow lbl">Verified results</p>
              <div className="cs-results" style={{ gridColumn: "3 / -1" }}>
                {p.results.map((r) => <div key={r.label}><div className="t-h2">{r.value}</div><p className="t-muted">{r.label}</p></div>)}
              </div>
            </section>
          )}

          {p.gallery && p.gallery.length > 0 && (
            <section id="featured" className="cs-block">
              <p className="eyebrow lbl">Featured work</p>
              <div className={p.gallery.every((m) => m.type === "facebook") ? "cs-social" : "cs-gallery"} style={{ gridColumn: "3 / -1" }}>
                {p.gallery.map((m, i) => <div key={i} className="cs-social-item"><MediaView media={m} /></div>)}
              </div>
            </section>
          )}

          {p.campaigns && p.campaigns.length > 0 && (
            <section id="campaigns" className="cs-block">
              <p className="eyebrow lbl">Ad campaigns</p>
              <div style={{ gridColumn: "3 / -1" }}><CampaignList campaigns={p.campaigns} /></div>
            </section>
          )}

          {p.testimonial && (
            <blockquote className="cs-block" style={{ margin: 0 }}>
              <p className="eyebrow lbl">Client</p>
              <div className="txt"><p>&ldquo;{p.testimonial.quote}&rdquo;</p><footer className="mono t-muted" style={{ marginTop: "1.5rem" }}>{p.testimonial.name}, {p.testimonial.role}</footer></div>
            </blockquote>
          )}

          <TLink href={`/work/${next.slug}`} label={next.title} className="cs-next" data-cursor="Next">
            <p className="eyebrow" style={{ marginBottom: "1rem" }}>Next project</p>
            <span className="t-display">{next.title} <Arrow /></span>
          </TLink>
        </div>
      </div>
    </article>
  );
}
