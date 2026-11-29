import { describe, expect, it } from "vitest";
import type { Metrics, Payload } from "@/lib/trackRecord";
import { calendarMonths, deriveDhan, monthGrid } from "./derive";

const metrics = (g: number): Metrics => ({
  building: false, have: 3, need: 30, activeDays: 3, cumulative: g, grossCumulative: g,
  sharpeAnnualized: 1.2, maxDrawdown: 100, maxDrawdownPct: 0.01, positiveDays: 0.66,
  sortino: 2, calmar: null, profitFactor: null, expectancy: null, annualizedReturnPct: null,
  volatilityAnnualizedPct: null, maxWinStreak: 2, maxLossStreak: 1, recoveryFactor: 3, note: "",
});
const pt = (date: string, net: number, cum: number) => ({ date, net, gross: net, cumulative: cum, grossCumulative: cum });

const base: Payload = {
  ok: true,
  asOf: "2026-10-01",
  provisional: false,
  series: [pt("2026-08-03", -100, -100), pt("2026-08-04", 300, 200), pt("2026-09-05", 100, 300)],
  metrics: metrics(300),
  meta: { e0: 10000, from: "2026-08-01", note: "" },
};
const ruleFields = {
  ruleSeries: [
    { ...pt("2026-08-03", 0, 0), method: "realized" },
    { ...pt("2026-08-04", 300, 300), method: "realized" },
    { ...pt("2026-09-05", 100, 400), method: "realized" },
  ],
  metricsRuleBased: metrics(400),
  exclusions: { count: 2, totalNet: -100, totalGross: -100, label: "rule-based book; excludes two discretionary option trades" },
};

describe("deriveDhan", () => {
  it("today (no rule fields): full book, no exclusions, no all-trades row", () => {
    const d = deriveDhan(base);
    expect(d.ex).toBeNull();
    expect(d.figs[0].label).toBe("Return");
    expect(d.figs[0].value).toBe("+3.0%");
    expect(d.figs.some((f) => f.label.startsWith("All trades"))).toBe(false);
    expect(d.ratios.some((r) => r.l === "Sortino")).toBe(true);
  });

  it("rule-based feed: headline is rule-based, all-trades is secondary, calendar stays unfiltered", () => {
    const d = deriveDhan({ ...base, ...ruleFields });
    expect(d.ex?.count).toBe(2);
    expect(d.figs[0].label).toBe("Return, rule-based, before charges");
    expect(d.figs[0].value).toBe("+4.0%");
    expect(d.figs[1]).toMatchObject({ label: "All trades, before charges", value: "+3.0%" });
    expect(d.pts[d.pts.length - 1].pct).toBeCloseTo(4);
    expect(d.calSeries).toEqual([
      { date: "2026-08-03", net: -100 },
      { date: "2026-08-04", net: 300 },
      { date: "2026-09-05", net: 100 },
    ]);
  });

  it("partial rule fields fall back to the full book", () => {
    const d = deriveDhan({ ...base, exclusions: ruleFields.exclusions });
    expect(d.ex).toBeNull();
    expect(d.figs[0].value).toBe("+3.0%");
  });

  it("null feed is empty, not faked", () => {
    const d = deriveDhan(null);
    expect(d.ok).toBe(false);
    expect(d.months).toEqual([]);
    expect(d.calSeries).toEqual([]);
  });
});

describe("calendar", () => {
  it("spans first to last data month", () => {
    expect(calendarMonths(base.series)).toEqual(["2026-08", "2026-09"]);
  });
  it("lays out Aug 2026 Monday-first (1 Aug is a Saturday)", () => {
    const g = monthGrid([{ date: "2026-08-03", net: -5 }], "2026-08");
    expect(g[0].slice(0, 5).every((c) => c === null)).toBe(true);
    expect(g[0][5]?.day).toBe(1);
    expect(g.flat().find((c) => c?.iso === "2026-08-03")?.net).toBe(-5);
    expect(g.every((w) => w.length === 7)).toBe(true);
  });
});
