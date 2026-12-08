"use client";
import { useRef, type ReactNode, type CSSProperties } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

type Theme = "light" | "dark" | "accent";

/**
 * BackgroundColourTransition — while this section occupies the middle of the
 * viewport the whole page background eases to its theme (body[data-theme]).
 */
export function ThemeSection({ theme, children, className, style, id, as: Tag = "section" }: {
  theme: Theme; children: ReactNode; className?: string; style?: CSSProperties; id?: string; as?: "section" | "div";
}) {
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = (t: Theme) => { document.body.dataset.theme = t; };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 55%",
      end: "bottom 55%",
      onEnter: () => set(theme),
      onEnterBack: () => set(theme),
      onLeave: () => set("light"),
      onLeaveBack: () => set("light"),
    });
    return () => { st.kill(); document.body.dataset.theme = "light"; };
  }, [theme]);
  return <Tag ref={ref as never} className={className} style={style} id={id} data-header-tone={theme === "dark" ? "light" : undefined}>{children}</Tag>;
}
