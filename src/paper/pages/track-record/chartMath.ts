/** Pure helpers for the track-record charts: dates, nice ticks, x ticks, summary sentence. */

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const parts = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? { y: +m[1], mo: +m[2], d: +m[3] } : null;
};

/** "2026-10-01" → "1 Oct 2026". Passes unknown text through. */
export function fmtDay(iso: string): string {
  const p = parts(iso);
  return p ? `${p.d} ${MON[p.mo - 1]} ${p.y}` : iso;
}

/** "2026-10-01" → "Oct 2026". */
export function fmtMonth(iso: string): string {
  const p = parts(iso);
  return p ? `${MON[p.mo - 1]} ${p.y}` : iso;
}

/** "2026-10-01" → "Thu 1 Oct 2026". Timezone-free so server and client agree. */
export function fmtDayLong(iso: string): string {
  const p = parts(iso);
  if (!p) return iso;
  return `${DOW[new Date(Date.UTC(p.y, p.mo - 1, p.d)).getUTCDay()]} ${p.d} ${MON[p.mo - 1]} ${p.y}`;
}

export const signedPct = (v: number, d = 1) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(d)}%`;

export type Pt = { date: string; pct: number; rupees?: number; tag?: string };

/** The y range of the plot: always includes 0, with headroom above the high. */
export function yRange(values: number[]) {
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  const span = hi - lo || 1;
  const top = hi + span * 0.08;
  const bottom = lo - (lo < 0 ? span * 0.04 : 0);
  return { lo: bottom, hi: top };
}

/** Gridline values (multiples of a round step, including 0) inside [lo, hi]. */
export function niceTicks(lo: number, hi: number, max = 4): number[] {
  const span = hi - lo;
  const steps = [1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200];
  const step = steps.find((s) => span / s <= max) ?? 200;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

export type XTick = { x: number; label: string; edge?: "start" | "end" };

/**
 * X axis ticks: the start and end dates as edges (always shown), plus month starts in
 * between (hidden on narrow screens by CSS so labels never collide). Interior ticks within
 * `edgePct` of an edge are dropped, then thinned to at most `maxInner`.
 */
export function xTicks(dates: string[], maxInner = 5, edgePct = 14): XTick[] {
  const n = dates.length;
  if (n < 2) return [];
  const xs = (i: number) => (i / (n - 1)) * 100;
  const inner: XTick[] = [];
  for (let i = 1; i < n; i++) {
    const a = parts(dates[i - 1]);
    const b = parts(dates[i]);
    if (!a || !b || a.mo === b.mo) continue;
    const x = xs(i);
    if (x < edgePct || x > 100 - edgePct) continue;
    inner.push({ x, label: b.mo === 1 ? `${MON[0]} ${b.y}` : MON[b.mo - 1] });
  }
  // Over about two years the months repeat without a year, so keep only the Januaries.
  const keep = inner.length > 24 ? inner.filter((t) => t.label.startsWith("Jan")) : inner;
  const stride = Math.ceil(keep.length / maxInner) || 1;
  return [
    { x: 0, label: fmtDay(dates[0]), edge: "start" },
    ...keep.filter((_, i) => i % stride === 0),
    { x: 100, label: fmtDay(dates[n - 1]), edge: "end" },
  ];
}

/** One plain sentence describing the curve, used as its visible text alternative. */
export function summarize(subject: string, pts: Pt[], note = "return"): string {
  if (pts.length < 2) return "";
  const first = pts[0];
  const last = pts[pts.length - 1];
  let lo = pts[0];
  let hi = pts[0];
  for (const p of pts) {
    if (p.pct < lo.pct) lo = p;
    if (p.pct > hi.pct) hi = p;
  }
  const range =
    lo.pct < 0
      ? `It ranged from ${signedPct(lo.pct)} on ${fmtDay(lo.date)} to ${signedPct(hi.pct)} on ${fmtDay(hi.date)}.`
      : `Its high was ${signedPct(hi.pct)} on ${fmtDay(hi.date)}.`;
  return `${subject}: cumulative ${note} from ${fmtDay(first.date)} to ${fmtDay(last.date)}, ending at ${signedPct(last.pct)}. ${range}`;
}
