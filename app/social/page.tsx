import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { MediaView } from "@/components/MediaView";
import { Reveal } from "@/components/anim/Reveal";
import { TLink } from "@/components/PageTransition";
import { Button } from "@/components/ui/Button";
import { clientLogos, hasSocial, managedPages } from "@/lib/content";

export const metadata: Metadata = {
  title: "Facebook pages we manage",
  description: "Facebook pages Gloma plans, films, designs and publishes for: reels and posts straight from each page.",
  alternates: { canonical: "/social" },
};

export default function SocialPage() {
  if (!hasSocial) notFound();
  return (
    <>
      <PageHead
        eyebrow="Social media management"
        title="Facebook pages we manage."
        lead="We plan, film, design and publish for these pages every week. The reels and posts below play straight from each page on Facebook, with view counts as Facebook reports them."
      >
        <nav className="prod-index" aria-label="Pages on this page">
          {managedPages.map(({ project: p }) => (
            <a key={p.slug} href={`#${p.slug}`}>{p.title}</a>
          ))}
        </nav>
      </PageHead>

      <div className="wrap social-pages">
        {managedPages.map(({ project: p, posts }) => {
          const logo = clientLogos[p.slug];
          const media = posts.length ? posts : (p.shots ?? []).slice(0, 1);
          return (
            <section key={p.slug} id={p.slug} className="social-page" aria-labelledby={`${p.slug}-name`}>
              <header className="social-head">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={`social-logo ${logo.round ? "is-round" : ""}`} src={logo.src} alt="" width={56} height={56} loading="lazy" />
                ) : (
                  <span className="social-logo social-initial" aria-hidden="true">{p.title.charAt(0)}</span>
                )}
                <div className="social-id">
                  <h2 id={`${p.slug}-name`} className="t-h3">{p.title}</h2>
                  <p className="mono t-muted">{p.industry} · {p.categories.join(" · ")}</p>
                </div>
                <p className="social-sum t-muted">{p.summary}</p>
                <TLink href={`/work/${p.slug}`} label={p.title} className="pill-line social-case">Case study ↗</TLink>
              </header>
              <div className="cs-social">
                {media.map((m, i) => (
                  <div key={i} className="cs-social-item"><MediaView media={m} sizes="(max-width: 900px) 60vw, 20vw" /></div>
                ))}
              </div>
              {!posts.length && <p className="social-note t-muted">This page&apos;s reels can&apos;t be embedded on other sites, so they play on Facebook only.</p>}
            </section>
          );
        })}
      </div>

      <section className="wrap section" style={{ display: "flex", justifyContent: "space-between", gap: "2rem", flexWrap: "wrap", alignItems: "end" }}>
        <Reveal as="h2" className="t-h2">Want your page to look like this?</Reveal>
        <Button href="/contact" size="lg">Talk to us about social</Button>
      </section>
    </>
  );
}
