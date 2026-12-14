/** /signals/pricing: three tiers and the yearly discount. Separate from the /stocky-signals plan config on purpose. */

/** Yearly discount as a fraction. Change this one line to change every yearly price. */
export const YEARLY_DISCOUNT = 0.4;

/** Flip to true once the Topmate membership is published; drives every buy button on /signals and /signals/pricing. */
export const TOPMATE_LIVE = false;

// Placeholder: the per-tier topmateUrl values replace this once the owner publishes the Topmate membership page (still a draft).
export const TOPMATE_MEMBERSHIP_URL = "https://topmate.io/charandeep_kapoor";

export type TierSlug = "nifty-option-buying" | "nifty-option-selling" | "copy-my-portfolio";

export interface Tier {
  slug: TierSlug;
  name: string;
  monthly: number;
  desc: string;
  /** Topmate checkout for this tier (monthly billing only). */
  topmateUrl: string;
  /** What the tier bundles; only Copy my portfolio has this. */
  includes?: { name: string; note: string }[];
}

export const TIERS: Tier[] = [
  {
    slug: "nifty-option-buying",
    name: "Nifty option buying",
    monthly: 499,
    desc: "About 12 intraday calls a week on NIFTY options, all closed the same day. Works from ₹10,000.",
    topmateUrl: TOPMATE_MEMBERSHIP_URL,
  },
  {
    slug: "nifty-option-selling",
    name: "Nifty option selling",
    monthly: 799,
    desc: "About 16 NIFTY credit spread calls a week, some held to weekly expiry. Works from ₹50,000.",
    topmateUrl: TOPMATE_MEMBERSHIP_URL,
  },
  {
    slug: "copy-my-portfolio",
    name: "Copy my portfolio",
    monthly: 1299,
    desc: "Every call I take, sent to you.",
    topmateUrl: TOPMATE_MEMBERSHIP_URL,
    includes: [
      { name: "Nifty option buying", note: "Intraday NIFTY options" },
      { name: "Nifty option selling", note: "NIFTY credit spreads" },
      { name: "Sensex", note: "SENSEX options calls" },
      { name: "Commodities", note: "Commodity calls" },
      { name: "Stock options", note: "Options on individual stocks" },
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

/** Generic button (header, hero, closing panel): not tied to a tier, so it always opens the pricing page. */
export const PICK_PLAN = { label: "Pick your plan", href: "/signals/pricing" } as const;

export type TierCta =
  | { kind: "link"; label: string; href: string; external: boolean; note?: string }
  | { kind: "disabled"; label: string; title: string; note: string };

const TOPMATE_NOTE = "Monthly, billed by Topmate. Cancel anytime.";

/** The tier card button. Topmate bills monthly only, so with Yearly selected the join button is disabled rather than sending people to a monthly checkout. */
export function tierCta(t: Tier, yearly: boolean, live = TOPMATE_LIVE): TierCta {
  if (!live) return { kind: "link", label: "Get early access", href: "/stocky-signals#reserve", external: false };
  if (yearly) return { kind: "disabled", label: "Yearly opens soon", title: "Topmate bills monthly for now. Switch to Monthly to join.", note: TOPMATE_NOTE };
  const short = t.name.replace(/^Nifty o/, "O");
  return { kind: "link", label: `Join ${short}`, href: t.topmateUrl, external: true, note: TOPMATE_NOTE };
}
