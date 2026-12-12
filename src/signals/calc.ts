/** Capital calculator for /signals/pricing: the two option plans and Copy my portfolio. */
import { BUNDLE, PLANS } from "@/stocky/config";
import { formatINR } from "@/stocky/pricing";

export interface CalcItem {
  slug: string;
  name: string;
  minCapital: number;
}

const min = (slug: string) => PLANS.find((p) => p.slug === slug)!.minCapital;

/** Ascending by minimum. Copy my portfolio keeps the old all-plans bundle threshold (₹1,00,000). */
export const CALC_ITEMS: CalcItem[] = [
  { slug: "option-buying", name: "Option buying", minCapital: min("option-buying") },
  { slug: "option-selling", name: "Option selling", minCapital: min("option-selling") },
  { slug: "copy-my-portfolio", name: "Copy my portfolio", minCapital: BUNDLE.minCapital },
];

export interface CalcSummary {
  covered: string[];
  headline: string;
  next: string | null;
}

const list = (names: string[]) => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

export function describeSignalsCapital(amount: number): CalcSummary {
  const ok = CALC_ITEMS.filter((it) => amount > 0 && amount >= it.minCapital);
  const covered = ok.map((it) => it.slug);
  const headline =
    amount <= 0
      ? "Enter an amount to see which plans it covers."
      : ok.length === CALC_ITEMS.length
        ? `${formatINR(amount)} covers every plan, including Copy my portfolio.`
        : ok.length
          ? `${formatINR(amount)} covers ${list(ok.map((it) => it.name))}.`
          : `${formatINR(amount)} is below the minimum for every plan.`;
  const nextItem = amount > 0 ? CALC_ITEMS.find((it) => amount < it.minCapital) : undefined;
  const next = nextItem
    ? `Add ${formatINR(nextItem.minCapital - amount)} to reach ${formatINR(nextItem.minCapital)}, the minimum for ${nextItem.name}.`
    : null;
  return { covered, headline, next };
}
