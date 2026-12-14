/** Per-plan past trades, one JSON per plan in src/data/stratzy-trades/, loaded only when a plan is opened. */
import type { PlanSlug } from "./config";

export interface Trade {
  date: string;
  instrument: string;
  /** SPREAD: one BUY and one SELL leg. BASKET: several legs on the same side. */
  side: "BUY" | "SELL" | "SPREAD" | "BASKET";
  /** Null for multi-leg rows and open trades. */
  entry: number | null;
  exit: number | null;
  /** Return on the capital the strategy deploys for that trade. */
  resultPct: number | null;
  /** Simulated by the provider, not placed in the market. Omitted when false. */
  backtest?: boolean;
}

export interface PlanTrades {
  capturedAt: string;
  /** Provider-simulated rows left out of `trades`. */
  backtestExcluded: number;
  trades: Trade[];
}

export function loadTrades(slug: PlanSlug): Promise<PlanTrades> {
  return import(`@/data/stratzy-trades/${slug}.json`).then((m) => m.default as PlanTrades);
}

/** Newest first; a stable copy, the input is left alone. */
export const latestFirst = (trades: Trade[]): Trade[] => [...trades].sort((a, b) => b.date.localeCompare(a.date));
