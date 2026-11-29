"use client";

// Stub. Fill with the real backdrop; keep the default export and props.
export default function FractalContours({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 ${className ?? ""}`}
      style={{ background: "var(--paper-raised)" }}
    />
  );
}
