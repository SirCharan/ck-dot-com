/** Detailed performance figures, all computed from a cumulative-return series (percent of the capital base) and from trade rows. Nothing is typed in. */

export interface Pt {
  date: string;
  pct: number;
}

export interface MonthRet {
  month: string;
  pct: number;
}

export interface SeriesStats {
  start: string;
  end: string;
  /** Trading days with a result (the zero baseline is not a day). */
  days: number;
  totalReturn: number;
  /** Largest fall from a high, in points of the capital base (negative or 0). */
  maxDrawdown: number;
  /** Where the curve stands now against its high (negative or 0). */
  currentDrawdown: number;
  /** Share of days that ended in profit, 0 to 100. */
  winDayPct: number;
  positiveMonths: number;
  months: number;
  bestMonth: MonthRet;
  worstMonth: MonthRet;
  avgMonth: number;
  longestWinStreak: number;
  longestLossStreak: number;
  monthly: MonthRet[];
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Null when there is no day to measure. A first point at 0 is the baseline; otherwise the first point is itself a day measured from 0. */
export function seriesStats(series: Pt[]): SeriesStats | null {
  if (series.length < 2 && !(series.length === 1 && series[0].pct !== 0)) return null;
  const pts = series[0].pct === 0 ? series : [{ date: series[0].date, pct: 0 }, ...series];
  if (pts.length < 2) return null;

  const days = pts.slice(1).map((p, i) => ({ date: p.date, ret: r2(p.pct - pts[i].pct) }));

  let peak = 0;
  let maxDrawdown = 0;
  for (const p of pts) {
    peak = Math.max(peak, p.pct);
    maxDrawdown = Math.min(maxDrawdown, p.pct - peak);
  }
  const last = pts[pts.length - 1];
  const currentDrawdown = Math.min(0, r2(last.pct - peak));

  let win = 0;
  let loss = 0;
  let longestWin = 0;
  let longestLoss = 0;
  let wins = 0;
  for (const d of days) {
    if (d.ret > 0) {
      wins++;
      win++;
      loss = 0;
    } else if (d.ret < 0) {
      loss++;
      win = 0;
    } else {
      win = 0;
      loss = 0;
    }
    longestWin = Math.max(longestWin, win);
    longestLoss = Math.max(longestLoss, loss);
  }

  // Month result = month-end level minus the previous month-end level (the baseline counts as 0 before the first month).
  const monthEnd = new Map<string, number>();
  for (const p of pts.slice(1)) monthEnd.set(p.date.slice(0, 7), p.pct);
  let prev = 0;
  const monthly: MonthRet[] = [...monthEnd].map(([month, end]) => {
    const pct = r2(end - prev);
    prev = end;
    return { month, pct };
  });
  const best = monthly.reduce((a, m) => (m.pct > a.pct ? m : a));
  const worst = monthly.reduce((a, m) => (m.pct < a.pct ? m : a));

  return {
    start: pts[0].date,
    end: last.date,
    days: days.length,
    totalReturn: last.pct,
    maxDrawdown: r2(maxDrawdown),
    currentDrawdown,
    winDayPct: (wins / days.length) * 100,
    positiveMonths: monthly.filter((m) => m.pct > 0).length,
    months: monthly.length,
    bestMonth: best,
    worstMonth: worst,
    avgMonth: r2(monthly.reduce((s, m) => s + m.pct, 0) / monthly.length),
    longestWinStreak: longestWin,
    longestLossStreak: longestLoss,
    monthly,
  };
}

export interface TradeStats {
  count: number;
  winRate: number;
  avgWin: number | null;
  avgLoss: number | null;
  /** Total of winning results over total of losing results; null with no losing trade. */
  profitFactor: number | null;
}

/** Trades without a result are skipped. Null when none has one. */
export function tradeStats(trades: { resultPct: number | null }[]): TradeStats | null {
  const r = trades.map((t) => t.resultPct).filter((x): x is number => x != null);
  if (!r.length) return null;
  const wins = r.filter((x) => x > 0);
  const losses = r.filter((x) => x < 0);
  const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
  return {
    count: r.length,
    winRate: (wins.length / r.length) * 100,
    avgWin: wins.length ? sum(wins) / wins.length : null,
    avgLoss: losses.length ? sum(losses) / losses.length : null,
    profitFactor: losses.length && wins.length ? sum(wins) / Math.abs(sum(losses)) : null,
  };
}
