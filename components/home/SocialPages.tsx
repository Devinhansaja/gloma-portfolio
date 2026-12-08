import { managedPages } from "@/lib/content";
import { MediaView } from "../MediaView";
import { Reveal } from "../anim/Reveal";
import { TLink } from "../PageTransition";

/** Home: the top reel from each Facebook page Gloma manages; they play muted as they come on screen. */
export function SocialPages() {
  const top = managedPages.filter((m) => m.posts.length).map((m) => ({ project: m.project, media: m.posts[0] }));
  if (!top.length) return null;
  return (
    <section className="sites social-home" aria-labelledby="social-title">
      <div className="wrap">
        <div className="sites-head">
          <div>
            <p className="show-eyebrow">Social media management</p>
            <Reveal as="h2" id="social-title" className="serif-lg">Facebook pages we <em>manage.</em></Reveal>
          </div>
          <div>
            <p>Reels and posts we plan, film and publish every week, playing straight from each page on Facebook.</p>
            <TLink href="/social" label="Social media" className="pill-dark" style={{ marginTop: "1.2rem" }}>See all pages ↗</TLink>
          </div>
        </div>
        <ul className="social-home-grid">
          {top.map(({ project: p, media }) => (
            <li key={p.slug}>
              <div className="cs-social-item"><MediaView media={media} sizes="(max-width: 900px) 60vw, 22vw" /></div>
              <TLink href={`/social#${p.slug}`} label="Social media" className="social-home-name">{p.title}</TLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
