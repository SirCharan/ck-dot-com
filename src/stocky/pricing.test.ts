import { describe, expect, it } from "vitest";
import { LEGAL_PUBLISHED, PLANS, RA, TIERS, tierPlans } from "./config";
import { formatINR, plansForCapital } from "./pricing";

describe("tiers", () => {
  it("are the three monthly tiers at their prices", () => {
    expect(TIERS.map((t) => [t.slug, t.name, t.priceMonthly])).toEqual([
      ["equity", "Equity", 299],
      ["options", "Option buying and selling", 699],
      ["full", "Full portfolio", 999],
    ]);
  });
  it("map to the right strategies; full holds all four", () => {
    const slugs = (s: string) => tierPlans(TIERS.find((t) => t.slug === s)!).map((p) => p.slug);
    expect(slugs("equity")).toEqual(["stocks", "swing"]);
    expect(slugs("options")).toEqual(["option-buying", "option-selling"]);
    expect([...slugs("full")].sort()).toEqual(PLANS.map((p) => p.slug).sort());
  });
  it("only option selling is delivering today", () => {
    expect(PLANS.filter((p) => p.deliveringToday).map((p) => p.slug)).toEqual(["option-selling"]);
  });
  it("legal pages publish exactly when RA is set", () => {
    expect(LEGAL_PUBLISHED).toBe(RA !== null);
  });
});

describe("formatINR", () => {
  it("groups the Indian way", () => {
    expect(formatINR(0)).toBe("₹0");
    expect(formatINR(999)).toBe("₹999");
    expect(formatINR(1499)).toBe("₹1,499");
    expect(formatINR(100000)).toBe("₹1,00,000");
    expect(formatINR(12345678)).toBe("₹1,23,45,678");
    expect(formatINR(NaN)).toBe("₹0");
  });
});

describe("plansForCapital", () => {
  const slugs = (a: number) => plansForCapital(a).plans.map((p) => p.slug);
  it("handles the thresholds", () => {
    expect(slugs(9999)).toEqual([]);
    expect(plansForCapital(9999).next).toMatchObject({ shortfall: 1 });
    expect(slugs(10000)).toEqual(["option-buying", "stocks", "swing"]);
    expect(plansForCapital(10000).next?.item.slug).toBe("option-selling");
    expect(plansForCapital(49999).next?.shortfall).toBe(1);
    expect(slugs(50000)).toHaveLength(4);
    expect(plansForCapital(50000).next).toBeNull();
  });
  it("survives bad input", () => {
    for (const bad of [NaN, -5, 0, Infinity, 1e300]) expect(() => plansForCapital(bad)).not.toThrow();
    expect(plansForCapital(NaN).plans).toEqual([]);
    expect(plansForCapital(1e300).plans).toHaveLength(4);
  });
});
