"use client";

import { PressShell } from "@/press/components/PressShell";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PressShell>
      <header className="press-frame">
        <h1>Something went wrong</h1>
        <p className="press-frame-lede press-serif">The page hit an error. Try again, and if it keeps failing, head home.</p>
        <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.65rem" }}>
          <button type="button" onClick={reset} className="press-btn press-btn-go">
            Try again
          </button>
        </div>
      </header>
    </PressShell>
  );
}
