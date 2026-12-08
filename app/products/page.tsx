import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { products } from "@/lib/content";
import { TLink } from "@/components/PageTransition";
import { MediaReveal } from "@/components/anim/MediaReveal";
import { ProjectArt } from "@/components/ProjectArt";
import { Reveal } from "@/components/anim/Reveal";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Products",
  description: "Gloma's own platforms: OnlineX e-commerce, the Bizonline.lk marketplace, Gloma Loan, education, AI automation and custom management systems.",
  alternates: { canonical: "/products" },
};

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function ProductsPage() {
  const live = products.filter((p) => p.status === "Live").length;
  return (
    <>
      <PageHead
        eyebrow="Products & ventures"
        title="Platforms we build, own and run."
        lead="Alongside client work, Gloma builds its own products. Each one is used by real businesses every day, and each one sharpens what we bring to client projects."
      >
        <nav className="prod-index" aria-label="Products on this page">
          {products.map((p) => (
            <a key={p.slug} href={`#${p.slug}`}>
              {p.status === "Live" && <i aria-hidden="true" />}
              {p.name}
            </a>
          ))}
        </nav>
      </PageHead>

      <section className="wrap prod-list" aria-label={`${products.length} products, ${live} live`}>
        {products.map((p, i) => (
          <article key={p.slug} id={p.slug} className={`prow ${i % 2 ? "prow--flip" : ""}`}>
            <MediaReveal dir={i % 2 ? "right" : "left"} className={`prow-media ${p.image ? "prow-media--shot" : ""}`} parallax={p.image || p.cover ? 0 : 8}>
              {p.image ? (
                <button type="button" className="prow-zoom" data-zoom-set={JSON.stringify(p.shots)} data-cursor="Preview" aria-label={`Preview ${p.name} images`}>
                  <div className="prow-browser">
                    <div className="site-bar"><span className="site-dots" aria-hidden="true"><i /><i /><i /></span><span className="site-url">{p.url ? host(p.url) : p.name}</span></div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={`${p.name} home page`} width={1520} height={735} loading={i < 2 ? "eager" : "lazy"} />
                  </div>
                  {p.shots && p.shots.length > 1 && <span className="pcard-count" aria-hidden="true">{p.shots.length} images</span>}
                </button>
              ) : p.cover && p.shots?.length ? (
                <button type="button" className="prow-zoom prow-art" data-zoom-set={JSON.stringify(p.shots)} data-cursor="Preview" aria-label={`Preview ${p.name} images`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="cover-shot" src={p.cover} alt="" loading="lazy" />
                  <span className="pcard-count" aria-hidden="true">{p.shots.length > 1 ? `${p.shots.length} images` : "Preview"}</span>
                </button>
              ) : (
                <div className="prow-art"><ProjectArt art={p.art} sub={p.tagline} /></div>
              )}
            </MediaReveal>

            <div className="prow-info">
              <p className="prow-meta">
                <span className="prow-num">{String(i + 1).padStart(2, "0")}</span>
                {p.kind && <span>{p.kind}</span>}
                {p.status && <span className={`prow-status prow-status--${p.status === "Live" ? "live" : "soon"}`}>{p.status}</span>}
              </p>
              <Reveal as="h2" mode="lines" className="prow-name">{p.name}</Reveal>
              <p className="prow-tag">{p.tagline}</p>
              <p className="prow-desc">{p.description}</p>
              <ul className="prow-feats">
                {p.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <div className="prow-actions">
                {p.url && <a className="pill-dark" href={p.url} target="_blank" rel="noopener noreferrer">Visit {host(p.url)} <span aria-hidden="true">↗</span></a>}
                <TLink className="pill-line" href={`/products/${p.slug}`} label={p.name}>Details</TLink>
                {p.projectSlug && <TLink className="pill-line" href={`/work/${p.projectSlug}`} label={`${p.name} case study`}>Case study</TLink>}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="wrap prod-cta">
        <Reveal as="h2" mode="lines" className="serif-lg">Have a product <em>in mind?</em></Reveal>
        <p>We take ideas from first sketch to a live platform, and keep running them after launch.</p>
        <Button href="/contact" size="lg">Build it with us</Button>
      </section>
    </>
  );
}
