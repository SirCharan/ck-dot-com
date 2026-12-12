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
