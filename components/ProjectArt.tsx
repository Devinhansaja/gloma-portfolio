import type { Art } from "@/lib/content";

/**
 * Original generative art direction per project/service.
 * Stands in until real, approved photography/video is supplied — it is
 * deliberately abstract so it never pretends to be a real screenshot.
 */
export function ProjectArt({ art, showMark = true, sub }: { art: Art; showMark?: boolean; sub?: string }) {
  const { style, bg, fg } = art;
  const ink = art.ink ?? fg;
  return (
    <div className="art" style={{ background: bg, color: fg }} aria-hidden="true">
      <svg className="bg" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice">
        {style === "orbit" && (
          <g fill="none" stroke={fg} strokeOpacity=".35">
            {[120, 200, 290, 390, 500].map((r) => <circle key={r} cx="400" cy="500" r={r} />)}
            <g className="spin">
              <circle cx="400" cy="500" r="500" stroke="none" fill="none" />
              <circle cx="400" cy="210" r="14" fill={ink} stroke="none" />
              <circle cx="690" cy="500" r="7" fill={fg} stroke="none" />
              <circle cx="105" cy="620" r="10" fill={fg} stroke="none" fillOpacity=".7" />
            </g>
          </g>
        )}
        {style === "grid" && (
          <g>
            {Array.from({ length: 9 }).map((_, i) => <line key={"v" + i} x1={i * 100} y1="0" x2={i * 100} y2="1000" stroke={fg} strokeOpacity=".16" />)}
            {Array.from({ length: 11 }).map((_, i) => <line key={"h" + i} x1="0" y1={i * 100} x2="800" y2={i * 100} stroke={fg} strokeOpacity=".16" />)}
            <rect x="100" y="200" width="200" height="100" fill={fg} fillOpacity=".9" className="drift" />
            <rect x="500" y="700" width="100" height="200" fill={ink} fillOpacity=".9" className="drift" style={{ animationDelay: "-3s" }} />
            <circle cx="600" cy="300" r="50" fill="none" stroke={fg} strokeWidth="2" />
          </g>
        )}
        {style === "stripes" && (
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect key={i} x="0" y={80 + i * 112} width="800" height={6 + i * 6} fill={fg} fillOpacity={0.08 + i * 0.05} />
            ))}
            <circle cx="620" cy="260" r="120" fill={ink} className="drift" />
          </g>
        )}
        {style === "type" && (
          <g fontFamily="var(--font-body), sans-serif" fontWeight="800" fill="none" stroke={fg} strokeOpacity=".22" fontSize="260" letterSpacing="-18">
            {[230, 470, 710, 950].map((y, i) => (
              <text key={y} x={i % 2 ? -160 : -40} y={y}>{art.mark}{art.mark}</text>
            ))}
            <circle cx="640" cy="180" r="70" fill={ink} stroke="none" className="drift" />
          </g>
        )}
        {style === "bloom" && (
          <g className="spin" style={{ animationDuration: "80s" }}>
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <circle key={i} cx={Math.round(400 + Math.cos(a) * 210)} cy={Math.round(500 + Math.sin(a) * 210)} r="150" fill={fg} fillOpacity=".09" />;
            })}
            <circle cx="400" cy="500" r="90" fill={ink} fillOpacity=".25" />
          </g>
        )}
        {style === "stack" && (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} className="drift" style={{ animationDelay: `${-i * 2}s` }}>
                <rect x={130 + i * 50} y={210 + i * 130} width="460" height="320" rx="18" fill={i === 2 ? fg : bg} stroke={fg} strokeOpacity=".5" />
                <rect x={155 + i * 50} y={235 + i * 130} width="60" height="10" rx="5" fill={i === 2 ? bg : fg} fillOpacity=".5" />
                <rect x={155 + i * 50} y={275 + i * 130} width="240" height="22" rx="4" fill={i === 2 ? bg : fg} fillOpacity=".25" />
                <rect x={155 + i * 50} y={310 + i * 130} width="180" height="12" rx="4" fill={i === 2 ? bg : fg} fillOpacity=".18" />
                <rect x={430 + i * 50} y={440 + i * 130} width="130" height="64" rx="10" fill={ink} />
              </g>
            ))}
          </g>
        )}
      </svg>
      {showMark && (
        <div className="art-mark" style={{ color: style === "stack" ? fg : fg }}>
          {style !== "stack" ? art.mark : null}
          {sub && <small>{sub}</small>}
        </div>
      )}
    </div>
  );
}
