import type { ReactNode } from "react";
import { TLink } from "../PageTransition";
import { Arrow } from "./Arrow";
import { Magnetic } from "../anim/Magnetic";

type Props = { href: string; children: ReactNode; variant?: "solid" | "ghost" | "light"; size?: "md" | "lg"; external?: boolean; magnetic?: boolean; arrow?: "e" | "ne" };

export function Button({ href, children, variant = "solid", size = "md", external, magnetic = true, arrow = "e" }: Props) {
  const cls = `btn ${variant === "ghost" ? "btn--ghost" : variant === "light" ? "btn--light" : ""} ${size === "lg" ? "btn--lg" : ""}`;
  const inner = (
    <>
      <span className="btn-label"><span>{children}</span><span aria-hidden="true">{children}</span></span>
      <Arrow dir={external ? "ne" : arrow} />
    </>
  );
  const el = external ? (
    <a className={cls} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
  ) : href.startsWith("/") ? (
    <TLink className={cls} href={href}>{inner}</TLink>
  ) : (
    <a className={cls} href={href}>{inner}</a>
  );
  return magnetic ? <Magnetic strength={0.25}>{el}</Magnetic> : el;
}
