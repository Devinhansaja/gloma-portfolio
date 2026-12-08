import type { Article } from "@/lib/content";
import { TLink } from "./PageTransition";
import { MediaReveal } from "./anim/MediaReveal";
import { ProjectArt } from "./ProjectArt";

export const fmtDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function ArticleCard({ a }: { a: Article }) {
  return (
    <TLink href={`/insights/${a.slug}`} label="Insights" className="jcard" data-cursor="Read">
      <MediaReveal parallax={4}><div className="zoom"><ProjectArt art={a.art} /></div></MediaReveal>
      <div className="meta mono"><span>{a.category}</span><span>{a.readTime}</span></div>
      <h3>{a.title}</h3>
    </TLink>
  );
}
