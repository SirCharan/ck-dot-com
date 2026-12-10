import { PLANS, type PlanConfig } from "./config";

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
  next: { item: PlanConfig; shortfall: number } | null;
}

export function plansForCapital(amount: number): CapitalResult {
  const a = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const plans = PLANS.filter((p) => p.minCapital <= a);
  const above = PLANS.filter((x) => x.minCapital > a).sort((x, y) => x.minCapital - y.minCapital)[0];
  return { plans, next: above ? { item: above, shortfall: above.minCapital - a } : null };
}
