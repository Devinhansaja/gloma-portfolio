/** LogoMarquee — CSS-driven infinite loop; pauses on hover/focus; static for reduced motion. */
export function LogoMarquee({ items, duration = 40, label }: { items: string[]; duration?: number; label: string }) {
  const row = (hidden?: boolean) => (
    <div style={{ display: "flex" }} aria-hidden={hidden || undefined}>
      {items.map((t, i) => <span key={i} className="marquee-item">{t}</span>)}
    </div>
  );
  return (
    <div className="marquee" role="region" aria-label={label} tabIndex={0} style={{ ["--dur" as string]: `${duration}s` }}>
      <div className="marquee-track">{row()}{row(true)}</div>
    </div>
  );
}
