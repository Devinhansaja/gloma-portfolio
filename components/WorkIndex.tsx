"use client";
import { useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import type { Project } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

const groups: Record<string, string[]> = {
  All: [],
  Commerce: ["E-commerce", "E-commerce Platform", "Digital Commerce"],
  Product: ["SaaS", "Product Development", "Platform Development", "Website Development", "Digital Experience"],
  Brand: ["Branding", "Brand Identity", "Creative Direction", "Creative Design"],
  Marketing: ["Digital Marketing", "Social Media"],
};

export function WorkIndex({ projects }: { projects: Project[] }) {
  const [f, setF] = useState("All");
  const grid = useRef<HTMLDivElement>(null);
  const list = useMemo(() => (f === "All" ? projects : projects.filter((p) => p.categories.some((c) => groups[f].includes(c)))), [f, projects]);
  const choose = (k: string) => {
    if (k === f || !grid.current) return;
    gsap.to(grid.current, { opacity: 0, y: 20, duration: 0.35, ease: "gloma.inOut", onComplete: () => {
      setF(k);
      requestAnimationFrame(() => { ScrollTrigger.refresh(); gsap.to(grid.current, { opacity: 1, y: 0, duration: 0.7, ease: "gloma.out" }); });
    } });
  };
  return (
    <div className="wrap">
      <div className="filters" role="group" aria-label="Filter projects">
        {Object.keys(groups).map((k) => (
          <button key={k} aria-pressed={f === k} onClick={() => choose(k)} className="ulink">{k}</button>
        ))}
      </div>
      <div ref={grid} className="work-list" style={{ paddingBottom: "clamp(5rem,10vw,10rem)" }}>
        {list.map((p) => <ProjectCard key={p.slug} p={p} className="pcard--row" ar="16/10" />)}
        {list.length === 0 && <p className="t-muted">No projects in this category yet.</p>}
      </div>
    </div>
  );
}
