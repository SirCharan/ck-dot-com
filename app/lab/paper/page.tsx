import type { Metadata } from "next";
import { pressSans, pressMono, pressDisplay } from "@/press/fonts";
import "@/paper/paper.css";
import FractalContours from "@/paper/backdrops/FractalContours";
import AttractorField from "@/paper/backdrops/AttractorField";
import GraphFieldPaper from "@/paper/backdrops/GraphFieldPaper";
import AgentReplay from "@/paper/replay/AgentReplay";
import { realSession } from "@/paper/replay/scripts/real-session";
import { thisPage } from "@/paper/replay/scripts/this-page";

export const metadata: Metadata = {
  title: "Paper lab",
  robots: { index: false, follow: false },
};

const HEADLINE = "I build AI products that trade, type and ship.";

const HEADLINE_OPTIONS = [
  "I build the trading signals that run my own money.",
  "I built a dictation app that types as fast as I think.",
  "I build the tools that let AI agents do real work.",
];

function Label({ children }: { children: string }) {
  return <p className="paper-slot-label">{children}</p>;
}

function BackdropStage({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="paper-slot">
      <Label>{label}</Label>
      {children}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100svh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "var(--space-6)",
          padding: "var(--space-24) var(--gutter)",
          maxWidth: "72rem",
          margin: "0 auto",
        }}
      >
        <h1 className="paper-display" style={{ maxWidth: "14ch" }}>
          {HEADLINE}
        </h1>
        <p style={{ maxWidth: "var(--measure)", color: "var(--ink-2)" }}>
          Drishti reads the perps market, OpenWispr types for me, and the agents
          in between do the typing I used to do.
        </p>
        <div>
          <a className="paper-btn" href="#headlines">
            See the work
          </a>
        </div>
      </div>
    </section>
  );
}

export default function PaperLab() {
  return (
    <div className={`${pressSans.variable} ${pressMono.variable} ${pressDisplay.variable}`}>
      <main className="paper">
        <BackdropStage id="backdrop-a" label="#backdrop-a  FractalContours">
          <FractalContours />
        </BackdropStage>
        <BackdropStage id="backdrop-b" label="#backdrop-b  AttractorField">
          <AttractorField />
        </BackdropStage>
        <BackdropStage id="backdrop-c" label="#backdrop-c  GraphFieldPaper">
          <GraphFieldPaper />
        </BackdropStage>

        {[
          { id: "replay-1", label: "#replay-1  real session", script: realSession },
          { id: "replay-2", label: "#replay-2  this page", script: thisPage },
        ].map((r) => (
          <section key={r.id} id={r.id} className="paper-slot">
            <Label>{r.label}</Label>
            <div
              style={{
                minHeight: "100svh",
                display: "grid",
                placeItems: "center",
                padding: "var(--space-24) var(--gutter)",
              }}
            >
              <AgentReplay script={r.script} />
            </div>
          </section>
        ))}

        <section id="headlines" className="paper-slot">
          <Label>{"#headlines  options 1 to 3"}</Label>
          <div
            style={{
              minHeight: "100svh",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "var(--space-16)",
              padding: "var(--space-24) var(--gutter)",
              maxWidth: "72rem",
              margin: "0 auto",
            }}
          >
            {HEADLINE_OPTIONS.map((h) => (
              <h2 key={h} className="paper-display">
                {h}
              </h2>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
