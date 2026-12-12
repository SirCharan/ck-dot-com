import { describe, expect, it } from "vitest";
import { CALC_ITEMS, describeSignalsCapital } from "./calc";

describe("describeSignalsCapital", () => {
  it("lists option buying, option selling and Copy my portfolio only", () => {
    expect(CALC_ITEMS.map((i) => [i.name, i.minCapital])).toEqual([
      ["Option buying", 10000],
      ["Option selling", 50000],
      ["Copy my portfolio", 100000],
    ]);
  });

  it.each([
    [0, [], "Enter an amount to see which plans it covers.", null],
    [5000, [], "₹5,000 is below the minimum for every plan.", "Add ₹5,000 to reach ₹10,000, the minimum for Option buying."],
    [10000, ["option-buying"], "₹10,000 covers Option buying.", "Add ₹40,000 to reach ₹50,000, the minimum for Option selling."],
    [50000, ["option-buying", "option-selling"], "₹50,000 covers Option buying and Option selling.", "Add ₹50,000 to reach ₹1,00,000, the minimum for Copy my portfolio."],
    [100000, ["option-buying", "option-selling", "copy-my-portfolio"], "₹1,00,000 covers every plan, including Copy my portfolio.", null],
  ])("%i", (amount, covered, headline, next) => {
    expect(describeSignalsCapital(amount)).toEqual({ covered, headline, next });
  });

  it("never mentions stocks or swing", () => {
    for (const a of [0, 9999, 10000, 49999, 50000, 99999, 100000, 1e7]) {
      const r = describeSignalsCapital(a);
      expect(`${r.headline} ${r.next ?? ""}`).not.toMatch(/stock|swing|four/i);
    }
  });
});
