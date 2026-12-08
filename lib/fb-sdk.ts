/**
 * Loads Facebook's JavaScript SDK once, on demand (never with the first page
 * load). Used to embed reels with the SDK player, which supports muted
 * autoplay and play/pause control.
 */
type FBPlayer = { play(): void; pause(): void; mute(): void; unmute(): void; isMuted(): boolean };
type FBMsg = { type: string; id: string; instance: FBPlayer };
type FBSdk = {
  init(o: Record<string, unknown>): void;
  XFBML: { parse(el?: Element): void };
  Event: { subscribe(ev: string, cb: (m: FBMsg) => void): void; unsubscribe(ev: string, cb: (m: FBMsg) => void): void };
};

declare global {
  interface Window { FB?: FBSdk; fbAsyncInit?: () => void }
}

let loading: Promise<FBSdk> | null = null;

export function loadFbSdk(): Promise<FBSdk> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.FB) return Promise.resolve(window.FB);
  if (loading) return loading;
  loading = new Promise<FBSdk>((resolve, reject) => {
    window.fbAsyncInit = () => {
      window.FB!.init({ xfbml: false, version: "v21.0" });
      resolve(window.FB!);
    };
    const s = document.createElement("script");
    s.src = "https://connect.facebook.net/en_US/sdk.js";
    s.async = true;
    s.defer = true;
    s.crossOrigin = "anonymous";
    s.onerror = () => { loading = null; reject(new Error("Facebook SDK failed to load")); };
    document.body.appendChild(s);
  });
  return loading;
}

export type { FBPlayer, FBMsg };
