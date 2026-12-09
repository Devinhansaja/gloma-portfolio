import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { ServiceRows } from "@/components/ServiceRows";

export const metadata: Metadata = { title: "Services", description: "Digital strategy, branding, websites, software, AI automation and digital marketing from Gloma International.", alternates: { canonical: "/services" } };

export default function ServicesPage() {
  return (
    <>
      <PageHead eyebrow="Services" title="Everything your business needs to move forward." lead="Six connected disciplines, one team. Use one service or bring us in end to end — strategy, creative, technology and growth work best when they're planned together." />
      <section className="cr-root cr-services" aria-labelledby="svc-rows-title">
        <header className="cr-head">
          <h2 id="svc-rows-title" className="cr-h2 cr-h2-lg"><em>What</em> we do</h2>
          <p>Pick a service to see how we work and what&apos;s included</p>
        </header>
        <ServiceRows withShort />
      </section>
    </>
  );
}
