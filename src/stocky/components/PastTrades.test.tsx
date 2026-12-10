import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getCurve } from "../curves";
import { getTrades, type Trade } from "../trades";
import PastTrades from "./PastTrades";

const daily = getCurve("swing").daily;

const trades = (n: number): Trade[] =>
  Array.from({ length: n }, (_, i) => ({
    date: `2026-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`,
    instrument: `NIFTY ${24000 + i} CE`,
    side: i % 2 ? "SELL" : "BUY",
    entry: 100 + i,
    exit: i === 0 ? null : 110 + i,
    resultPct: i === 0 ? null : 1.5,
  }));

describe("PastTrades", () => {
  it("every plan starts with an empty trade list", () => {
    for (const s of ["option-buying", "option-selling", "stocks", "swing"] as const) expect(getTrades(s).trades).toEqual([]);
  });

  it("with no trades, says history is being added and shows the daily log", () => {
    render(<PastTrades name="Swing" trades={{ capturedAt: "", trades: [] }} daily={daily} />);
    expect(screen.getByText(/Trade-by-trade history is being added/)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Latest daily results/ })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /past trades/ })).toBeNull();
  });

  it("with trades, shows the latest 50 and reveals more on request", () => {
    render(<PastTrades name="Swing" trades={{ capturedAt: "2026-12-10", trades: trades(120) }} daily={daily} />);
    const region = screen.getByRole("region", { name: "Swing, past trades, scrollable" });
    expect(region.querySelectorAll("tbody tr")).toHaveLength(50);
    expect(screen.queryByText(/being added/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show 50 more of 70" }));
    expect(region.querySelectorAll("tbody tr")).toHaveLength(100);
    fireEvent.click(screen.getByRole("button", { name: "Show 20 more of 20" }));
    expect(region.querySelectorAll("tbody tr")).toHaveLength(120);
    expect(screen.queryByRole("button", { name: /more/ })).toBeNull();
  });

  it("sorts newest first and marks open trades", () => {
    render(<PastTrades name="Swing" trades={{ capturedAt: "", trades: [trades(1)[0], { ...trades(2)[1], date: "2026-12-09" }] }} daily={daily} />);
    const rows = screen.getByRole("region", { name: /past trades/ }).querySelectorAll("tbody tr");
    expect(rows[0].textContent).toContain("Sell");
    expect(rows[1].textContent).toContain("Open");
  });
});
