import { ImageResponse } from "next/og";

// Share card for /signals and its child pages, in the page's dark look. Served at /signals/opengraph-image,
// a path stockyai.in also rewrites to this app. Satori cannot read CSS variables, so the signals.css tokens are mirrored here.
const SG = { ground: "#1e2425", ink: "#eeeeee", nav: "#aaaaaa" };

export const runtime = "nodejs";
export const alt = "Stocky Signals. Trade smarter. With signals from the best AI Agents.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "72px 88px", background: SG.ground, color: SG.ink, fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 600 }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={SG.ink} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18.36 6.64A9 9 0 1 0 21 12" />
            <line x1="12" y1="12" x2="20" y2="4" />
          </svg>
          Stocky Signals
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 132, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 1 }}>Trade smarter.</div>
          <div style={{ fontSize: 52, color: SG.nav, letterSpacing: "-0.02em" }}>With signals from the best AI Agents.</div>
        </div>
        <div style={{ display: "flex" }} />
      </div>
    ),
    size,
  );
}
