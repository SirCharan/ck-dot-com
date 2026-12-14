import { describe, expect, it } from "vitest";
import { istDate, toTrade } from "./tradeRows";

const leg = (symbol: string, transactionType: "BUY" | "SELL", entryPrice: number, exitPrice: number) => ({ symbol, transactionType, entryPrice, exitPrice });
const adv = { closedOn: "2026-12-10T03:45:00.106Z", pnlPercent: 0.42 };

describe("toTrade", () => {
  it("maps a single-leg advice to its leg", () => {
    expect(toTrade({ ...adv, trades: [leg("CEMPRO", "BUY", 1242.7, 1248)] })).toEqual({
      date: "2026-12-10", resultPct: 0.42, instrument: "CEMPRO", side: "BUY", entry: 1242.7, exit: 1248,
    });
  });
  it("shows a spread as SELL leg / BUY leg with no single price", () => {
    const t = toTrade({ ...adv, trades: [leg("NIFTY26D1525600PE", "BUY", 54.4, 60.05), leg("NIFTY26D1526000PE", "SELL", 176.75, 225.25)] });
    expect(t).toMatchObject({ side: "SPREAD", instrument: "SELL NIFTY26D1526000PE / BUY NIFTY26D1525600PE", entry: null, exit: null });
  });
  it("shows same-side legs as a basket", () => {
    const t = toTrade({ ...adv, trades: [leg("CGPOWER", "BUY", 436.55, 441), leg("MAZDOCK", "BUY", 2218.7, 2255)] });
    expect(t).toMatchObject({ side: "BASKET", instrument: "CGPOWER, MAZDOCK", entry: null, exit: null });
  });
  it("flags backtest rows and leaves the flag off real ones", () => {
    const trades = [leg("X", "BUY", 1, 2)];
    expect(toTrade({ ...adv, trades, backtestTrade: true })?.backtest).toBe(true);
    expect(toTrade({ ...adv, trades, backtestTrade: false })).not.toHaveProperty("backtest");
    expect(toTrade({ ...adv, trades })).not.toHaveProperty("backtest");
  });
  it("skips hidden, unclosed and leg-less rows", () => {
    const trades = [leg("X", "BUY", 1, 2)];
    expect(toTrade({ ...adv, trades, isHidden: true })).toBeNull();
    expect(toTrade({ pnlPercent: 1, trades })).toBeNull();
    expect(toTrade({ ...adv, trades: [] })).toBeNull();
  });
  it("dates by the India calendar day of the close", () => {
    expect(istDate("2026-12-09T20:00:00Z")).toBe("2026-12-10");
    expect(istDate("2026-12-10T03:45:00Z")).toBe("2026-12-10");
    expect(istDate("2026-12-10T18:29:00Z")).toBe("2026-12-10");
  });
});
