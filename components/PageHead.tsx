import type { ReactNode } from "react";

/**
 * Page hero in the crimson-style layout: a rounded dark card lit in gold,
 * the title's words blurring in one after another, and a footer line.
 */
export function PageHead({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: ReactNode }) {
  const words = title.split(" ");
  return (
    <header className="ph">
      <div className="ph-card">
        <span className="ph-glow" aria-hidden="true" />
        <div className="ph-copy">
          <p className="ph-eyebrow ph-in" style={{ animationDelay: ".2s" }}>{eyebrow}</p>
          <h1 className="balance" aria-label={title}>
            {words.map((w, i) => (
              <span key={i} className="ph-in" aria-hidden="true" style={{ animationDelay: `${0.3 + i * 0.06}s` }}>{w} </span>
            ))}
          </h1>
          {lead && <p className="ph-lead ph-in pretty" style={{ animationDelay: `${0.45 + words.length * 0.06}s` }}>{lead}</p>}
          {children}
        </div>
        <div className="ph-foot" aria-hidden="true">
          <span>Gloma International</span>
          <span className="ph-explore"><span>Scroll to explore</span><span>Scroll to explore</span></span>
          <span>Sri Lanka</span>
        </div>
      </div>
    </header>
  );
}
