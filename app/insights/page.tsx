import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { InsightsIndex } from "@/components/InsightsIndex";
import { articles } from "@/lib/content";

export const metadata: Metadata = { title: "Insights", description: "Perspectives on AI, digital transformation, e-commerce, branding and growth from the Gloma team.", alternates: { canonical: "/insights" } };

export default function InsightsPage() {
  return (
    <>
      <PageHead eyebrow="Insights & journal" title="Ideas on growth, technology and building what's next." />
      <InsightsIndex articles={articles} />
    </>
  );
}
