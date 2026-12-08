"use client";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import { usePathname } from "next/navigation";

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useIsoLayoutEffect(() => {
    const t = gsap.to(ref.current, { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.documentElement, start: 0, end: "max", scrub: 0.3 } });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  }, [pathname]);
  return <div ref={ref} className="progress" aria-hidden="true" />;
}
