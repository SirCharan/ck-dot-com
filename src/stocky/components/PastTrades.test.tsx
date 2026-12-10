import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getCurve } from "../curves";
import type { PlanTrades, Trade } from "../trades";
import PastTrades from "./PastTrades";

// a plain function, not vi.fn: a spy on a rejecting promise reports it as unhandled
let load: () => Promise<PlanTrades> = () => new Promise(() => {});
vi.mock("../trades", () => ({ loadTrades: () => load() }));

const daily = getCurve("swing").daily;

const trades = (n: number, extra: Partial<Trade> = {}): Trade[] =>
  Array.from({ length: n }, (_, i) => ({
    date: `2026-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`,
    instrument: `NIFTY ${24000 + i} CE`,
    side: i % 2 ? "SELL" : "BUY",
    entry: 100 + i,
    exit: 110 + i,
    resultPct: 1.5,
    ...extra,
  }));

const show = (t: Trade[]) => {
  load = () => Promise.resolve({ capturedAt: "2026-12-10", trades: t });
  render(<PastTrades slug="swing" name="Swing" daily={daily} />);
};
const rowsOf = async () => (await screen.findByRole("region", { name: "Swing, past trades, scrollable" })).querySelectorAll("tbody tr");

describe("PastTrades", () => {
  it("shows the latest 50 real trades and reveals more on request", async () => {
    show(trades(120));
    expect(await rowsOf()).toHaveLength(50);
    expect(screen.queryByRole("switch")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show 50 more of 70" }));
    expect((await rowsOf()).length).toBe(100);
  });

  it("hides backtest rows until the switch is on, then tags them", async () => {
    show([...trades(3), ...trades(2, { backtest: true })]);
    expect(await rowsOf()).toHaveLength(3);
    expect(screen.queryByText("Backtest")).toBeNull();
    fireEvent.click(screen.getByRole("switch", { name: /Include backtest trades/ }));
    expect(await rowsOf()).toHaveLength(5);
    expect(screen.getAllByText("Backtest")).toHaveLength(2);
  });

  it("says so when a plan has only backtest trades", async () => {
    show(trades(2, { backtest: true }));
    expect(await screen.findByText(/No trades placed in the market yet/)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /past trades/ })).toBeNull();
    fireEvent.click(screen.getByRole("switch"));
    expect(await rowsOf()).toHaveLength(2);
  });

  it("labels spreads and baskets and dashes the missing prices", async () => {
    show([{ date: "2026-12-10", instrument: "SELL A / BUY B", side: "SPREAD", entry: null, exit: null, resultPct: -4.35 }]);
    const row = (await rowsOf())[0];
    expect(row.textContent).toContain("Spread");
    expect(row.textContent).toContain("−4.35");
  });

  it("falls back to the daily log if the list cannot load", async () => {
    load = () => Promise.reject(new Error("x"));
    render(<PastTrades slug="swing" name="Swing" daily={daily} />);
    expect(await screen.findByRole("region", { name: /Latest daily results/ })).toBeInTheDocument();
  });
});
