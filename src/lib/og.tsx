import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

// Satori cannot read CSS variables, so the paper palette is mirrored here. Keep in step with
// src/press/tokens.css (ground, ink, mute, vermilion).
const PAPER = { ground: "#f8f9f9", ink: "#111214", mute: "#5b6068", rule: "#dddfe1", vermilion: "#e03d16" };

/**
 * Brand OG card, paper system: cool white ground, near-black Instrument Serif headline,
 * one small vermilion mark. kicker (small), title (big), and a tagline line.
 */
export async function ogResponse(opts: { kicker?: string; title: string; stat?: string }) {
  const { kicker = "charandeepkapoor.com", title, stat = "Using AI to build a money printing machine" } = opts;
  const serif = await readFile(join(process.cwd(), "src/lib/og-fonts/InstrumentSerif-Regular.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: PAPER.ground,
          color: PAPER.ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, letterSpacing: "0.12em", textTransform: "uppercase", color: PAPER.mute }}>
          <div style={{ width: 14, height: 14, borderRadius: 14, background: PAPER.vermilion }} />
          {kicker}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontFamily: "Instrument Serif", fontWeight: 400, fontSize: title.length > 34 ? 96 : 128, lineHeight: 1.0, letterSpacing: "-0.02em" }}>
            {title}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: `2px solid ${PAPER.rule}`, paddingTop: 28 }}>
          <div style={{ fontSize: 30, color: PAPER.mute, maxWidth: 780, lineHeight: 1.3 }}>{stat}</div>
          <div style={{ fontFamily: "Instrument Serif", fontSize: 40 }}>Charandeep Kapoor</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Instrument Serif", data: serif, style: "normal", weight: 400 }] },
  );
}
