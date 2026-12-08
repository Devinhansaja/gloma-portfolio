import { ThemeSection } from "../anim/ThemeSection";
import { Reveal } from "../anim/Reveal";
import { ScrubText } from "../anim/ScrubText";
import { Button } from "../ui/Button";

const pillars = [
  { t: "Creativity", d: "Brand, design and content that make people stop and pay attention." },
  { t: "Marketing", d: "Campaigns and channels that turn attention into enquiries and sales." },
  { t: "Software", d: "Platforms, systems and apps engineered for real operations." },
  { t: "Intelligence", d: "AI and automation that give teams time back." },
];

export function AboutTeaser() {
  return (
    <ThemeSection theme="dark" className="section">
      <div className="wrap">
        <p className="eyebrow" style={{ marginBottom: "2rem" }}>(06) About Gloma</p>
        <Reveal as="h2" mode="words" className="t-display balance" style={{ maxWidth: "14ch" }}>
          Built for a world that never stops changing.
        </Reveal>
        <div className="intro-grid" style={{ marginTop: "clamp(4rem,8vw,8rem)" }}>
          <div className="intro-aside intro-aside--left">
            <ScrubText className="t-lead" text="Gloma International is a multidisciplinary digital business. We combine creativity, marketing, software development and intelligent technology under one roof, so strategy and execution never drift apart." />
            <div><Button href="/about">Meet Gloma</Button></div>
          </div>
        </div>
        <div className="values" style={{ marginTop: "clamp(4rem,8vw,8rem)" }}>
          {pillars.map((p, i) => (
            <div key={p.t}>
              <span className="mono t-muted">0{i + 1}</span>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </div>
          ))}
        </div>
      </div>
    </ThemeSection>
  );
}
