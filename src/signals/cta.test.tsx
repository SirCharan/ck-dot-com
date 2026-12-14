import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Header from "./Header";
import Opening from "./Opening";
import PricingTiers from "./PricingTiers";
import { PICK_PLAN, TIERS, TOPMATE_LIVE, TOPMATE_MEMBERSHIP_URL, tierCta } from "./pricing";

const BANNED = /\blive\b|verified|guarantee|we place|placed for you|auto-?trade/i;

describe("signals CTAs", () => {
  it("ships with Topmate off and every tier on the placeholder link", () => {
    expect(TOPMATE_LIVE).toBe(false);
    expect(TIERS.map((t) => t.topmateUrl)).toEqual([TOPMATE_MEMBERSHIP_URL, TOPMATE_MEMBERSHIP_URL, TOPMATE_MEMBERSHIP_URL]);
  });

  it("tierCta: off keeps the reserve link as Get early access, whatever the billing", () => {
    for (const t of TIERS) for (const yearly of [false, true]) {
      expect(tierCta(t, yearly, false)).toEqual({ kind: "link", label: "Get early access", href: "/stocky-signals#reserve", external: false });
    }
  });

  it("tierCta: on and monthly joins that tier on Topmate; on and yearly is disabled", () => {
    expect(TIERS.map((t) => tierCta(t, false, true))).toEqual(
      TIERS.map((t, i) => ({
        kind: "link",
        label: ["Join Option buying", "Join Option selling", "Join Copy my portfolio"][i],
        href: t.topmateUrl,
        external: true,
        note: "Monthly, billed by Topmate. Cancel anytime.",
      })),
    );
    for (const t of TIERS) expect(tierCta(t, true, true)).toMatchObject({ kind: "disabled", label: "Yearly opens soon" });
  });

  it("pricing cards, off: three Get early access links to the reserve form, no note", () => {
    const { container } = render(<PricingTiers live={false} />);
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.textContent)).toEqual(["Get early access", "Get early access", "Get early access"]);
    for (const a of links) {
      expect(a).toHaveAttribute("href", "/stocky-signals#reserve");
      expect(a).not.toHaveAttribute("target");
    }
    expect(container.querySelectorAll(".sg-tier-note")).toHaveLength(0);
  });

  it("pricing cards, on: Join links open Topmate in a new tab; Yearly disables them", () => {
    const { container } = render(<PricingTiers live yearlyEnabled />);
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.textContent)).toEqual(["Join Option buying", "Join Option selling", "Join Copy my portfolio"]);
    for (const a of links) {
      expect(a).toHaveAttribute("href", TOPMATE_MEMBERSHIP_URL);
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener");
    }
    expect([...container.querySelectorAll(".sg-tier-note")].map((p) => p.textContent)).toEqual(Array(3).fill("Monthly, billed by Topmate. Cancel anytime."));

    fireEvent.click(screen.getByRole("button", { name: /^Yearly/ }));
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    const off = screen.getAllByRole("button", { name: "Yearly opens soon" });
    expect(off).toHaveLength(3);
    for (const b of off) {
      expect(b).toBeDisabled();
      expect(b).toHaveAttribute("aria-disabled", "true");
      expect(b.getAttribute("title")).toMatch(/monthly/i);
    }
    expect(container.textContent).not.toMatch(BANNED);
  });

  it("closing panel, off: unchanged copy, button is Pick your plan", () => {
    render(<Opening live={false} />);
    expect(screen.getByText("Opening soon")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Reserve your spot before we go live");
    expect(screen.getByRole("link")).toHaveTextContent(PICK_PLAN.label);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/signals/pricing");
    expect(screen.getByText(/No payment until we launch/)).toBeInTheDocument();
  });

  it("closing panel, on: no opening-soon or no-payment copy", () => {
    const { container } = render(<Opening live />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Ready to get the calls?");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/signals/pricing");
    expect(screen.getByRole("link")).toHaveTextContent("Pick your plan");
    expect(container.textContent).toContain("From List price ₹999 Launch price ₹499 a month · Cancel anytime");
    expect(container.textContent).not.toMatch(/opening soon|no payment/i);
    expect(container.textContent).not.toMatch(BANNED);
  });

  it("header button is Pick your plan to the pricing page", () => {
    render(<Header />);
    const a = within(screen.getByRole("banner")).getByRole("link", { name: "Pick your plan" });
    expect(a).toHaveAttribute("href", "/signals/pricing");
  });
});
