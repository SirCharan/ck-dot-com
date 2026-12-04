/** Per-plan performance records (src/data/stratzy-curves.json) plus the pure helpers that size them for a page. */
import curves from "@/data/stratzy-curves.json";
import type { Pt } from "@/paper/pages/track-record/chartMath";
import type { PlanSlug } from "./config";

export interface Stats {
  totalReturn: number;
  maxDrawdown: number;
  winDayPct: number;
  positiveMonths: number;
  months: number;
}

export interface PlanCurve {
  window: { start: string; end: string };
  series: Pt[];
  daily: { date: string; dayPct: number; pct: number }[];
  monthly: { month: string; pct: number }[];
  stats: Stats;
}

export function getCurve(slug: PlanSlug): PlanCurve {
  return (curves.plans as Record<string, PlanCurve>)[slug];
}

/**
 * Keeps the last `tail` points exactly (so 1M to 1Y ranges stay daily) and every `stride`-th
 * point before them. The first and last points always survive.
 */
export function thin(points: Pt[], tail = 300, stride = 3): Pt[] {
  if (points.length <= tail) return points;
  const cut = points.length - tail;
  const head = points.slice(0, cut).filter((_, i) => i % stride === 0);
  return [...head, ...points.slice(cut)];
}

/** Evenly spaced sample of at most `n` points, first and last included. */
export function sample(points: Pt[], n = 60): Pt[] {
  if (points.length <= n) return points;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) out.push(points[Math.round((i * (points.length - 1)) / (n - 1))]);
  return out;
}
