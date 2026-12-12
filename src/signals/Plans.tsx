import { PLANS, type PlanSlug } from "@/stocky/config";
import Brokers from "./Brokers";

// Display order and titles; the description line comes from the existing plan config. Prices live on /signals/pricing.
const ORDER: { slug: PlanSlug; title: string }[] = [
  { slug: "swing", title: "Swing trading" },
  { slug: "option-buying", title: "Option buying" },
  { slug: "option-selling", title: "Option selling" },
  { slug: "stocks", title: "Stocks" },
];

// Crypto is not a stocky plan: it links out to Drishti Signals.
const CRYPTO = { slug: "crypto", title: "Crypto", instruments: "Crypto perpetuals on Delta Exchange", href: "https://www.drishtisignals.in/" };

export default function Plans() {
  return (
    <section id="plans" className="sg-sec" aria-labelledby="sg-plans-h">
      <h2 id="sg-plans-h" className="sg-h2">Five strategies</h2>
      <ul className="sg-pcs">
        {ORDER.map(({ slug, title }) => {
          const p = PLANS.find((x) => x.slug === slug)!;
          return (
            <li key={slug}>
              <div className="sg-pc" data-plan={slug}>
                <a href={`/stocky-signals/${slug}`} className="sg-pc-title sg-pc-link">{title}</a>
                <span className="sg-pc-desc">{p.instruments}</span>
                <a href="/signals/pricing" className="sg-pc-price">See pricing</a>
              </div>
            </li>
          );
        })}
        <li>
          <a href={CRYPTO.href} className="sg-pc" data-plan={CRYPTO.slug} rel="noopener">
            <span className="sg-pc-title">{CRYPTO.title}</span>
            <span className="sg-pc-desc">{CRYPTO.instruments}</span>
            <span className="sg-pc-price sg-pc-quiet">See pricing</span>
          </a>
        </li>
      </ul>
      <Brokers />
    </section>
  );
}
