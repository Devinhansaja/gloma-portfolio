import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { MediaReveal } from "@/components/anim/MediaReveal";
import { ProjectArt } from "@/components/ProjectArt";
import { Reveal } from "@/components/anim/Reveal";
import { ScrubText } from "@/components/anim/ScrubText";
import { Stagger } from "@/components/anim/Stagger";
import { ThemeSection } from "@/components/anim/ThemeSection";
import { LogoMarquee } from "@/components/anim/LogoMarquee";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";
import { capabilitiesMarquee } from "@/lib/content";

export const metadata: Metadata = { title: "About", description: "Gloma International is a multidisciplinary digital business combining creativity, marketing, software development and intelligent technology.", alternates: { canonical: "/about" } };

const disciplines = [
  { t: "Strategy & consulting", d: "Business and digital strategists who connect goals to execution." },
  { t: "Brand & creative", d: "Designers, art directors, writers and video producers." },
  { t: "Engineering", d: "Front-end, back-end, mobile and cloud engineers." },
  { t: "AI & automation", d: "Specialists in assistants, integrations and workflow design." },
  { t: "Marketing & growth", d: "Social, content, paid media and SEO practitioners." },
];
const culture = [
  { t: "Curious by default", d: "We ask why before we decide how." },
  { t: "Craft matters", d: "Details are where trust is won or lost." },
  { t: "Build, then learn", d: "Working software and real feedback over long decks." },
  { t: "Long-term partners", d: "We measure success by the businesses we help grow." },
];
const approach = [
  { t: "Understand", d: "Workshops, research and audits to understand the business, its customers and its constraints." },
  { t: "Shape", d: "Strategy, identity and experience design shaped in short, collaborative cycles." },
  { t: "Build", d: "Engineering and content production in iterative releases, tested on real devices and users." },
  { t: "Grow", d: "Launch, measure and improve — with marketing and automation that compound over time." },
];

export default function AboutPage() {
  return (
    <>
      <PageHead eyebrow="About Gloma" title="Built for a world that never stops changing." />
      <div className="wrap"><MediaReveal dir="center" style={{ aspectRatio: "21/9" }} label="Gloma studio"><ProjectArt art={{ style: "bloom", bg: "#111111", fg: "#F5F4EF", ink: "#B98A42", mark: "Gloma" }} sub="Strategy · Design · Technology · AI" /></MediaReveal></div>

      <section className="wrap section intro-grid">
        <p className="eyebrow label-col">Overview</p>
        <ScrubText as="h2" className="statement" text="Gloma International is a multidisciplinary digital business. We combine creativity, marketing, software development and intelligent technology so ambitious businesses can grow with one connected team." />
      </section>

      <section className="wrap section two-col" style={{ paddingTop: 0 }}>
        <p className="eyebrow">Vision &amp; mission</p>
        <div style={{ display: "grid", gap: "3rem" }}>
          <div><p className="mono t-muted" style={{ marginBottom: "1rem" }}>Vision</p><Reveal as="p" className="t-h3">To be the partner businesses trust to turn technology into lasting growth.</Reveal></div>
          <div><p className="mono t-muted" style={{ marginBottom: "1rem" }}>Mission</p><Reveal as="p" className="t-h3">To bring strategy, creativity, software and AI together — and make them work for real businesses, every day.</Reveal></div>
        </div>
      </section>

      <ThemeSection theme="dark" className="section">
        <div className="wrap">
          <p className="eyebrow" style={{ marginBottom: "2rem" }}>Our team</p>
          <Reveal as="h2" className="t-h1 balance" style={{ maxWidth: "18ch", marginBottom: "clamp(3rem,6vw,6rem)" }}>One team across five disciplines.</Reveal>
          <Stagger className="values">
            {disciplines.map((d, i) => <div key={d.t}><span className="mono t-muted">0{i + 1}</span><h3>{d.t}</h3><p>{d.d}</p></div>)}
          </Stagger>
        </div>
      </ThemeSection>

      <section className="wrap section two-col founder">
        <p className="eyebrow">Founder &amp; CEO</p>
        <div>
          <Reveal as="h2" mode="lines" className="serif-lg">{site.founder.name}</Reveal>
          <p className="founder-role">{site.founder.roles}</p>
          {site.founder.bio.map((b) => <p key={b} className="founder-bio">{b}</p>)}
          <ul className="founder-focus" aria-label="Areas of focus">
            {site.founder.focus.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
      </section>

      <section className="wrap section">
        <p className="eyebrow" style={{ marginBottom: "2rem" }}>How we work</p>
        <Stagger className="steps">
          {approach.map((a, i) => <div key={a.t} className="step"><span className="mono">0{i + 1}</span><div><h3>{a.t}</h3><p style={{ marginTop: ".75rem" }}>{a.d}</p></div></div>)}
        </Stagger>
      </section>

      <LogoMarquee label="Capabilities" items={capabilitiesMarquee} />

      <section className="wrap section two-col">
        <p className="eyebrow">Culture</p>
        <Stagger className="values" y={24}>
          {culture.map((c) => <div key={c.t}><h3>{c.t}</h3><p>{c.d}</p></div>)}
        </Stagger>
      </section>

      <section className="wrap section" style={{ paddingTop: 0, display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
        <Button href="/work" size="lg">See our work</Button>
        <Button href="/contact" variant="ghost" size="lg">Work with us</Button>
      </section>
    </>
  );
}
