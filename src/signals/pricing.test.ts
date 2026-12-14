import { describe, expect, it } from "vitest";
import { FROM_TIER, OFFER, TIERS, YEARLY_DISCOUNT, YEARLY_ENABLED, YEARLY_PCT, formatPrice, offer, yearlyPrice } from "./pricing";

describe("signals pricing", () => {
  it("monthly prices are exactly as asked", () => {
    expect(TIERS.map((t) => [t.name, t.listPrice])).toEqual([
      ["Nifty option buying", 999],
      ["Nifty option selling", 1499],
      ["Copy my portfolio", 2499],
    ]);
    expect(FROM_TIER.listPrice).toBe(999);
  });

  it("yearly discount is 40%", () => {
    expect(YEARLY_DISCOUNT).toBe(0.4);
    expect(YEARLY_PCT).toBe(40);
  });

  it("yearly maths in whole rupees", () => {
    expect(yearlyPrice(999)).toEqual({ perMonth: 599, total: 7188, saved: 4800 });
    expect(yearlyPrice(1499)).toEqual({ perMonth: 899, total: 10788, saved: 7200 });
    expect(yearlyPrice(2499)).toEqual({ perMonth: 1499, total: 17988, saved: 12000 });
  });

  it("total is per-month x 12 and saving closes the gap, for any discount", () => {
    for (const d of [0, 0.1, 0.25, 0.4, 0.5]) {
      for (const t of TIERS) {
        const y = yearlyPrice(t.listPrice, d);
        expect(Number.isInteger(y.perMonth)).toBe(true);
        expect(y.total).toBe(y.perMonth * 12);
        expect(y.saved).toBe(t.listPrice * 12 - y.total);
      }
    }
    expect(yearlyPrice(999, 0)).toEqual({ perMonth: 999, total: 11988, saved: 0 });
  });
});

describe("launch offer", () => {
  it("is EARLY50, active; yearly is off", () => {
    expect(OFFER).toEqual({ name: "EARLY50", label: "Launch offer: 50% off", active: true });
    expect(YEARLY_ENABLED).toBe(false);
  });

  it("list and launch prices per tier, launch is half of list in whole rupees", () => {
    expect(TIERS.map((t) => [t.listPrice, t.launchPrice])).toEqual([[999, 499], [1499, 749], [2499, 1249]]);
    expect(TIERS.map((t) => formatPrice(t.listPrice))).toEqual(["₹999", "₹1,499", "₹2,499"]);
    expect(TIERS.map((t) => formatPrice(t.launchPrice))).toEqual(["₹499", "₹749", "₹1,249"]);
    for (const t of TIERS) expect(Math.abs(t.launchPrice - t.listPrice / 2)).toBeLessThanOrEqual(0.5);
  });

  it("offer: active shows list and launch price; inactive shows list only", () => {
    expect(offer(TIERS[0])).toEqual({ list: 999, now: 499, launch: true });
    expect(offer(TIERS[0], false)).toEqual({ list: 999, now: 999, launch: false });
  });
});
