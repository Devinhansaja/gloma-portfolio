"use client";
import { useEffect, useState } from "react";

type Mode = "light" | "dark";
const KEY = "gloma-mode";

/** Script run in <head> before paint: applies the saved mode, or the system preference. */
export const themeInitScript = `(function(){try{var m=localStorage.getItem("${KEY}");if(m!=="light"&&m!=="dark")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.mode=m;}catch(e){}})();`;

/** Sun / moon button that switches between light and dark mode and remembers the choice. */
export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    setMode(document.documentElement.dataset.mode === "dark" ? "dark" : "light");
    // follow the system setting until the visitor picks a mode themselves
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (localStorage.getItem(KEY)) return;
      const m: Mode = e.matches ? "dark" : "light";
      document.documentElement.dataset.mode = m;
      setMode(m);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("mode-switching");
    root.dataset.mode = next;
    try { localStorage.setItem(KEY, next); } catch {}
    setMode(next);
    window.setTimeout(() => root.classList.remove("mode-switching"), 500);
  };

  const dark = mode === "dark";
  return (
    <button type="button" className="mode-toggle" onClick={toggle} aria-pressed={dark} aria-label="Dark mode" title={dark ? "Switch to light mode" : "Switch to dark mode"}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {dark ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
          </g>
        ) : (
          <path d="M20.2 14.6A8.3 8.3 0 0 1 9.4 3.8a8.3 8.3 0 1 0 10.8 10.8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        )}
      </svg>
    </button>
  );
}
