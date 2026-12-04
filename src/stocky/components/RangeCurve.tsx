"use client";

import { useState } from "react";
import Curve from "@/paper/pages/track-record/Curve";
import type { Pt } from "@/paper/pages/track-record/chartMath";

const RANGES = [
  { key: "1M", months: 1, name: "1 month" },
  { key: "3M", months: 3, name: "3 months" },
  { key: "6M", months: 6, name: "6 months" },
  { key: "1Y", months: 12, name: "1 year" },
  { key: "Max", months: 0, name: "all history" },
] as const;

/** ISO date `months` before `iso`, clamped to the month's last day. */
function monthsBefore(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 - months, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return t.toISOString().slice(0, 10);
}

/** Curve with 1M/3M/6M/1Y/Max toggles. A range starts from 0 at its first day. Ranges longer than the data are hidden. */
export default function RangeCurve({
  points,
  label,
  captionId,
  size = "quiet",
  fill = true,
}: {
  points: Pt[];
  label: string;
  captionId: string;
  size?: "lead" | "quiet";
  fill?: boolean;
}) {
  const [range, setRange] = useState<string>("Max");
  const [touched, setTouched] = useState(false);
  const first = points[0].date;
  const end = points[points.length - 1].date;
  const shown = RANGES.filter((r) => r.months === 0 || first <= monthsBefore(end, r.months));
  const active = shown.find((r) => r.key === range) ?? shown[shown.length - 1];

  let pts = points;
  if (active.months) {
    const from = monthsBefore(end, active.months);
    const slice = points.filter((p) => p.date >= from);
    const base = slice[0].pct;
    pts = slice.map((p) => ({ date: p.date, pct: Math.round((p.pct - base) * 100) / 100 }));
  }

  return (
    <div className="sx-rangecurve">
      <div className="sx-seg sx-ranges" role="group" aria-label="Chart range">
        {shown.map((r) => (
          <button
            key={r.key}
            type="button"
            className="sx-seg-btn"
            aria-pressed={r.key === active.key}
            aria-label={`Show ${r.name}`}
            onClick={() => {
              setRange(r.key);
              setTouched(true);
            }}
          >
            {r.key}
          </button>
        ))}
      </div>
      <div className={touched ? "sx-swap" : undefined} key={active.key}>
        <Curve points={pts} size={size} fill={fill} captionId={captionId} label={`${label}, ${active.name}`} />
      </div>
    </div>
  );
}
