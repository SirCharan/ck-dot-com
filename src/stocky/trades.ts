/** Per-plan past trades (src/data/stratzy-trades.json). Empty until the trade history is captured. */
import data from "@/data/stratzy-trades.json";
import type { PlanSlug } from "./config";

export interface Trade {
  date: string;
  instrument: string;
  side: "BUY" | "SELL";
  entry: number;
  exit: number | null;
  resultPct: number | null;
}

export interface PlanTrades {
  capturedAt: string;
  trades: Trade[];
}

export function getTrades(slug: PlanSlug): PlanTrades {
  return (data as unknown as Record<string, PlanTrades | undefined>)[slug] ?? { capturedAt: "", trades: [] };
}

/** Newest first; a stable copy, the input is left alone. */
export const latestFirst = (trades: Trade[]): Trade[] => [...trades].sort((a, b) => b.date.localeCompare(a.date));
