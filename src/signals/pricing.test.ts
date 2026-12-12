import { describe, expect, it } from "vitest";
import { FROM_MONTHLY, TIERS, YEARLY_DISCOUNT, YEARLY_PCT, yearlyPrice } from "./pricing";

describe("signals pricing", () => {
  it("monthly prices are exactly as asked", () => {
    expect(TIERS.map((t) => [t.name, t.monthly])).toEqual([
      ["Nifty option buying", 499],
      ["Nifty option selling", 799],
      ["Copy my portfolio", 1299],
    ]);
    expect(FROM_MONTHLY).toBe(499);
  });

  it("yearly discount is 40%", () => {
    expect(YEARLY_DISCOUNT).toBe(0.4);
    expect(YEARLY_PCT).toBe(40);
  });

  it("yearly maths in whole rupees", () => {
    expect(yearlyPrice(499)).toEqual({ perMonth: 299, total: 3588, saved: 2400 });
    expect(yearlyPrice(799)).toEqual({ perMonth: 479, total: 5748, saved: 3840 });
    expect(yearlyPrice(1299)).toEqual({ perMonth: 779, total: 9348, saved: 6240 });
  });

  it("total is per-month x 12 and saving closes the gap, for any discount", () => {
    for (const d of [0, 0.1, 0.25, 0.4, 0.5]) {
      for (const t of TIERS) {
        const y = yearlyPrice(t.monthly, d);
        expect(Number.isInteger(y.perMonth)).toBe(true);
        expect(y.total).toBe(y.perMonth * 12);
        expect(y.saved).toBe(t.monthly * 12 - y.total);
      }
    }
    expect(yearlyPrice(499, 0)).toEqual({ perMonth: 499, total: 5988, saved: 0 });
  });
});
