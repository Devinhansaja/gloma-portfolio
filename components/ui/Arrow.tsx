/** AnimatedArrow — two arrows swap on hover of the parent link/button. */
export function Arrow({ dir = "e", className = "" }: { dir?: "e" | "ne"; className?: string }) {
  const path = dir === "ne" ? "M5 15 15 5M7 5h8v8" : "M3 10h13M11 5l5 5-5 5";
  const svg = (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={path} strokeLinecap="square" />
    </svg>
  );
  return (
    <span className={`arrow ${dir === "ne" ? "arrow--ne" : ""} ${className}`} aria-hidden="true">
      {svg}
      {svg}
    </span>
  );
}
