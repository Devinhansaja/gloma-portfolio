import { articles } from "@/lib/content";
import { ArticleCard } from "../ArticleCard";
import { Reveal } from "../anim/Reveal";
import { Button } from "../ui/Button";

export function JournalPreview() {
  return (
    <section className="section wrap" aria-labelledby="journal-title">
      <div className="split split--head">
        <Reveal as="h2" id="journal-title" className="serif-lg">See what we&apos;ve <em>been thinking</em></Reveal>
        <div className="split-body">
          <p>Ideas on growth, technology, AI and the things we&apos;re building.</p>
          <div style={{ marginTop: "1.5rem" }}><Button href="/insights" variant="ghost">Read the journal</Button></div>
        </div>
      </div>
      <div className="jgrid">{articles.slice(0, 3).map((a) => <ArticleCard key={a.slug} a={a} />)}</div>
    </section>
  );
}
