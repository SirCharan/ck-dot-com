import { inr } from "@/lib/format";
import {
  curveValue,
  deriveDhanStats,
  formatWindowStart,
  monthlyRollup,
  selectRecord,
  type Payload,
} from "@/lib/trackRecord";
import { signedPct, type Pt } from "../track-record/chartMath";

export type Fig = { label: string; value: string; sub?: string };

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * Everything the /dhan page shows, derived from the feed. The headline figures, the curve,
 * the ratios and the monthly table follow selectRecord (rule-based only when the feed ships
 * exclusions + ruleSeries + metricsRuleBased). The calendar series is always the full book.
 */
export function deriveDhan(data: Payload | null) {
  const rec = selectRecord(data);
  const e0 = data?.meta?.e0 ?? 0;
  const ex = rec.exclusions;
  // deriveDhanStats reads data.metrics; hand it the selected record's metrics.
  const stats = deriveDhanStats(data ? { ...data, metrics: rec.metrics ?? data.metrics } : null);
  const m = rec.metrics;
  const ok = !!data && rec.series.length >= 2 && e0 > 0;

  const startIso = data?.meta?.from ?? rec.series[0]?.date ?? "";
  const pts: Pt[] = ok
    ? [
        { date: startIso, pct: 0, rupees: 0, tag: "Start" },
        ...rec.series.map((s) => ({ date: s.date, pct: (curveValue(s) / e0) * 100, rupees: curveValue(s) })),
      ]
    : [];
  const ret = pts.length ? pts[pts.length - 1].pct : null;
  const retStr = ret != null ? signedPct(ret) : stats.retPctStr;

  const figs: Fig[] = [
    { label: ex ? "Return, rule-based, before charges" : "Return", value: retStr, sub: stats.inrSub || undefined },
    { label: "Sharpe", value: stats.sharpeStr },
    { label: "Max drawdown", value: stats.ddStr },
    { label: "Win days", value: stats.winStr },
    { label: "Active days", value: stats.daysStr },
    { label: "As of", value: stats.asOfStr },
  ];
  if (ex && rec.allReturnPct != null) {
    figs.splice(1, 0, {
      label: "All trades, before charges",
      value: signedPct(rec.allReturnPct),
      sub: rec.allGross != null ? `${inr(rec.allGross)} gross, including the ${ex.count} excluded` : undefined,
    });
  }

  return {
    rec,
    e0,
    ex,
    ok,
    pts,
    ret,
    figs,
    m,
    ratios: stats.RATIOS,
    since: formatWindowStart(data?.meta?.from),
    months: data ? monthlyRollup(rec.series, data.provisional) : [],
    calSeries: calendarSeries(data),
  };
}

/** Calendar input: always the FULL book (never the rule-based series), gross with net fallback. */
export function calendarSeries(data: Payload | null): { date: string; net: number }[] {
  return data ? data.series.map((s) => ({ date: s.date, net: s.gross ?? s.net })) : [];
}

export type CalDay = { iso: string; day: number; net: number | null };

/** Months ("YYYY-MM") from the first to the last data month, inclusive, ascending. */
export function calendarMonths(series: { date: string }[]): string[] {
  if (series.length === 0) return [];
  const ds = series.map((s) => s.date.slice(0, 7)).sort();
  const [y0, m0] = ds[0].split("-").map(Number);
  const [y1, m1] = ds[ds.length - 1].split("-").map(Number);
  const out: string[] = [];
  for (let y = y0, mo = m0; y < y1 || (y === y1 && mo <= m1); mo++) {
    if (mo > 12) { mo = 1; y++; }
    out.push(`${y}-${String(mo).padStart(2, "0")}`);
  }
  return out;
}

export const monthTitle = (ym: string): string => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
};

/** Weeks of a month, Monday first; null pads the leading and trailing blanks. */
export function monthGrid(series: { date: string; net: number }[], ym: string): (CalDay | null)[][] {
  const [y, m] = ym.split("-").map(Number);
  const by = new Map(series.map((s) => [s.date, s.net]));
  const first = new Date(Date.UTC(y, m - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (CalDay | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) {
    const iso = `${ym}-${String(d).padStart(2, "0")}`;
    cells.push({ iso, day: d, net: by.has(iso) ? (by.get(iso) as number) : null });
  }
  while (cells.length % 7) cells.push(null);
  const weeks: (CalDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
