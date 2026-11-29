import { describe, expect, it } from "vitest";
import { exclusionSentences, selectRecord, type Metrics, type Payload } from "./trackRecord";

const metrics = (cumulative: number, grossCumulative: number): Metrics => ({
  building: false,
  have: 3,
  need: 30,
  activeDays: 3,
  cumulative,
  grossCumulative,
  sharpeAnnualized: 1.2,
  maxDrawdown: 100,
  maxDrawdownPct: 0.01,
  positiveDays: 0.66,
  sortino: null,
  calmar: null,
  profitFactor: null,
  expectancy: null,
  annualizedReturnPct: null,
  volatilityAnnualizedPct: null,
  maxWinStreak: 2,
  maxLossStreak: 1,
  recoveryFactor: null,
  note: "",
});

const pt = (date: string, net: number, cum: number, gcum: number) => ({
  date,
  net,
  gross: net,
  cumulative: cum,
  grossCumulative: gcum,
});

const base: Payload = {
  ok: true,
  asOf: "2026-10-01",
  provisional: false,
  series: [pt("2026-08-03", -100, -100, -100), pt("2026-08-04", 300, 200, 200), pt("2026-08-05", 100, 300, 300)],
  metrics: metrics(300, 300),
  meta: { e0: 10000, note: "" },
};

const rule = {
  ruleSeries: [
    { ...pt("2026-08-03", 0, 0, 0), method: "realized" },
    { ...pt("2026-08-04", 300, 300, 300), method: "realized" },
    { ...pt("2026-08-05", 100, 400, 400), method: "realized" },
  ],
  metricsRuleBased: metrics(400, 400),
  exclusions: { count: 3, totalNet: -100, totalGross: -90, label: "rule-based book; excludes three discretionary option trades" },
};

describe("selectRecord", () => {
  it("uses the full series and reports no exclusions when the new fields are absent", () => {
    const r = selectRecord(base);
    expect(r.ruleBased).toBe(false);
    expect(r.series).toBe(base.series);
    expect(r.metrics).toBe(base.metrics);
    expect(r.exclusions).toBeNull();
    expect(r.allReturnPct).toBeCloseTo(3, 5);
  });

  it("uses the rule-based series, metrics and exclusions when all are present", () => {
    const r = selectRecord({ ...base, ...rule });
    expect(r.ruleBased).toBe(true);
    expect(r.series).toBe(rule.ruleSeries);
    expect(r.metrics).toBe(rule.metricsRuleBased);
    expect(r.exclusions?.count).toBe(3);
    // all-trades return stays available as the secondary figure
    expect(r.allReturnPct).toBeCloseTo(3, 5);
    expect(r.allGross).toBe(300);
  });

  it("falls back to the full series when ruleSeries is present but empty", () => {
    const r = selectRecord({ ...base, ...rule, ruleSeries: [] });
    expect(r.ruleBased).toBe(false);
    expect(r.series).toBe(base.series);
    expect(r.exclusions).toBeNull();
  });

  it("falls back when exclusions or metricsRuleBased is missing", () => {
    expect(selectRecord({ ...base, ruleSeries: rule.ruleSeries, metricsRuleBased: rule.metricsRuleBased }).ruleBased).toBe(false);
    expect(selectRecord({ ...base, ruleSeries: rule.ruleSeries, exclusions: rule.exclusions }).ruleBased).toBe(false);
  });

  it("handles a missing payload", () => {
    const r = selectRecord(null);
    expect(r.ruleBased).toBe(false);
    expect(r.series).toEqual([]);
    expect(r.metrics).toBeNull();
  });
});

describe("exclusionSentences", () => {
  it("turns the feed label into short plain sentences", () => {
    expect(exclusionSentences("rule-based book; excludes three discretionary option trades")).toBe(
      "Rule-based book. Excludes three discretionary option trades.",
    );
  });
});
