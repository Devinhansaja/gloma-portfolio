import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles } from "@/lib/content";
import { MediaReveal } from "@/components/anim/MediaReveal";
import { ProjectArt } from "@/components/ProjectArt";
import { Reveal } from "@/components/anim/Reveal";
import { ArticleCard, fmtDate } from "@/components/ArticleCard";
import { site } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return articles.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  return a ? { title: a.title, description: a.excerpt, alternates: { canonical: `/insights/${a.slug}` }, openGraph: { type: "article", title: a.title, description: a.excerpt, publishedTime: a.date } } : {};
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  if (!a) notFound();
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: a.title, datePublished: a.date, author: { "@type": "Organization", name: site.name }, publisher: { "@type": "Organization", name: site.legalName } };
  return (
    <article>
      <header className="wrap page-head">
        <Reveal as="p" mode="chars" trigger="load" className="eyebrow" style={{ marginBottom: "1.5rem" }}>{`${a.category} · ${fmtDate(a.date)} · ${a.readTime}`}</Reveal>
        <Reveal as="h1" mode="lines" trigger="load" className="balance" style={{ maxWidth: "20ch" }}>{a.title}</Reveal>
        <Reveal as="p" mode="lines" trigger="load" delay={0.2} className="t-lead t-muted lead">{a.excerpt}</Reveal>
      </header>
      <div className="wrap"><MediaReveal dir="center" style={{ aspectRatio: "21/9" }}><ProjectArt art={a.art} /></MediaReveal></div>
      <div className="wrap section two-col">
        <p className="mono t-muted">By the Gloma team</p>
        <div className="prose">
          {a.body.map((b, i) => (
            <div key={i}>{b.h && <h2>{b.h}</h2>}<p>{b.p}</p></div>
          ))}
        </div>
      </div>
      {more.length > 0 && (
        <section className="wrap section" style={{ paddingTop: 0 }}>
          <p className="eyebrow" style={{ marginBottom: "2rem" }}>Keep reading</p>
          <div className="jgrid">{more.map((m) => <ArticleCard key={m.slug} a={m} />)}</div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
