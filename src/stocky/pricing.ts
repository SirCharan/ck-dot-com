import { BUNDLE, PLANS, TERMS, type BundleConfig, type PlanConfig } from "./config";

export interface Price {
  perMonth: number;
  total: number;
  saved: number;
  discountPct: number;
}

export function priceFor(item: Pick<PlanConfig | BundleConfig, "priceMonthly">, termMonths: number): Price {
  const term = TERMS.find((t) => t.months === termMonths);
  if (!term) throw new Error(`Unknown term: ${termMonths}`);
  const discountPct = Math.round(term.discount * 100);
  const perMonth = Math.round((item.priceMonthly * (100 - discountPct)) / 100);
  const total = perMonth * term.months;
  return { perMonth, total, saved: item.priceMonthly * term.months - total, discountPct };
}

/** Indian digit grouping with the rupee sign, e.g. ₹1,00,000. */
export function formatINR(n: number): string {
  const v = Number.isFinite(n) ? Math.round(n) : 0;
  const sign = v < 0 ? "-" : "";
  const s = String(Math.abs(v));
  if (s.length <= 3) return `${sign}₹${s}`;
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${sign}₹${head},${s.slice(-3)}`;
}

export interface CapitalResult {
  plans: PlanConfig[];
  bundle: boolean;
  next: { item: PlanConfig | BundleConfig; shortfall: number } | null;
}

export function plansForCapital(amount: number): CapitalResult {
  const a = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const plans = PLANS.filter((p) => p.minCapital <= a);
  const bundle = BUNDLE.minCapital <= a;
  const above = [...PLANS, BUNDLE]
    .filter((x) => x.minCapital > a)
    .sort((x, y) => x.minCapital - y.minCapital)[0];
  return { plans, bundle, next: above ? { item: above, shortfall: above.minCapital - a } : null };
}
