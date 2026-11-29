"use client";

import type { ReplayScript } from "./types";

// Stub. Fill with the real replay; keep the default export and props.
export default function AgentReplay({
  script,
  className,
}: {
  script: ReplayScript;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        background: "var(--paper-raised)",
        border: "1px solid var(--rule)",
        borderRadius: "var(--radius-md)",
        padding: "var(--space-6)",
        fontFamily: "var(--font-mono)",
      }}
    >
      Replay placeholder: {script.length} steps
    </div>
  );
}
