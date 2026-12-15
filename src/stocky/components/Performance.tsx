"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Pt } from "@/paper/pages/track-record/chartMath";
import type { Stats } from "../curves";
import RangeCurve from "./RangeCurve";
import Tiles from "./Tiles";

export interface PerfPlan {
  slug: string;
  name: string;
  start: string;
  series: Pt[];
  stats: Stats;
}

/** Plan chip-tabs over one large chart and the selected plan's four tiles. Server HTML shows the first plan in full. */
/** `compact` (signals pages): terser tile helpers, and a second copy of the more link right under the chart for a host page to show on phones. Off by default. */
export default function Performance({ plans, captionId, notes, moreHref, compact = false }: { plans: PerfPlan[]; captionId: string; notes?: Record<string, ReactNode>; moreHref?: string; compact?: boolean }) {
  const [sel, setSel] = useState(0);
  const [touched, setTouched] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = plans[sel];

  const pick = (i: number) => {
    setSel(i);
    setTouched(true);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    const n = plans.length;
    const next = k === "ArrowRight" ? (sel + 1) % n : k === "ArrowLeft" ? (sel - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    pick(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="sx-perf">
      <div className="sx-chips" role="tablist" aria-label="Plan" onKeyDown={onKey}>
        {plans.map((x, i) => (
          <button
            key={x.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`sx-tab-${x.slug}`}
            aria-selected={i === sel}
            aria-controls="sx-perf-panel"
            tabIndex={i === sel ? 0 : -1}
            className="sx-chip"
            onClick={() => pick(i)}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div
        id="sx-perf-panel"
        role="tabpanel"
        aria-labelledby={`sx-tab-${p.slug}`}
        className={`sx-perf-panel${touched ? " sx-swap" : ""}`}
        key={p.slug}
      >
        <div className="sx-perf-chart">
          <RangeCurve
            points={p.series}
            size="lead"
            captionId={captionId}
            label={`${p.name}, cumulative return in percent of the capital base`}
          />
          {notes?.[p.slug]}
        </div>
        {compact && moreHref && (
          <p className="sg-more sg-more-in">
            <a href={`${moreHref}${p.slug}`}>See full stats and every past trade</a>
          </p>
        )}
        <Tiles stats={p.stats} start={p.start} short={compact} />
      </div>
      {moreHref && (
        <p className="sg-more">
          <a href={`${moreHref}${p.slug}`}>See full stats and every past trade</a>
        </p>
      )}
    </div>
  );
}
