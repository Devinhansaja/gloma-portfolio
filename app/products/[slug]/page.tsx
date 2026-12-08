import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products } from "@/lib/content";
import { PageHead } from "@/components/PageHead";
import { MediaReveal } from "@/components/anim/MediaReveal";
import { ProjectArt } from "@/components/ProjectArt";
import { Stagger } from "@/components/anim/Stagger";
import { Button } from "@/components/ui/Button";

type Params = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return products.map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.description, alternates: { canonical: `/products/${p.slug}` } } : {};
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <>
      <PageHead eyebrow={[p.kind ?? "Product", p.status].filter(Boolean).join(" · ")} title={p.name} lead={p.tagline} />
      <div className="wrap">
        {p.image ? (
          <MediaReveal dir="center" className="prod-shot" parallax={0}>
            <div className="site-bar"><span className="site-dots" aria-hidden="true"><i /><i /><i /></span><span className="site-url">{p.url?.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} data-zoom={p.image} data-cursor="View" alt={`${p.name} home page`} width={1520} height={735} />
          </MediaReveal>
        ) : (
          <MediaReveal dir="center" style={{ aspectRatio: "16/8" }}><ProjectArt art={p.art} sub={p.tagline} /></MediaReveal>
        )}
      </div>
      <section className="wrap section two-col">
        <p className="eyebrow">Overview</p>
        <div><p className="t-lead">{p.description}</p></div>
      </section>
      <section className="wrap section two-col" style={{ paddingTop: 0 }}>
        <p className="eyebrow">Key features</p>
        <Stagger as="ul" className="values" y={24}>
          {p.features.map((f, n) => <li key={f}><span className="mono t-muted">{String(n + 1).padStart(2, "0")}</span><h3>{f}</h3></li>)}
        </Stagger>
      </section>
      <section className="wrap section" style={{ paddingTop: 0, display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
        {p.url && <Button href={p.url} external size="lg">Visit {p.name}</Button>}
        {p.projectSlug && <Button href={`/work/${p.projectSlug}`} variant="ghost" size="lg">Read the case study</Button>}
        <Button href="/contact" variant={p.url ? "ghost" : "solid"} size="lg">Talk to us about {p.name}</Button>
      </section>
    </>
  );
}
