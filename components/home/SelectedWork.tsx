import { publishedProjects } from "@/lib/content";
import { ProjectCard } from "../ProjectCard";
import { Reveal } from "../anim/Reveal";
import { Button } from "../ui/Button";

/** Editorial asymmetric layout — varied spans, proportions and offsets. */
const layout = [
  { cls: "span-7", ar: "4/3", dir: "up" as const },
  { cls: "span-5 push-1", ar: "4/5", dir: "up" as const },
  { cls: "span-5", ar: "4/5", dir: "right" as const },
  { cls: "span-7", ar: "16/11", dir: "left" as const },
  { cls: "span-4", ar: "3/4", dir: "up" as const },
  { cls: "span-8", ar: "16/10", dir: "center" as const },
];

export function SelectedWork() {
  return (
    <section className="section wrap" aria-labelledby="work-title" >
      <div className="split split--head">
        <Reveal as="h2" id="work-title" className="serif-lg">Case <em>studies</em></Reveal>
        <div className="split-body">
          <p>A closer look at the strategy, creative and technology behind the brands and platforms we&apos;ve helped build and grow.</p>
          <div style={{ marginTop: "1.5rem" }}><Button href="/work" variant="ghost">All projects</Button></div>
        </div>
      </div>
      <div className="work-grid">
        {publishedProjects.slice(0, 6).map((p, i) => (
          <ProjectCard key={p.slug} p={p} ar={layout[i].ar} className={layout[i].cls} dir={layout[i].dir} />
        ))}
      </div>
    </section>
  );
}
