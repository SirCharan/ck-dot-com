import { tierPlans, type TierConfig } from "@/stocky/config";
import { formatINR } from "@/stocky/pricing";

export const TODAY = "Calls going out today";
export const LATER = "Starts when this strategy is running on my account";

/** The three tiers. A tier's Join button shows only once its Topmate link is set. */
export default function Tiers({ tiers }: { tiers: TierConfig[] }) {
  return (
    <ul className="sg-tiers">
      {tiers.map((t) => (
        <li key={t.slug} className="sg-tier" data-tier={t.slug}>
          <h2 className="sg-tier-h">{t.name}</h2>
          <p className="sg-tier-price">
            <span className="sg-tier-num">{formatINR(t.priceMonthly)}</span> a month
          </p>
          <ul className="sg-tier-plans" aria-label={`${t.name} includes`}>
            {tierPlans(t).map((p) => (
              <li key={p.slug}>
                <a href={`/stocky-signals#${p.slug}`} className="sg-tier-plan">{p.name}</a>
                <span className={p.deliveringToday ? "sg-tier-st is-on" : "sg-tier-st"}>{p.deliveringToday ? TODAY : LATER}</span>
              </li>
            ))}
          </ul>
          {t.topmateUrl ? (
            <a href={t.topmateUrl} className="sg-btn sg-tier-cta" rel="noopener">
              Join on Topmate
            </a>
          ) : (
            <p className="sg-tier-soon">Opening soon</p>
          )}
        </li>
      ))}
    </ul>
  );
}
