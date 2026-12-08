import type { Project } from "@/lib/content";
import { TLink } from "./PageTransition";
import { MediaReveal } from "./anim/MediaReveal";
import { ProjectArt } from "./ProjectArt";
import { AutoVideo } from "./MediaView";
import { Arrow } from "./ui/Arrow";

/**
 * ProjectHoverPreview card: masked reveal + parallax media, inner zoom on hover,
 * optional hover video, title arrow slides in. When the project has real images,
 * clicking the media opens them in the Lightbox; the title opens the case study.
 */
export function ProjectCard({ p, ar = "4/5", className = "", dir = "up" }: { p: Project; ar?: string; className?: string; dir?: "up" | "left" | "right" | "center" }) {
  const shots = (p.shots ?? []).flatMap((m) => (m.type === "image" ? [{ src: m.src, alt: m.alt }] : []));
  const media = (
    <MediaReveal dir={dir} style={{ ["--ar" as string]: ar }} parallax={6}>
      <div className="zoom">
        {p.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="cover-shot" src={p.cover} alt="" loading="lazy" />
        ) : (
          <ProjectArt art={p.art} />
        )}
        {p.previewVideo && <AutoVideo className="preview" src={p.previewVideo} />}
      </div>
    </MediaReveal>
  );
  const info = (
    <div className="pcard-info">
      <div>
        <h3 className="pcard-title">{p.title} <Arrow /></h3>
        <p>{p.summary}</p>
        <div className="chips">{p.categories.map((c) => <span key={c} className="chip">{c}</span>)}</div>
      </div>
    </div>
  );

  if (!shots.length) {
    return (
      <TLink href={`/work/${p.slug}`} label={p.title} className={`pcard ${className}`} data-cursor="View case">
        {media}
        {info}
      </TLink>
    );
  }
  return (
    <div className={`pcard ${className}`}>
      <button type="button" className="pcard-media" data-zoom-set={JSON.stringify(shots)} data-cursor="Preview" aria-label={`Preview ${p.title} images`}>
        {media}
        <span className="pcard-count" aria-hidden="true">{shots.length > 1 ? `${shots.length} images` : "Preview"}</span>
      </button>
      <TLink href={`/work/${p.slug}`} label={p.title} className="pcard-link" data-cursor="View case">
        {info}
      </TLink>
    </div>
  );
}
