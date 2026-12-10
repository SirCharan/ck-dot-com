import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TIERS } from "@/stocky/config";
import Tiers, { LATER, TODAY } from "./Tiers";

describe("Tiers", () => {
  it("shows Opening soon and no Join button while topmateUrl is empty", () => {
    render(<Tiers tiers={TIERS.map((t) => ({ ...t, topmateUrl: "" }))} />);
    expect(screen.queryByRole("link", { name: "Join on Topmate" })).toBeNull();
    expect(screen.getAllByText("Opening soon")).toHaveLength(3);
  });

  it("shows Join on Topmate for exactly the tiers with a link", () => {
    const url = "https://topmate.io/example/equity";
    const { container } = render(<Tiers tiers={TIERS.map((t) => ({ ...t, topmateUrl: t.slug === "equity" ? url : "" }))} />);
    const join = screen.getAllByRole("link", { name: "Join on Topmate" });
    expect(join).toHaveLength(1);
    expect(join[0]).toHaveAttribute("href", url);
    expect(within(container.querySelector("[data-tier='equity']") as HTMLElement).queryByText("Opening soon")).toBeNull();
    expect(screen.getAllByText("Opening soon")).toHaveLength(2);
  });

  it("names every plan in a tier and says plainly whether calls go out today", () => {
    const { container } = render(<Tiers tiers={TIERS} />);
    const full = within(container.querySelector("[data-tier='full']") as HTMLElement);
    expect(full.getAllByRole("listitem")).toHaveLength(4);
    expect(full.getAllByText(TODAY)).toHaveLength(1);
    expect(full.getAllByText(LATER)).toHaveLength(3);
    const equity = within(container.querySelector("[data-tier='equity']") as HTMLElement);
    expect(equity.queryByText(TODAY)).toBeNull();
    expect(screen.getByText("₹699")).toBeInTheDocument();
  });
});
