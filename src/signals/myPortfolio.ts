import { curveValue, formatWindowStart, monthlyRollup, selectRecord, type Payload } from "@/lib/trackRecord";
import type { Pt } from "@/paper/pages/track-record/chartMath";
import type { PerfPlan } from "@/stocky/components/Performance";

export type PortfolioNote = {
  since: string;
  count: number;
  totalGross: number;
  allReturnPct: number | null;
  ruleReturnPct: number;
};

/**
 * The owner's own account as a Performance tab: the track record's rule-based series (all trades
 * minus the excluded ones), as percent of the record's capital base, the same maths as TrackRecordView.
 * Null unless the feed carries exclusions, a rule series and its metrics, so the tab is omitted, never faked.
 */
export function buildMyPortfolio(data: Payload | null): { plan: PerfPlan; note: PortfolioNote } | null {
  const rec = selectRecord(data);
  const e0 = data?.meta?.e0 ?? 0;
  const m = rec.metrics;
  const ex = rec.exclusions;
  if (!data || !rec.ruleBased || !ex || !m || e0 <= 0 || rec.series.length < 2) return null;
  const startIso = data.meta?.from ?? rec.series[0].date;
  const series: Pt[] = [
    { date: startIso, pct: 0 },
    ...rec.series.map((s) => ({ date: s.date, pct: (curveValue(s) / e0) * 100 })),
  ];
  const ruleReturnPct = series[series.length - 1].pct;
  const months = monthlyRollup(rec.series, data.provisional);
  const stats = {
    totalReturn: ruleReturnPct,
    maxDrawdown: m.maxDrawdownPct != null ? -Math.abs(m.maxDrawdownPct * 100) : 0,
    winDayPct: m.positiveDays != null ? Math.round(m.positiveDays * 100) : 0,
    positiveMonths: months.filter((r) => r.gross > 0).length,
    months: months.length,
  };
  return {
    plan: { slug: "my-portfolio", name: "My portfolio", start: startIso, series, stats },
    note: {
      since: formatWindowStart(startIso) ?? startIso,
      count: ex.count,
      totalGross: ex.totalGross,
      allReturnPct: rec.allReturnPct,
      ruleReturnPct,
    },
  };
}

export type LogRow = {
  date: string;
  instrument: string;
  side: string | null;
  entry: number | null;
  exit: number | null;
  /** Percent: of the strategy's capital for a trade, of the record's capital base for a day. */
  resultPct: number | null;
  /** Short label shown on the row, e.g. "Not in the curve above". */
  tag?: string;
};

/**
 * Rows for the My portfolio log from what the feed carries: one row per trading day of the curve
 * (the day's change, percent of the capital base) and, on the days where the full book differs from
 * the rule-based book, one row for what the left-out trades added that day. The feed has the three
 * excluded trades only as a count and a total, so those rows are per day, not per fill.
 */
export function myPortfolioLog(data: Payload | null): { days: LogRow[]; excluded: LogRow[] } | null {
  const mine = buildMyPortfolio(data);
  const e0 = data?.meta?.e0 ?? 0;
  if (!mine || !data?.ruleSeries || e0 <= 0) return null;
  const s = mine.plan.series;
  const days: LogRow[] = s.slice(1).map((p, i) => ({
    date: p.date,
    instrument: "Rule-based book, all trades of the day",
    side: null,
    entry: null,
    exit: null,
    resultPct: Math.round((p.pct - s[i].pct) * 100) / 100,
  }));
  const rule = new Map(data.ruleSeries.map((r) => [r.date, r.gross]));
  const excluded: LogRow[] = data.series.flatMap((p) => {
    const diff = p.gross - (rule.get(p.date) ?? 0);
    return Math.abs(diff) < 1
      ? []
      : [{ date: p.date, instrument: "Left-out discretionary option trades", side: null, entry: null, exit: null, resultPct: Math.round((diff / e0) * 10000) / 100, tag: "Not in the curve above" }];
  });
  return { days, excluded };
}
