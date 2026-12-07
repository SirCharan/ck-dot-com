import { PLANS, type PlanSlug } from "@/stocky/config";
import { formatINR } from "@/stocky/pricing";

// Display order and titles; everything else (description line, price) comes from the existing plan config.
const ORDER: { slug: PlanSlug; title: string }[] = [
  { slug: "swing", title: "Swing trading" },
  { slug: "option-buying", title: "Option buying" },
  { slug: "option-selling", title: "Option selling" },
  { slug: "stocks", title: "Stocks" },
];

export default function Plans() {
  return (
    <section id="plans" className="sg-sec" aria-labelledby="sg-plans-h">
      <h2 id="sg-plans-h" className="sg-h2">Four plans</h2>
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
      </ul>
    </section>
  );
}
