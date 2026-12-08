import type { Campaign } from "@/lib/content";
import { MediaView } from "./MediaView";

/**
 * Ad campaigns with their reported results. Renders nothing when there are no
 * campaigns; a campaign without metrics shows its creative and details only.
 */
export function CampaignList({ campaigns, compact }: { campaigns?: Campaign[]; compact?: boolean }) {
  if (!campaigns || campaigns.length === 0) return null;
  return (
    <div className={`camps ${compact ? "camps--compact" : ""}`}>
      {campaigns.map((c) => (
        <article key={c.title} className="camp">
          {c.creative && <div className="camp-media"><MediaView media={c.creative} sizes="(max-width: 900px) 100vw, 30vw" /></div>}
          <div className="camp-body">
            <p className="camp-meta">
              <span>{c.platform}</span>
              {c.period && <span>{c.period}</span>}
              {c.objective && <span>{c.objective}</span>}
            </p>
            <h4 className="camp-title">{c.title}</h4>
            {c.metrics.length > 0 && (
              <dl className="camp-metrics">
                {c.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {c.source && <p className="camp-source">Source: {c.source}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
