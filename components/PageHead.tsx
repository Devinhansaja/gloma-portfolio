import type { ReactNode } from "react";
import { Reveal } from "./anim/Reveal";

export function PageHead({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="wrap page-head">
      <Reveal as="p" mode="chars" trigger="load" className="eyebrow" style={{ marginBottom: "1.5rem" }}>{eyebrow}</Reveal>
      <Reveal as="h1" mode="lines" trigger="load" delay={0.05} className="balance">{title}</Reveal>
      {lead && <Reveal as="p" mode="lines" trigger="load" delay={0.25} className="t-lead t-muted lead pretty">{lead}</Reveal>}
      {children}
    </header>
  );
}
