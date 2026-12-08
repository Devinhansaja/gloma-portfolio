"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Media } from "@/lib/content";
import { ProjectArt } from "./ProjectArt";
import { FacebookEmbed } from "./FacebookEmbed";

/** Autoplaying muted video that pauses whenever it is off-screen. */
export function AutoVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" />;
}

export function MediaView({ media, sizes = "(max-width: 900px) 100vw, 60vw" }: { media: Media; sizes?: string }) {
  if (media.type === "art") return <ProjectArt art={media.art} />;
  if (media.type === "video") return <AutoVideo src={media.src} poster={media.poster} />;
  if (media.type === "facebook") return <FacebookEmbed url={media.url} kind={media.kind} views={media.views} caption={media.caption} />;
  return <Image src={media.src} alt={media.alt} width={media.width} height={media.height} sizes={sizes} data-zoom={media.src} data-cursor="View" />;
}
