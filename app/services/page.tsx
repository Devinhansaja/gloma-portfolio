import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { services } from "@/lib/content";
import { TLink } from "@/components/PageTransition";
import { Arrow } from "@/components/ui/Arrow";
import { Stagger } from "@/components/anim/Stagger";
import { ServicesAccordion } from "@/components/home/ServicesAccordion";
import { Reveal } from "@/components/anim/Reveal";
import { ServiceAnim } from "@/components/ui/ServiceAnim";

export const metadata: Metadata = { title: "Services", description: "Digital strategy, branding, websites, software, AI automation and digital marketing from Gloma International.", alternates: { canonical: "/services" } };

export default function ServicesPage() {
  return (
    <>
      <PageHead eyebrow="Services" title="Everything your business needs to move forward." lead="Six connected disciplines, one team. Use one service or bring us in end to end — strategy, creative, technology and growth work best when they're planned together." />
      <section className="wrap" style={{ paddingBottom: "clamp(5rem,10vw,10rem)" }}>
        <Stagger className="svc-cards">
          {services.map((s) => (
            <TLink key={s.slug} href={`/services/${s.slug}`} label={s.title} className="svc-card">
              <ServiceAnim slug={s.slug} />
              <div style={{ display: "flex", justifyContent: "space-between" }}><span className="mono">{s.no}</span><Arrow /></div>
              <div><h3>{s.title}</h3><p style={{ marginTop: ".75rem" }}>{s.short}</p></div>
            </TLink>
          ))}
        </Stagger>
      </section>
      <section className="wrap section" style={{ paddingTop: 0 }}>
        <Reveal as="h2" className="t-h2" style={{ marginBottom: "2rem" }}>What&apos;s included</Reveal>
        <ServicesAccordion />
      </section>
    </>
  );
}
