/** /signals/pricing: three tiers and the yearly discount. Separate from the /stocky-signals plan config on purpose. */

/** Yearly discount as a fraction. Change this one line to change every yearly price. */
export const YEARLY_DISCOUNT = 0.4;

export type TierSlug = "nifty-option-buying" | "nifty-option-selling" | "full-portfolio";

export interface Tier {
  slug: TierSlug;
  name: string;
  monthly: number;
  desc: string;
  /** What the tier bundles; only the full portfolio has this. */
  includes?: { name: string; note: string }[];
}

export const TIERS: Tier[] = [
  {
    slug: "nifty-option-buying",
    name: "Nifty option buying",
    monthly: 499,
    desc: "About 12 intraday calls a week on NIFTY options, all closed the same day. Works from ₹10,000.",
  },
  {
    slug: "nifty-option-selling",
    name: "Nifty option selling",
    monthly: 799,
    desc: "About 16 NIFTY credit spread calls a week, some held to weekly expiry. Works from ₹50,000.",
  },
  {
    slug: "full-portfolio",
    name: "Full portfolio",
    monthly: 1299,
    desc: "Every call we send, across four markets.",
    includes: [
      { name: "Nifty option buying", note: "Intraday NIFTY options" },
      { name: "Nifty option selling", note: "NIFTY credit spreads" },
      { name: "Stocks", note: "NSE stocks, rebalanced monthly or quarterly" },
      { name: "Commodities", note: "Commodity calls, sent the same way" },
    ],
  },
];

export interface YearlyPrice {
  perMonth: number;
  total: number;
  saved: number;
}

/** Whole rupees. The per-month figure is rounded first so that perMonth x 12 is exactly the yearly bill. */
export function yearlyPrice(monthly: number, discount = YEARLY_DISCOUNT): YearlyPrice {
  const pct = Math.round(discount * 100);
  const perMonth = Math.round((monthly * (100 - pct)) / 100);
  const total = perMonth * 12;
  return { perMonth, total, saved: monthly * 12 - total };
}

export const YEARLY_PCT = Math.round(YEARLY_DISCOUNT * 100);
export const FROM_MONTHLY = Math.min(...TIERS.map((t) => t.monthly));
