import { services } from "@/lib/content";
import { ServiceAnim } from "@/components/ui/ServiceAnim";
import { TLink } from "@/components/PageTransition";

/** The six services as crimson-style rows: number and name, what's included, and the service's animation. */
export function ServiceRows({ withShort = false }: { withShort?: boolean }) {
  return (
    <div className="cr-rows">
      {services.map((s) => (
        <TLink key={s.slug} href={`/services/${s.slug}`} label={s.title} className="cr-row">
          <div className="cr-row-title">
            <span>({s.no})</span>
            <h3>{s.title}</h3>
            {withShort && <p className="cr-row-short">{s.short}</p>}
          </div>
          <ul>{s.items.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="cr-row-img"><ServiceAnim slug={s.slug} /></div>
        </TLink>
      ))}
    </div>
  );
}
