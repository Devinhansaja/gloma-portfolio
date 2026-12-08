import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — We build what's next`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#111111", color: "#F5F4EF", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 700, letterSpacing: -2 }}>
          GLOMA <div style={{ width: 18, height: 18, borderRadius: 18, background: site.accent }} />
        </div>
        <div style={{ fontSize: 128, lineHeight: 0.9, letterSpacing: -7, fontWeight: 600 }}>We build what&apos;s next.</div>
        <div style={{ fontSize: 24, opacity: 0.6 }}>Strategy · Design · Technology · AI</div>
      </div>
    ),
    size,
  );
}
