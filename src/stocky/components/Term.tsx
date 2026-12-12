"use client";

import { TERMS, type BundleConfig, type PlanConfig, type TermMonths } from "../config";
import { formatINR, priceFor } from "../pricing";

const TERM_NAME: Record<TermMonths, string> = { 1: "Monthly", 3: "Quarterly", 12: "Yearly" };

/** Monthly / Quarterly −20% / Yearly −40%. Toggle buttons with aria-pressed. */
export function TermToggle({ term, onChange, label = "Billing term" }: { term: TermMonths; onChange: (t: TermMonths) => void; label?: string }) {
  return (
    <div className="sx-seg sx-terms" role="group" aria-label={label}>
      {TERMS.map((t) => (
        <button key={t.months} type="button" className="sx-seg-btn" aria-pressed={t.months === term} onClick={() => onChange(t.months)}>
          {TERM_NAME[t.months]}
          {t.discount > 0 && <span className="sx-seg-off"> −{Math.round(t.discount * 100)}%</span>}
        </button>
      ))}
    </div>
  );
}

export function billedLine(item: Pick<PlanConfig | BundleConfig, "priceMonthly">, term: TermMonths): string {
  const p = priceFor(item, term);
  return term === 1 ? "Billed monthly" : `${formatINR(p.total)} billed ${term === 3 ? "every 3 months" : "yearly"}`;
}

/** Per-month price, billed total and saving. `changed` replays a short swap so the new number reads as new. */
export function PriceBlock({
  item,
  term,
  changed,
  size = "md",
}: {
  item: Pick<PlanConfig | BundleConfig, "priceMonthly">;
  term: TermMonths;
  changed: boolean;
  size?: "md" | "lg";
}) {
  const p = priceFor(item, term);
  return (
    <div className={`sx-price sx-price-${size}`}>
      <p className="sx-price-main">
        <span className={`sx-price-num${changed ? " sx-swap" : ""}`} key={term}>
          {formatINR(p.perMonth)}
        </span>
        <span className="sx-price-per"> a month</span>
      </p>
      <p className="sx-price-billed">{billedLine(item, term)}</p>
      <p className={`sx-price-saved${p.saved ? "" : " sx-price-saved-nil"}`}>
        {p.saved ? `You save ${formatINR(p.saved)}` : "Pay month to month"}
      </p>
    </div>
  );
}

export { TERM_NAME };
