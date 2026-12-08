import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { publishedProjects, services, products, articles, websites, hasSocial } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  const now = new Date();
  return [
    ...["", "/work", "/services", ...(hasSocial ? ["/social"] : []), "/products", "/about", "/insights", "/contact", "/privacy"].map((p) => ({ url: u(p || "/"), lastModified: now, priority: p === "" ? 1 : 0.8 })),
    ...publishedProjects.map((p) => ({ url: u(`/work/${p.slug}`), lastModified: now, priority: 0.7 })),
    ...services.map((s) => ({ url: u(`/services/${s.slug}`), lastModified: now, priority: 0.7 })),
    ...products.map((p) => ({ url: u(`/products/${p.slug}`), lastModified: now, priority: 0.6 })),
    ...websites.map((w) => ({ url: u(`/websites/${w.slug}`), lastModified: now, priority: 0.6 })),
    ...articles.map((a) => ({ url: u(`/insights/${a.slug}`), lastModified: new Date(a.date), priority: 0.6 })),
  ];
}
