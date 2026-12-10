/** Pure helpers for the capital calculator. */
import { PLANS } from "./config";
import { formatINR, plansForCapital } from "./pricing";

/** Digits only, capped at 12 so a pasted string cannot overflow. "₹1,00,000" → 100000. Empty → 0. */
export function parseRupees(input: string): number {
  const digits = input.replace(/\D/g, "").slice(0, 12);
  return digits ? Number(digits) : 0;
}

/** Indian digit grouping without the rupee sign, for the input field. 0 → "". */
export function groupINR(n: number): string {
  return n > 0 ? formatINR(n).replace("₹", "") : "";
}

export interface CapitalSummary {
  /** Slugs of the plans the amount covers. */
  covered: string[];
  headline: string;
  next: string | null;
}

const list = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function describeCapital(amount: number): CapitalSummary {
  const r = plansForCapital(amount);
  const covered = r.plans.map((p) => p.slug as string);
  const headline =
    r.plans.length === PLANS.length
      ? `${formatINR(amount)} covers all four strategies.`
      : r.plans.length
        ? `${formatINR(amount)} covers ${list(r.plans.map((p) => p.name))}.`
        : amount > 0
          ? `${formatINR(amount)} is below the minimum for every strategy.`
          : "Enter an amount to see which strategies it covers.";
  let next: string | null = null;
  if (r.next && amount > 0) {
    const at = r.next.item.minCapital;
    const names = PLANS.filter((p) => p.minCapital === at).map((p) => p.name);
    next = `Add ${formatINR(r.next.shortfall)} to reach ${formatINR(at)}, the minimum for ${list(names)}.`;
  }
  return { covered, headline, next };
}
