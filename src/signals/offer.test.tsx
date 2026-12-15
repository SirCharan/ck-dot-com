import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FromLine, LaunchBanner, offerText } from "./Offer";
import PricingTiers from "./PricingTiers";
import { TIERS } from "./pricing";

describe("launch offer", () => {
  it("cards: struck list price, launch price, pill, already-applied line, no code UI, no yearly toggle", () => {
    const { container } = render(<PricingTiers />);
    expect([...container.querySelectorAll(".sg-tier-was s")].map((e) => e.tagName + e.textContent)).toEqual(["S₹999", "S₹1,499", "S₹2,499"]);
    expect([...container.querySelectorAll(".sg-tier-num")].map((e) => e.textContent)).toEqual(["₹499", "₹749", "₹1,249"]);
    expect(screen.getAllByText("EARLY50 launch offer · 50% off")).toHaveLength(3);
    expect(screen.getAllByText("Already applied. No code needed.")).toHaveLength(3);
    expect(screen.queryByRole("group", { name: "Billing period" })).toBeNull();
    expect(container.textContent).not.toMatch(/yearly|40%|at checkout|copy code|\.50/i);
  });

  it("FromLine strikes the list price", () => {
    const { container } = render(<FromLine tier={TIERS[0]} />);
    expect(container.querySelector("s")?.textContent).toBe("₹999");
    expect(container.textContent).toContain("₹499 a month");
  });

  it("banner is a plain statement", () => {
    const { container } = render(<LaunchBanner seePricing />);
    expect(container.querySelector(".sg-offer-line")?.textContent).toBe("EARLY50 launch offer: 50% off every plan, already applied. See pricing");
    // the phone strip keeps the same facts, shorter
    expect(container.querySelector(".sg-offer-strip")?.textContent).toBe("EARLY50" + "50% off, already applied");
    expect(container.querySelector(".sg-offer-strip a")?.getAttribute("href")).toBe("/signals/pricing");
  });

  it("offerText for metadata", () => {
    expect(offerText(TIERS[0])).toBe("₹999 a month, or ₹499 at the EARLY50 launch price");
  });
});
