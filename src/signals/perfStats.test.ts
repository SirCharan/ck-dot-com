import { describe, expect, it } from "vitest";
import { getCurve } from "@/stocky/curves";
import { seriesStats, tradeStats } from "./perfStats";

// 0, +2, +5, +1, +1, -2, +3: one month boundary after the third point.
const S = [
  { date: "2026-01-29", pct: 0 },
  { date: "2026-01-30", pct: 2 },
  { date: "2026-02-02", pct: 5 },
  { date: "2026-02-03", pct: 1 },
  { date: "2026-02-04", pct: 1 },
  { date: "2026-02-05", pct: -2 },
  { date: "2026-02-06", pct: 3 },
];

describe("seriesStats", () => {
  const s = seriesStats(S)!;
  it("headline figures", () => {
    expect(s).toMatchObject({ start: "2026-01-29", end: "2026-02-06", days: 6, totalReturn: 3, maxDrawdown: -7, currentDrawdown: -2 });
  });
  it("win days and streaks", () => {
    // daily: +2 +3 -4 0 -3 +5
    expect(s.winDayPct).toBeCloseTo((3 / 6) * 100);
    expect(s.longestWinStreak).toBe(2);
    expect(s.longestLossStreak).toBe(1);
  });
  it("months are month-end minus previous month-end", () => {
    expect(s.monthly).toEqual([{ month: "2026-01", pct: 2 }, { month: "2026-02", pct: 1 }]);
    expect(s).toMatchObject({ positiveMonths: 2, months: 2, avgMonth: 1.5, bestMonth: { month: "2026-01", pct: 2 }, worstMonth: { month: "2026-02", pct: 1 } });
  });
  it("a first point away from 0 is itself a day", () => {
    const t = seriesStats([{ date: "2026-03-02", pct: -1 }, { date: "2026-03-03", pct: 1 }])!;
    expect(t).toMatchObject({ days: 2, totalReturn: 1, maxDrawdown: -1, longestLossStreak: 1, longestWinStreak: 1 });
  });
  it("no days gives null", () => {
    expect(seriesStats([])).toBeNull();
    expect(seriesStats([{ date: "2026-03-02", pct: 0 }])).toBeNull();
  });
  it("agrees with the repo's own figures for both option plans", () => {
    for (const slug of ["option-buying", "option-selling"] as const) {
      const c = getCurve(slug);
      const x = seriesStats(c.series)!;
      expect(x.totalReturn).toBeCloseTo(c.stats.totalReturn, 1);
      expect(x.maxDrawdown).toBeCloseTo(c.stats.maxDrawdown, 0);
      expect(Math.round(x.winDayPct)).toBe(c.stats.winDayPct);
      expect([x.positiveMonths, x.months]).toEqual([c.stats.positiveMonths, c.stats.months]);
      for (const m of c.monthly) expect(x.monthly.find((y) => y.month === m.month)?.pct).toBeCloseTo(m.pct, 1);
    }
  });
});

describe("tradeStats", () => {
  it("counts, win rate, averages and profit factor", () => {
    const t = tradeStats([{ resultPct: 10 }, { resultPct: -5 }, { resultPct: 20 }, { resultPct: -15 }, { resultPct: null }, { resultPct: 0 }])!;
    expect(t.count).toBe(5);
    expect(t.winRate).toBe(40);
    expect(t.avgWin).toBe(15);
    expect(t.avgLoss).toBe(-10);
    expect(t.profitFactor).toBeCloseTo(30 / 20);
  });
  it("omits what cannot be computed", () => {
    expect(tradeStats([])).toBeNull();
    expect(tradeStats([{ resultPct: null }])).toBeNull();
    expect(tradeStats([{ resultPct: 4 }])).toMatchObject({ avgLoss: null, profitFactor: null });
  });
});
