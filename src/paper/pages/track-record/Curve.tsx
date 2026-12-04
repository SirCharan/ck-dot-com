"use client";

import { useEffect, useId, useRef, useState } from "react";
import { fmtDayLong, niceTicks, signedPct, xTicks, yRange, type Pt } from "./chartMath";

const W = 1000;
const H = 400;

/**
 * Equity curve in percent. The server HTML is the finished curve. With JS and motion allowed
 * it draws once, left to right, when it first scrolls into view (clip-path reveal, see CSS).
 * The plot is a keyboard slider: hover or drag on a pointer, tap on touch, arrow keys, Home
 * and End. The readout above the plot shows the latest point until one is picked.
 */
export default function Curve({
  points,
  label,
  captionId,
  animate = false,
  rupeeNote = "before charges",
  provisionalLast = false,
  size = "lead",
  fill = false,
}: {
  points: Pt[];
  label: string;
  captionId: string;
  animate?: boolean;
  rupeeNote?: string;
  provisionalLast?: boolean;
  size?: "lead" | "quiet";
  /** Optional subtle area between the line and 0. Off by default, so /track-record is unchanged. */
  fill?: boolean;
}) {
  const uid = useId();
  const figRef = useRef<HTMLElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const n = points.length;
  const lastI = n - 1;
  const i = pick ?? lastI;
  const cur = points[i];

  const { lo, hi } = yRange(points.map((p) => p.pct));
  const yOf = (v: number) => ((hi - v) / (hi - lo)) * 100; // percent from top
  const xOf = (k: number) => (k / lastI) * 100;
  const d = points
    .map((p, k) => `${k ? "L" : "M"}${((k / lastI) * W).toFixed(1)} ${((yOf(p.pct) / 100) * H).toFixed(1)}`)
    .join(" ");
  const zeroY = ((yOf(0) / 100) * H).toFixed(1);
  const area = fill ? `${d} L${W} ${zeroY} L0 ${zeroY} Z` : "";
  const grid = niceTicks(lo, hi);
  const ticks = xTicks(points.map((p) => p.date), 5, size === "quiet" ? 22 : 14); // quiet charts are half width, so edge labels need more room
  const last = points[lastI];

  useEffect(() => {
    const el = figRef.current;
    if (!el || !animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.classList.add("is-in");
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [animate]);

  const fromX = (clientX: number) => {
    const r = plotRef.current?.getBoundingClientRect();
    if (!r || r.width === 0) return lastI;
    const t = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    return Math.round(t * lastI);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "PageUp" || e.key === "PageDown" ? 5 : 1;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "PageUp") next = Math.min(lastI, i + step);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "PageDown") next = Math.max(0, i - step);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = lastI;
    else if (e.key === "Escape") {
      setPick(null);
      return;
    }
    if (next != null) {
      e.preventDefault();
      setPick(next);
    }
  };

  const isLatest = pick == null || pick === lastI;
  const dayText = cur.tag ? `${fmtDayLong(cur.date)} · ${cur.tag}` : fmtDayLong(cur.date);
  const tip = provisionalLast && i === lastI ? " · mark-to-market" : "";
  const valueText = `${dayText}, ${signedPct(cur.pct)}${cur.rupees != null ? `, ${rupee(cur.rupees)} ${rupeeNote}` : ""}`;

  return (
    <figure ref={figRef} className={`tr-chart tr-chart-${size}`} data-draw={animate ? "" : undefined} style={{ margin: 0 }}>
      <div className="tr-readout paper-mono" aria-hidden="true">
        <span className="tr-readout-day">{isLatest && !cur.tag ? `Latest · ${fmtDayLong(cur.date)}` : dayText}</span>
        <span className="tr-readout-pct">{signedPct(cur.pct)}</span>
        {cur.rupees != null && (
          <span className="tr-readout-sub">
            {rupee(cur.rupees)} {rupeeNote}
            {tip}
          </span>
        )}
      </div>

      <div className="tr-plotwrap">
        <svg className="tr-grid" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {grid.map((g) => (
            <line
              key={g}
              x1="0"
              x2={W}
              y1={(yOf(g) / 100) * H}
              y2={(yOf(g) / 100) * H}
              className={g === 0 ? "tr-zero" : "tr-gridline"}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {grid.map((g) => (
          <span key={g} className="tr-ylabel paper-mono" style={{ top: `${yOf(g)}%` }} aria-hidden="true">
            {g === 0 ? "0%" : `${g > 0 ? "+" : "−"}${Math.abs(g)}%`}
          </span>
        ))}
        <svg className="tr-curve-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {fill && <path d={area} className="tr-area" />}
          <path d={d} className="tr-curve" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="tr-last" style={{ left: `${xOf(lastI)}%`, top: `${yOf(last.pct)}%` }} aria-hidden="true" />
        {pick != null && (
          <>
            <span className="tr-xline" style={{ transform: `translateX(${xOf(i)}%)` }} aria-hidden="true" />
            <span
              className="tr-pickdot"
              style={{ transform: `translate(${xOf(i)}%, ${yOf(cur.pct)}%)` }}
              aria-hidden="true"
            />
          </>
        )}
        <div
          ref={plotRef}
          className="tr-hit"
          role="slider"
          tabIndex={0}
          aria-label={`${label}. Step through the days with the arrow keys.`}
          aria-describedby={captionId}
          aria-valuemin={0}
          aria-valuemax={lastI}
          aria-valuenow={i}
          aria-valuetext={valueText}
          aria-orientation="horizontal"
          data-uid={uid}
          onPointerMove={(e) => setPick(fromX(e.clientX))}
          onPointerDown={(e) => setPick(fromX(e.clientX))}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setPick(null);
          }}
          onFocus={(e) => {
            // Keyboard focus lands on the latest day, so the crosshair and readout show where you are.
            if (e.currentTarget.matches(":focus-visible")) setPick((p) => p ?? lastI);
          }}
          onBlur={() => setPick(null)}
          onKeyDown={onKey}
        />
      </div>

      <div className="tr-xaxis paper-mono" aria-hidden="true">
        {ticks.map((t) => (
          <span key={`${t.x}-${t.label}`} className={`tr-xtick${t.edge ? ` tr-xtick-${t.edge}` : ""}`} style={{ left: `${t.x}%` }}>
            {t.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

const rupee = (n: number) => `${n < 0 ? "−" : ""}₹${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
