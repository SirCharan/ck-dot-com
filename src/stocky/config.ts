/** Stocky Signals product config. Types and flags only: no secrets. */

export type PlanSlug = "option-buying" | "option-selling" | "stocks" | "swing";

export interface PlanConfig {
  slug: PlanSlug;
  name: string;
  priceMonthly: number;
  minCapital: number;
  instruments: string;
  holding: string;
  frequency: string;
  /**
   * Always null in this build: no risk word labels ship. The risk indicator is the max
   * drawdown from the curves data file.
   */
  riskLabel: string | null;
}

export const PLANS: PlanConfig[] = [
  { slug: "option-buying", name: "Option buying", priceMonthly: 499, minCapital: 10000, instruments: "NIFTY options", holding: "Intraday, closed the same day", frequency: "About 12 signals a week", riskLabel: null },
  { slug: "option-selling", name: "Option selling", priceMonthly: 799, minCapital: 50000, instruments: "NIFTY credit spreads", holding: "Overnight, some held to weekly expiry", frequency: "About 16 signals a week", riskLabel: null },
  { slug: "stocks", name: "Stocks", priceMonthly: 299, minCapital: 10000, instruments: "NSE stocks", holding: "Months, rebalanced monthly or quarterly", frequency: "Rebalanced monthly or quarterly", riskLabel: null },
  { slug: "swing", name: "Swing", priceMonthly: 299, minCapital: 10000, instruments: "NSE stocks and ETFs", holding: "A few days to months", frequency: "A few picks a week", riskLabel: null },
];

export interface BundleConfig {
  slug: "all-four";
  name: string;
  plans: PlanSlug[];
  priceMonthly: number;
  minCapital: number;
}

export const BUNDLE: BundleConfig = {
  slug: "all-four",
  name: "All four plans",
  plans: PLANS.map((p) => p.slug),
  priceMonthly: 1499,
  minCapital: 100000,
};

export const TERMS = [
  { months: 1, discount: 0 },
  { months: 3, discount: 0.2 },
  { months: 12, discount: 0.4 },
] as const;

export type TermMonths = (typeof TERMS)[number]["months"];

export interface RegistrationInfo {
  number: string;
  name: string;
  validTill: string;
}

/** SEBI RA details; null hides every registration slot. */
export const RA: RegistrationInfo | null = null;
/** Reserve form and API stay closed until a real store exists. */
export const SIGNUPS_OPEN = false;
export const LEGAL_PUBLISHED = false;
export const TELEGRAM_URL = "";

export const REFUND_LINE = "7-day money-back, then cancel anytime.";
export const EXECUTION_LINE = "One-tap execution on Dhan is coming.";
/** Shown exactly once on every Stocky Signals page, next to the figures. */
export const ATTRIBUTION =
  "Published results of the underlying strategies at full allocation, before brokerage and slippage. Not customer returns.";
