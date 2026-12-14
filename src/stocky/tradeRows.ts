/** Maps one Stratzy pastAdvices row to one table row (build-time only). */
import type { Trade } from "./trades";

export interface RawLeg {
  symbol: string;
  transactionType: "BUY" | "SELL";
  entryPrice?: number | null;
  exitPrice?: number | null;
}
export interface RawAdvice {
  closedOn?: string | null;
  backtestTrade?: boolean | null;
  isHidden?: boolean | null;
  pnlPercent?: number | null;
  trades?: RawLeg[];
}

/** Calendar date in India for a UTC timestamp. */
export const istDate = (iso: string): string => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10);

/** One row per advice; null when hidden, unclosed or without legs. */
export function toTrade(a: RawAdvice): Trade | null {
  const legs = a.trades ?? [];
  if (a.isHidden || !a.closedOn || !legs.length) return null;
  const base = { date: istDate(a.closedOn), resultPct: a.pnlPercent ?? null, ...(a.backtestTrade ? { backtest: true } : {}) };
  if (legs.length === 1) {
    const l = legs[0];
    return { ...base, instrument: l.symbol, side: l.transactionType, entry: l.entryPrice ?? null, exit: l.exitPrice ?? null };
  }
  const mixed = new Set(legs.map((l) => l.transactionType)).size > 1;
  const instrument = mixed ? [...legs].sort((x, y) => (x.transactionType < y.transactionType ? 1 : -1)).map((l) => `${l.transactionType} ${l.symbol}`).join(" / ") : legs.map((l) => l.symbol).join(", ");
  return { ...base, instrument, side: mixed ? "SPREAD" : "BASKET", entry: null, exit: null };
}
