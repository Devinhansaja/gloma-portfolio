import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { services, publishedProjects, managedPages, hasSocial } from "@/lib/content";
import { MediaView } from "@/components/MediaView";
import { PageHead } from "@/components/PageHead";
import { MediaReveal } from "@/components/anim/MediaReveal";
import { ProjectArt } from "@/components/ProjectArt";
import { Reveal } from "@/components/anim/Reveal";
import { Stagger } from "@/components/anim/Stagger";
import { ProjectCard } from "@/components/ProjectCard";
import { Button } from "@/components/ui/Button";
import { TLink } from "@/components/PageTransition";
import { Arrow } from "@/components/ui/Arrow";

type Params = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return services.map((s) => ({ slug: s.slug })); }
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  return s ? { title: s.title, description: s.short, alternates: { canonical: `/services/${s.slug}` } } : {};
}

const related: Record<string, string[]> = {
  "digital-strategy": ["onlinex", "bizonline"],
  "branding-creative": ["russels-dimbula", "russels-catering"],
  "website-development": ["bizonline", "smarttime"],
  "software-product-development": ["onlinex", "smarttime"],
  "ai-automation": ["onlinex", "bizonline"],
  "digital-marketing": ["russels-dimbula", "russels-catering"],
};

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const i = services.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = services[i];
  const next = services[(i + 1) % services.length];
  const work = publishedProjects.filter((p) => related[s.slug]?.includes(p.slug));
  return (
    <>
      <PageHead eyebrow={`Service ${s.no}`} title={s.title} lead={s.intro} />
      <div className="wrap"><MediaReveal dir="center" style={{ aspectRatio: "21/9" }}><ProjectArt art={s.art} /></MediaReveal></div>
      <section className="wrap section two-col">
        <p className="eyebrow">Capabilities</p>
        <Stagger as="ul" className="values" y={24}>
          {s.items.map((it, n) => <li key={it}><span className="mono t-muted">{String(n + 1).padStart(2, "0")}</span><h3>{it}</h3></li>)}
        </Stagger>
      </section>
      <section className="wrap section" style={{ paddingTop: 0 }}>
        <Reveal as="h2" className="t-h2" style={{ marginBottom: "2.5rem" }}>How we work</Reveal>
        <Stagger className="steps">
          {s.approach.map((a, n) => (
            <div key={a.title} className="step"><span className="mono">Step {n + 1}</span><div><h3>{a.title}</h3><p style={{ marginTop: ".75rem" }}>{a.body}</p></div></div>
          ))}
        </Stagger>
      </section>
      {hasSocial && (s.slug === "digital-marketing" || s.slug === "branding-creative") && (
        <section className="wrap section" style={{ paddingTop: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "1.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
            <Reveal as="h2" className="t-h2">Facebook pages we manage</Reveal>
            <TLink href="/social" label="Social media" className="pill-line">See all pages ↗</TLink>
          </div>
          <ul className="social-home-grid">
            {managedPages.filter((m) => m.posts.length).map(({ project: p, posts }) => (
              <li key={p.slug}>
                <div className="cs-social-item"><MediaView media={posts[0]} sizes="(max-width: 900px) 60vw, 22vw" /></div>
                <TLink href={`/social#${p.slug}`} label="Social media" className="social-home-name">{p.title}</TLink>
              </li>
            ))}
          </ul>
        </section>
      )}
      {work.length > 0 && (
        <section className="wrap section" style={{ paddingTop: 0 }}>
          <Reveal as="h2" className="t-h2" style={{ marginBottom: "2.5rem" }}>Related work</Reveal>
          <div className="work-grid">{work.map((p, n) => <ProjectCard key={p.slug} p={p} className={n ? "span-5" : "span-7"} ar={n ? "4/5" : "4/3"} />)}</div>
        </section>
      )}
      <section className="wrap section" style={{ paddingTop: 0, display: "flex", justifyContent: "space-between", gap: "2rem", flexWrap: "wrap", alignItems: "end" }}>
        <TLink href={`/services/${next.slug}`} label={next.title} className="cs-next" style={{ borderTop: 0, padding: 0, margin: 0 }}>
          <p className="eyebrow" style={{ marginBottom: "1rem" }}>Next service</p>
          <span className="t-h1" style={{ display: "flex", gap: ".2em", alignItems: "center" }}>{next.title} <Arrow /></span>
        </TLink>
        <Button href="/contact" size="lg">Discuss {s.title.toLowerCase()}</Button>
      </section>
    </>
  );
}
