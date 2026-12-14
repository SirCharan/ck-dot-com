import { describe, expect, it } from "vitest";
import type { Payload } from "@/lib/trackRecord";
import { myPortfolioLog } from "./myPortfolio";

const pt = (date: string, gross: number) => ({ date, net: gross, gross, cumulative: gross, grossCumulative: gross });
const m = { maxDrawdownPct: 0.01, positiveDays: 0.5 };
const data = {
  ok: true,
  asOf: "2026-01-03",
  provisional: false,
  // full book: day 2 carries a -10,000 trade the rule book leaves out
  series: [pt("2026-01-02", 1000), pt("2026-01-03", -9000)],
  ruleSeries: [{ ...pt("2026-01-02", 1000), method: "realized" }, { ...pt("2026-01-03", 1000), method: "realized" }],
  metrics: m,
  metricsRuleBased: m,
  exclusions: { count: 1, totalNet: -10000, totalGross: -10000, label: "x" },
  meta: { e0: 100000, from: "2026-01-01", note: "" },
} as unknown as Payload;

describe("myPortfolioLog", () => {
  it("one row per day of the curve, in percent of the capital base", () => {
    const l = myPortfolioLog(data)!;
    expect(l.days.map((d) => [d.date, d.resultPct])).toEqual([["2026-01-02", 1], ["2026-01-03", 0]]);
  });
  it("marks the day where left-out trades moved the account", () => {
    const l = myPortfolioLog(data)!;
    expect(l.excluded).toEqual([expect.objectContaining({ date: "2026-01-03", resultPct: -10, tag: "Not in the curve above" })]);
  });
  it("null without a rule-based feed", () => {
    expect(myPortfolioLog(null)).toBeNull();
  });
});
