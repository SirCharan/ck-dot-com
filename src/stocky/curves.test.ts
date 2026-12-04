import { describe, expect, it } from "vitest";
import { getCurve, sample, thin } from "./curves";

const pts = (n: number) => Array.from({ length: n }, (_, i) => ({ date: `d${i}`, pct: i }));

describe("thin", () => {
  it("leaves short series alone", () => {
    expect(thin(pts(100), 300)).toHaveLength(100);
  });
  it("keeps the tail exactly and every stride-th point before it", () => {
    const out = thin(pts(1000), 300, 3);
    expect(out.slice(-300)).toEqual(pts(1000).slice(-300));
    expect(out[0]).toEqual({ date: "d0", pct: 0 });
    expect(out.length).toBe(Math.ceil(700 / 3) + 300);
  });
});

describe("sample", () => {
  it("returns at most n points with both ends", () => {
    const out = sample(pts(1468), 64);
    expect(out).toHaveLength(64);
    expect(out[0].pct).toBe(0);
    expect(out[63].pct).toBe(1467);
  });
});

describe("getCurve", () => {
  it("has a record and stats for each plan", () => {
    for (const s of ["option-buying", "option-selling", "stocks", "swing"] as const) {
      const c = getCurve(s);
      expect(c.series.length).toBeGreaterThan(100);
      expect(c.stats.months).toBeGreaterThan(0);
    }
  });
});
