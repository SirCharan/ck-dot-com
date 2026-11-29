"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          // global-error replaces the root layout, so no stylesheet or token is loaded:
          // these mirror the paper palette in src/press/tokens.css.
          background: "#f8f9f9",
          color: "#111214",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
          Something went wrong
        </h1>
        <button
          onClick={reset}
          style={{
            background: "none",
            border: "1px solid #bf3210",
            color: "#bf3210",
            padding: "0.5rem 1.5rem",
            cursor: "pointer",
            fontSize: "0.875rem",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
