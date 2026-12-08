import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { WorkIndex } from "@/components/WorkIndex";
import { publishedProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Work", description: "Selected projects by Gloma International across commerce, product, brand and marketing.", alternates: { canonical: "/work" } };

export default function WorkPage() {
  return (
    <>
      <PageHead eyebrow="Work" title="The work we do and the businesses we help grow." />
      <WorkIndex projects={publishedProjects} />
    </>
  );
}
