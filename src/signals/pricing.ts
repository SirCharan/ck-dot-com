import { formatINR } from "@/stocky/pricing";

/** /signals/pricing: three tiers and the yearly discount. Separate from the /stocky-signals plan config on purpose. */

/** Yearly discount as a fraction. Change this one line to change every yearly price. */
export const YEARLY_DISCOUNT = 0.4;

/** Yearly billing is off while the launch offer runs: 40% yearly on top of 50% off monthly makes no sense side by side. true brings back the toggle and the yearly lines. */
export const YEARLY_ENABLED = false;

/** Launch offer. Launch prices are already applied in Topmate (no code is typed anywhere). Flip active to false and every price on /signals and /signals/pricing shows the list price only, no strike. */
export const OFFER = { name: "EARLY50", label: "Launch offer: 50% off", active: true } as const;

/** Flip to true once the Topmate membership is published; drives every buy button on /signals and /signals/pricing. */
export const TOPMATE_LIVE = false;

// Placeholder: the per-tier topmateUrl values replace this once the owner publishes the Topmate membership page (still a draft).
export const TOPMATE_MEMBERSHIP_URL = "https://topmate.io/charandeep_kapoor";

export type TierSlug = "nifty-option-buying" | "nifty-option-selling" | "copy-my-portfolio";

export interface Tier {
  slug: TierSlug;
  name: string;
  /** List price a month, in whole rupees. */
  listPrice: number;
  /** What Topmate charges a month while the launch offer is on, in whole rupees. */
  launchPrice: number;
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
    listPrice: 999,
    launchPrice: 499,
    desc: "About 12 intraday calls a week on NIFTY options, all closed the same day. Works from ₹10,000.",
    topmateUrl: TOPMATE_MEMBERSHIP_URL,
  },
  {
    slug: "nifty-option-selling",
    name: "Nifty option selling",
    listPrice: 1499,
    launchPrice: 749,
    desc: "About 16 NIFTY credit spread calls a week, some held to weekly expiry. Works from ₹50,000.",
    topmateUrl: TOPMATE_MEMBERSHIP_URL,
  },
  {
    slug: "copy-my-portfolio",
    name: "Copy my portfolio",
    listPrice: 2499,
    launchPrice: 1249,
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
export function yearlyPrice(listPrice: number, discount = YEARLY_DISCOUNT): YearlyPrice {
  const pct = Math.round(discount * 100);
  const perMonth = Math.round((listPrice * (100 - pct)) / 100);
  const total = perMonth * 12;
  return { perMonth, total, saved: listPrice * 12 - total };
}

/** Whole rupees with Indian grouping (₹1,249). */
export const formatPrice = formatINR;

/** What to show for a tier: the list price, plus the launch price when the offer is active. */
export function offer(t: Pick<Tier, "listPrice" | "launchPrice">, active: boolean = OFFER.active): { list: number; now: number; launch: boolean } {
  return active ? { list: t.listPrice, now: t.launchPrice, launch: true } : { list: t.listPrice, now: t.listPrice, launch: false };
}

export const YEARLY_PCT = Math.round(YEARLY_DISCOUNT * 100);
/** The cheapest tier: what "From ₹999 ₹499 a month" is quoted from. */
export const FROM_TIER = TIERS.reduce((a, t) => (t.listPrice < a.listPrice ? t : a));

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
