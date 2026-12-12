import { describe, expect, it } from "vitest";
import { BUNDLE, PLANS } from "./config";
import { formatINR, plansForCapital, priceFor } from "./pricing";

const expected: Record<string, [number, number, number][]> = {
  "option-buying": [[499, 499, 0], [399, 1197, 300], [299, 3588, 2400]],
  "option-selling": [[799, 799, 0], [639, 1917, 480], [479, 5748, 3840]],
  stocks: [[299, 299, 0], [239, 717, 180], [179, 2148, 1440]],
  swing: [[299, 299, 0], [239, 717, 180], [179, 2148, 1440]],
  "all-four": [[1499, 1499, 0], [1199, 3597, 900], [899, 10788, 7200]],
};

describe("priceFor", () => {
  for (const item of [...PLANS, BUNDLE]) {
    [1, 3, 12].forEach((m, i) => {
      it(`${item.slug} x ${m}`, () => {
        const [perMonth, total, saved] = expected[item.slug][i];
        expect(priceFor(item, m)).toMatchObject({ perMonth, total, saved });
      });
    });
  }
  it("reports discount percent and rejects unknown terms", () => {
    expect(priceFor(BUNDLE, 12).discountPct).toBe(40);
    expect(() => priceFor(BUNDLE, 6)).toThrow();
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
    expect(slugs(49999)).toHaveLength(3);
    expect(plansForCapital(49999).next?.shortfall).toBe(1);
    expect(slugs(50000)).toHaveLength(4);
    expect(plansForCapital(50000).bundle).toBe(false);
    expect(plansForCapital(99999).bundle).toBe(false);
    expect(plansForCapital(99999).next?.item.slug).toBe("all-four");
    const full = plansForCapital(100000);
    expect(full.bundle).toBe(true);
    expect(full.next).toBeNull();
  });
  it("survives bad input", () => {
    for (const bad of [NaN, -5, 0, Infinity, 1e300]) expect(() => plansForCapital(bad)).not.toThrow();
    expect(plansForCapital(NaN).plans).toEqual([]);
    expect(plansForCapital(1e300).bundle).toBe(true);
  });
});
