"use client";
import { useState } from "react";
import { journalCategories, type Article } from "@/lib/content";
import { ArticleCard } from "./ArticleCard";

export function InsightsIndex({ articles }: { articles: Article[] }) {
  const [cat, setCat] = useState<string>("All");
  const list = cat === "All" ? articles : articles.filter((a) => a.category === cat);
  return (
    <div className="wrap" style={{ paddingBottom: "clamp(5rem,10vw,10rem)" }}>
      <div className="filters" role="group" aria-label="Filter by category">
        {["All", ...journalCategories].map((c) => (
          <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className="ulink">{c}</button>
        ))}
      </div>
      <div className="jgrid">{list.map((a) => <ArticleCard key={a.slug} a={a} />)}</div>
      {list.length === 0 && <p className="t-muted">No articles in {cat} yet — check back soon.</p>}
    </div>
  );
}
