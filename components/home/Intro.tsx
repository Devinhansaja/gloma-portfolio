import { ScrubText } from "../anim/ScrubText";
import { Reveal } from "../anim/Reveal";
import { Button } from "../ui/Button";

export function Intro() {
  return (
    <section className="section wrap" aria-labelledby="intro-label">
      <div className="intro-grid">
        <p id="intro-label" className="eyebrow label-col">(01) Who we are</p>
        <ScrubText as="h2" className="statement" text="We bring together creativity, technology and intelligence to build businesses for a changing world." />
        <div className="intro-aside">
          <Reveal as="p" mode="lines">
            From brand strategy and digital marketing to advanced software and AI-powered systems, Gloma builds connected digital experiences designed for long-term growth.
          </Reveal>
          <div><Button href="/about">About Gloma</Button></div>
        </div>
      </div>
    </section>
  );
}
