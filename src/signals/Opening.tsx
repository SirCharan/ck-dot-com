import { TIERS } from "@/stocky/config";
import { formatINR } from "@/stocky/pricing";
import { Mark, PRICING } from "./Shell";

export const FROM_PRICE = formatINR(Math.min(...TIERS.map((t) => t.priceMonthly)));

/** Closing panel and the home page's pointer to the pricing page. Keeps the old #pricing anchor. */
export default function Opening() {
  return (
    <section id="pricing" className="sg-open" aria-labelledby="sg-open-h">
      <div className="sg-panel">
        <Mark className="sg-panel-mark" />
        <p className="sg-kicker">From {FROM_PRICE} a month</p>
        <h2 id="sg-open-h" className="sg-open-h">Which tier fits you?</h2>
        <a href={PRICING} className="sg-btn sg-open-cta">See pricing</a>
        <p className="sg-note">Three tiers · Billed monthly on Topmate</p>
      </div>
    </section>
  );
}
