"use client";
/**
 * Coordinates entrance animations with the loader and page transitions.
 * `ready` is false while the intro loader or a transition panel covers the page.
 */
type L = () => void;
const s = { intro: false, transitioning: false };
const ls = new Set<L>();
const emit = () => ls.forEach((l) => l());
export const motionStore = {
  get ready() { return s.intro && !s.transitioning; },
  get introDone() { return s.intro; },
  finishIntro() { s.intro = true; emit(); },
  setTransitioning(v: boolean) { s.transitioning = v; emit(); },
  subscribe(l: L) { ls.add(l); return () => { ls.delete(l); }; },
  /** Run cb once the page is uncovered (immediately if it already is). */
  whenReady(cb: () => void) {
    if (motionStore.ready) { cb(); return () => {}; }
    const un = motionStore.subscribe(() => { if (motionStore.ready) { un(); cb(); } });
    return un;
  },
};
