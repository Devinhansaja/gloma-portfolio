/* A small looping animation behind each service card, drawn in SVG and moved by
   CSS (styles in globals.css under "service card animations"). No video files:
   nothing to license, nothing heavy to download, and it follows the card's
   colours in light and dark mode. Each scene shows what the service does. */

type Props = { slug: string };

const GRID = [40, 80, 120].map((y) => <line key={y} className="sa-faint" x1="0" x2="320" y1={y} y2={y} />);

function Strategy() {
  const pts: [number, number][] = [[14, 138], [64, 118], [108, 126], [156, 88], [204, 96], [252, 56], [300, 30]];
  return (
    <>
      {GRID}
      <polyline className="sa-draw" pathLength={1} points={pts.map((p) => p.join(",")).join(" ")} />
      {pts.slice(0, -1).map(([x, y], i) => (
        <circle key={x} className="sa-pop" cx={x} cy={y} r="3.2" style={{ animationDelay: `${0.35 + i * 0.32}s` }} />
      ))}
      <circle className="sa-ring" cx="300" cy="30" r="7" />
      <circle className="sa-ring" cx="300" cy="30" r="7" style={{ animationDelay: "1.2s" }} />
      <circle className="sa-fill" cx="300" cy="30" r="5" />
    </>
  );
}

function Branding() {
  return (
    <>
      <g className="sa-shape" style={{ animationDelay: "0s" }}><circle cx="92" cy="70" r="30" /></g>
      <g className="sa-shape" style={{ animationDelay: "-2s" }}><rect x="132" y="40" width="58" height="58" rx="14" /></g>
      <g className="sa-shape" style={{ animationDelay: "-4s" }}><path d="M232 40l32 58h-64z" /></g>
      <path className="sa-draw sa-draw--slow" pathLength={1} d="M40 138C100 100 150 160 200 128S280 112 290 120" />
      <circle className="sa-handle" cx="40" cy="138" r="3.5" />
      <circle className="sa-handle" cx="200" cy="128" r="3.5" style={{ animationDelay: "1s" }} />
      <circle className="sa-handle" cx="290" cy="120" r="3.5" style={{ animationDelay: "2s" }} />
    </>
  );
}

function Website() {
  const blocks = [
    { x: 64, y: 40, w: 120, h: 12 },
    { x: 64, y: 58, w: 88, h: 7 },
    { x: 64, y: 76, w: 44, h: 14, btn: true },
    { x: 196, y: 36, w: 60, h: 58 },
    { x: 64, y: 104, w: 58, h: 30 },
    { x: 131, y: 104, w: 58, h: 30 },
    { x: 198, y: 104, w: 58, h: 30 },
  ];
  return (
    <>
      <rect className="sa-line" x="50" y="10" width="220" height="140" rx="10" />
      <line className="sa-faint" x1="50" x2="270" y1="26" y2="26" />
      {[62, 72, 82].map((x) => <circle key={x} className="sa-dot" cx={x} cy="18" r="2.5" />)}
      {blocks.map((b, i) => (
        <rect
          key={i}
          className={b.btn ? "sa-block sa-block--btn" : "sa-block"}
          x={b.x} y={b.y} width={b.w} height={b.h} rx={b.btn ? 7 : 3}
          style={{ animationDelay: `${i * 0.28}s` }}
        />
      ))}
      <path className="sa-cursor" d="M0 0l0 14 4-4 3 7 3-1-3-7 6 0z" />
    </>
  );
}

function Software() {
  const lines = [
    [0, 70], [1, 110], [2, 86], [2, 128], [1, 60], [1, 96], [2, 74], [0, 40],
  ];
  return (
    <>
      <text className="sa-glyph" x="228" y="104">{"</>"}</text>
      {lines.map(([indent, w], i) => (
        <rect
          key={i}
          className={i % 3 === 1 ? "sa-code sa-code--accent" : "sa-code"}
          x={30 + indent * 18} y={14 + i * 17} width={w} height="7" rx="3.5"
          style={{ animationDelay: `${i * 0.36}s` }}
        />
      ))}
      <rect className="sa-caret" x="30" y="150" width="2" height="9" />
    </>
  );
}

function AI() {
  const layers = [
    [30, 80, 130].map((y) => [50, y]),
    [20, 60, 100, 140].map((y) => [160, y]),
    [55, 105].map((y) => [270, y]),
  ] as [number, number][][];
  const edges: [number, number, number, number][] = [];
  for (let l = 0; l < layers.length - 1; l++)
    for (const [x1, y1] of layers[l]) for (const [x2, y2] of layers[l + 1]) edges.push([x1, y1, x2, y2]);
  const runs = [edges[1], edges[6], edges[9], edges[13], edges[17], edges[19]];
  return (
    <>
      {edges.map(([x1, y1, x2, y2], i) => <line key={i} className="sa-faint sa-edge" x1={x1} y1={y1} x2={x2} y2={y2} />)}
      {runs.map(([x1, y1, x2, y2], i) => (
        <circle
          key={i}
          className="sa-pulse"
          r="3"
          style={{ "--x1": `${x1}px`, "--y1": `${y1}px`, "--x2": `${x2}px`, "--y2": `${y2}px`, animationDelay: `${i * 0.4}s` } as React.CSSProperties}
        />
      ))}
      {layers.flat().map(([x, y], i) => (
        <circle key={i} className="sa-node" cx={x} cy={y} r="7" style={{ animationDelay: `${(i % 5) * 0.4}s` }} />
      ))}
    </>
  );
}

function Marketing() {
  const bars = [36, 58, 48, 80, 70, 104];
  return (
    <>
      {GRID}
      {bars.map((h, i) => (
        <rect
          key={i}
          className="sa-bar"
          x={28 + i * 38} y={146 - h} width="22" height={h} rx="4"
          style={{ animationDelay: `${i * 0.18}s` }}
        />
      ))}
      <polyline className="sa-draw" pathLength={1} points={bars.map((h, i) => `${39 + i * 38},${138 - h}`).join(" ")} />
      {[[262, 0], [292, 1.3], [248, 2.6]].map(([x, d]) => (
        <path
          key={x}
          className="sa-heart"
          d={`M${x} 60s-9-5.4-9-12a5 5 0 0 1 9-2.8a5 5 0 0 1 9 2.8c0 6.6-9 12-9 12z`}
          style={{ animationDelay: `${d}s` }}
        />
      ))}
    </>
  );
}

const SCENES: Record<string, () => React.JSX.Element> = {
  "digital-strategy": Strategy,
  "branding-creative": Branding,
  "website-development": Website,
  "software-product-development": Software,
  "ai-automation": AI,
  "digital-marketing": Marketing,
};

export function ServiceAnim({ slug }: Props) {
  const Scene = SCENES[slug];
  if (!Scene) return null;
  return (
    <svg className={`svc-anim svc-anim--${slug}`} viewBox="0 0 320 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <Scene />
    </svg>
  );
}
