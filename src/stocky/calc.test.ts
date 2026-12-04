import { describe, expect, it } from "vitest";
import { describeCapital, groupINR, parseRupees } from "./calc";

describe("parseRupees / groupINR", () => {
  it("reads digits only and groups the Indian way", () => {
    expect(parseRupees("₹1,00,000")).toBe(100000);
    expect(parseRupees("abc")).toBe(0);
    expect(parseRupees("12345678901234567")).toBe(123456789012);
    expect(groupINR(100000)).toBe("1,00,000");
    expect(groupINR(9999)).toBe("9,999");
    expect(groupINR(0)).toBe("");
  });
});

describe("describeCapital", () => {
  it("₹9,999 covers nothing and is ₹1 short of the ₹10,000 plans", () => {
    const r = describeCapital(9999);
    expect(r.covered).toEqual([]);
    expect(r.headline).toBe("₹9,999 is below the minimum for every plan.");
    expect(r.next).toBe("Add ₹1 to reach ₹10,000, the minimum for Option buying, Stocks and Swing.");
  });
  it("₹10,000 covers three plans; option selling is next", () => {
    const r = describeCapital(10000);
    expect(r.covered).toEqual(["option-buying", "stocks", "swing"]);
    expect(r.next).toBe("Add ₹40,000 to reach ₹50,000, the minimum for Option selling.");
  });
  it("₹50,000 covers all four plans one by one; the bundle is next", () => {
    const r = describeCapital(50000);
    expect(r.covered).toEqual(["option-buying", "option-selling", "stocks", "swing"]);
    expect(r.next).toBe("Add ₹50,000 to reach ₹1,00,000, the minimum for all four plans together.");
  });
  it("₹1,00,000 covers everything and has no next step", () => {
    const r = describeCapital(100000);
    expect(r.covered).toContain("all-four");
    expect(r.next).toBeNull();
    expect(r.headline).toBe("₹1,00,000 covers every plan, and all four together.");
  });
  it("0 asks for an amount", () => {
    expect(describeCapital(0)).toEqual({ covered: [], headline: "Enter an amount to see which plans it covers.", next: null });
  });
});
