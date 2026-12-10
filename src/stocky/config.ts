/** Stocky Signals product config. Types and flags only: no secrets. */

export type PlanSlug = "option-buying" | "option-selling" | "stocks" | "swing";

export interface PlanConfig {
  slug: PlanSlug;
  name: string;
  minCapital: number;
  instruments: string;
  holding: string;
  frequency: string;
  /** True once this strategy runs on my own account, so its calls go out. */
  deliveringToday: boolean;
}

/** The four strategies. They are shown one by one; they are sold only inside the tiers below. */
export const PLANS: PlanConfig[] = [
  { slug: "option-buying", name: "Option buying", minCapital: 10000, instruments: "NIFTY options", holding: "Intraday, closed the same day", frequency: "About 12 signals a week", deliveringToday: false },
  { slug: "option-selling", name: "Option selling", minCapital: 50000, instruments: "NIFTY credit spreads", holding: "Overnight, some held to weekly expiry", frequency: "About 16 signals a week", deliveringToday: true },
  { slug: "stocks", name: "Stocks", minCapital: 10000, instruments: "NSE stocks", holding: "Months, rebalanced monthly or quarterly", frequency: "Rebalanced monthly or quarterly", deliveringToday: false },
  { slug: "swing", name: "Swing", minCapital: 10000, instruments: "NSE stocks and ETFs", holding: "A few days to months", frequency: "A few picks a week", deliveringToday: false },
];

export type TierSlug = "equity" | "options" | "full";

export interface TierConfig {
  slug: TierSlug;
  name: string;
  priceMonthly: number;
  plans: PlanSlug[];
  /** Topmate membership page. Empty hides the Join button. */
  topmateUrl: string;
}

/** What people pay for: monthly memberships on Topmate, each one a private Telegram channel. */
export const TIERS: TierConfig[] = [
  { slug: "equity", name: "Equity", priceMonthly: 299, plans: ["stocks", "swing"], topmateUrl: "" },
  { slug: "options", name: "Option buying and selling", priceMonthly: 699, plans: ["option-buying", "option-selling"], topmateUrl: "" },
  { slug: "full", name: "Full portfolio", priceMonthly: 999, plans: ["option-buying", "option-selling", "stocks", "swing"], topmateUrl: "" },
];

export const planBySlug = (slug: PlanSlug): PlanConfig => PLANS.find((p) => p.slug === slug)!;
export const tierPlans = (t: TierConfig): PlanConfig[] => t.plans.map(planBySlug);

export interface RegistrationInfo {
  number: string;
  name: string;
  validTill: string;
}

/** SEBI RA details; null hides every registration line and keeps the legal pages unpublished. */
export const RA: RegistrationInfo | null = null;
/** The legal pages name the registered analyst, so they publish only once RA is set. */
export const LEGAL_PUBLISHED = RA !== null;

/** Shown exactly once on every Stocky Signals page that shows figures. */
export const ATTRIBUTION =
  "Published results of the underlying strategies at full allocation, before brokerage and slippage. Not customer returns.";

/** The review quotes name customers on plans with no paying members yet; off until the owner confirms they are real. */
export const SHOW_REVIEWS = false;
