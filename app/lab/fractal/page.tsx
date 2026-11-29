import type { Metadata } from "next";
import { pressSans, pressMono, pressDisplay } from "@/press/fonts";
import "@/paper/paper.css";
import FractalSurvey from "@/paper/backdrops/FractalSurvey";

export const metadata: Metadata = {
  title: "Fractal survey lab",
  robots: { index: false, follow: false },
};

const HEADLINE = "I build AI products that trade, type and ship.";

export default function FractalLab() {
  return (
    <div className={`${pressSans.variable} ${pressMono.variable} ${pressDisplay.variable}`}>
      <main className="paper">
        {/* 300vh stage: the sticky 100svh pane holds the map and the hero, the
            extra height is the scroll journey. */}
        <section id="survey-stage" data-survey-stage style={{ position: "relative", height: "300vh" }}>
          <div style={{ position: "sticky", top: 0, height: "100svh", overflow: "hidden" }}>
            <FractalSurvey />
            <div
              style={{
                position: "relative",
                zIndex: 1,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: "var(--space-24) var(--gutter)",
                maxWidth: "72rem",
                margin: "0 auto",
              }}
            >
              <div
                data-survey-mask
                style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)", width: "fit-content" }}
              >
                <h1 className="paper-display" style={{ maxWidth: "14ch" }}>
                  {HEADLINE}
                </h1>
                <p style={{ maxWidth: "var(--measure)", color: "var(--ink-2)" }}>
                  Drishti reads the perps market, OpenWispr types for me, and the agents
                  in between do the typing I used to do.
                </p>
                <div>
                  <a className="paper-btn" href="#after">
                    See the work
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section
          id="after"
          style={{ minHeight: "60svh", display: "grid", placeItems: "center", color: "var(--ink-mute)" }}
        >
          <p className="paper-mono">end of stage</p>
        </section>
      </main>
    </div>
  );
}
