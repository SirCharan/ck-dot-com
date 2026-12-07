import { PLANS, type PlanSlug } from "@/stocky/config";
import { formatINR } from "@/stocky/pricing";

// Display order and titles; everything else (description line, price) comes from the existing plan config.
const ORDER: { slug: PlanSlug; title: string }[] = [
  { slug: "swing", title: "Swing trading" },
  { slug: "option-buying", title: "Option buying" },
  { slug: "option-selling", title: "Option selling" },
  { slug: "stocks", title: "Stocks" },
];

// Crypto is not a stocky plan: figures come from the Drishti feed (src/data/drishti-curve.json, 3,550 signals over 19.6 weeks).
const CRYPTO = { slug: "crypto", title: "Crypto", instruments: "Crypto perpetuals on Delta Exchange", price: 499, href: "https://www.drishtisignals.in/", note: "Median hold about 5 hours. About 180 signals a week." };

export default function Plans() {
  return (
    <section id="plans" className="sg-sec" aria-labelledby="sg-plans-h">
      <h2 id="sg-plans-h" className="sg-h2">Five plans</h2>
      <ul className="sg-pcs">
        {ORDER.map(({ slug, title }) => {
          const p = PLANS.find((x) => x.slug === slug)!;
          return (
            <li key={slug}>
              <a href={`/stocky-signals/${slug}`} className="sg-pc" data-plan={slug}>
                <span className="sg-pc-title">{title}</span>
                <span className="sg-pc-desc">{p.instruments}</span>
                <span className="sg-pc-price">{formatINR(p.priceMonthly)} a month</span>
              </a>
            </li>
          );
        })}
        <li>
          <a href={CRYPTO.href} className="sg-pc" data-plan={CRYPTO.slug} rel="noopener">
            <span className="sg-pc-title">{CRYPTO.title}</span>
            <span className="sg-pc-desc">{CRYPTO.instruments}</span>
            <span className="sg-pc-desc">{CRYPTO.note}</span>
            <span className="sg-pc-price">{formatINR(CRYPTO.price)} a month</span>
          </a>
        </li>
      </ul>
    </section>
  );
}
