"use client";
import { useEffect, useId, useRef, useState } from "react";
import { viewsAsOf } from "@/lib/content";
import { loadFbSdk, type FBMsg, type FBPlayer } from "@/lib/fb-sdk";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Facebook reel or post, embedded with Facebook's own player.
 *
 * Reels load on their own once they are mostly on screen, then play muted and
 * pause again when scrolled away (visitors can unmute in the player). Nothing
 * loads from Facebook before that. With reduced motion turned on, reels wait
 * for a press on the play button instead. Posts always wait for a press.
 */
export function FacebookEmbed({ url, kind, views, caption }: { url: string; kind: "reel" | "post"; views?: string; caption?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const player = useRef<FBPlayer | null>(null);
  const visible = useRef(false);
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const id = `fbv-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  // reels: start loading when at least half the card is on screen; play/pause with visibility
  useEffect(() => {
    const el = root.current;
    if (!el || kind !== "reel") return;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (e.isIntersecting && !prefersReducedMotion()) setOn(true);
      const p = player.current;
      if (p) { try { if (e.isIntersecting) p.play(); else p.pause(); } catch { /* player not ready */ } }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [kind]);

  // render the SDK player once switched on
  useEffect(() => {
    if (!on || kind !== "reel" || !slot.current) return;
    let cancelled = false;
    let onReady: ((m: FBMsg) => void) | null = null;
    loadFbSdk().then((FB) => {
      if (cancelled || !slot.current) return;
      onReady = (m: FBMsg) => {
        if (m.type !== "video" || m.id !== id) return;
        player.current = m.instance;
        try { m.instance.mute(); if (visible.current) m.instance.play(); } catch { /* ignore */ }
      };
      FB.Event.subscribe("xfbml.ready", onReady);
      FB.XFBML.parse(slot.current);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true;
      if (onReady && window.FB) window.FB.Event.unsubscribe("xfbml.ready", onReady);
      player.current = null;
    };
  }, [on, kind, id]);

  if (on && kind === "post") {
    const src = `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(url)}&show_text=false&width=500`;
    return <iframe className="fb-frame" src={src} title={caption || "Facebook post"} allow="clipboard-write; encrypted-media; web-share" loading="lazy" />;
  }

  return (
    <div ref={root} className={`fb-facade fb-facade--${kind} ${on ? "is-on" : ""}`}>
      {on && kind === "reel" && !failed && (
        <div ref={slot} className="fb-sdk">
          <div id={id} className="fb-video" data-href={url} data-width="360" data-height="640" data-show-text="false" data-autoplay="true" data-allowfullscreen="true" />
        </div>
      )}
      {(!on || failed) && (
        <>
          <button type="button" className="fb-play" onClick={() => setOn(true)} aria-label={`${kind === "reel" ? "Play reel" : "Show post"}${caption ? `: ${caption}` : ""} (loads from Facebook)`}>
            <span className="fb-play-icon" aria-hidden="true">
              {kind === "reel" ? <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m4 16 4.5-4.5 4 4 2.5-2.5L20 18" /></svg>}
            </span>
          </button>
          <div className="fb-meta" aria-hidden="true">
            <span className="fb-badge">
              <svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 21v-7.2h2.4l.4-2.9h-2.8V9.1c0-.8.2-1.4 1.4-1.4h1.5V5.1c-.3 0-1.1-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.2H8.2v2.9h2.4V21z" /></svg>
              {kind === "reel" ? "Reel" : "Post"}
            </span>
            {views && <span className="fb-views">{views} views</span>}
          </div>
          {caption && <p className="fb-cap" aria-hidden="true">{caption}</p>}
          <a className="fb-link" href={url} target="_blank" rel="noopener noreferrer">View on Facebook</a>
        </>
      )}
      {views && <p className="sr-only">{views} views on Facebook as of {viewsAsOf}</p>}
    </div>
  );
}
