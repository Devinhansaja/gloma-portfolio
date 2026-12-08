"use client";
import { useEffect, useState } from "react";
import { useLenis } from "./SmoothScroll";

export function CaseToc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const lenis = useLenis();
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className="cs-toc" aria-label="Case study sections">
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} data-active={active === i.id}
          onClick={(e) => { if (lenis) { e.preventDefault(); lenis.scrollTo(`#${i.id}`, { offset: -90 }); } }}>
          {i.title}
        </a>
      ))}
    </nav>
  );
}
