import type { ReactNode } from "react";
import { TLink } from "../PageTransition";

/**
 * Pill button with a gold circle on the left; on hover the circle widens
 * to fill the whole pill. `tone` picks the label colour on dark or light grounds.
 */
export function DotButton({ href, children, tone = "dark", external }: { href: string; children: ReactNode; tone?: "dark" | "light"; external?: boolean }) {
  const inner = (
    <>
      <span className="dbtn-fill" aria-hidden="true" />
      <span className="dbtn-icon" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={external ? "M6 14 14 6M8 6h6v6" : "M4 10h12M11 5l5 5-5 5"} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span className="dbtn-label">{children}</span>
    </>
  );
  const cls = `dbtn dbtn--${tone}`;
  if (external) return <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>;
  if (href.startsWith("/")) return <TLink className={cls} href={href}>{inner}</TLink>;
  return <a className={cls} href={href}>{inner}</a>;
}
