import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import { PLANS, type PlanSlug } from "@/stocky/config";
import Spark from "@/stocky/components/Spark";
import { getCurve, sample } from "@/stocky/curves";
import { formatINR } from "@/stocky/pricing";
import { PriceNow } from "./Offer";
import { TIERS, type TierSlug } from "./pricing";

/** The two NIFTY plans and the pricing tier that sells each one. */
export const COMPARE_PLANS: { slug: PlanSlug; tier: TierSlug }[] = [
  { slug: "option-buying", tier: "nifty-option-buying" },
  { slug: "option-selling", tier: "nifty-option-selling" },
];

/** /signals/pricing: the two option plans side by side. Plan facts and curves come from the stocky data, prices from ./pricing. */
export default function Compare() {
  const cols = COMPARE_PLANS.map(({ slug, tier }) => ({
    p: PLANS.find((x) => x.slug === slug)!,
    c: getCurve(slug),
    tier: TIERS.find((t) => t.slug === tier)!,
  }));
  const rows: { label: string; cell: (x: (typeof cols)[number]) => React.ReactNode; num?: boolean }[] = [
    { label: "Trades", cell: ({ p }) => p.instruments },
    { label: "Holding", cell: ({ p }) => p.holding },
    { label: "Signals", cell: ({ p }) => p.frequency },
    { label: "Minimum capital", cell: ({ p }) => formatINR(p.minCapital), num: true },
    {
      label: "Return",
      num: true,
      cell: ({ c }) => (
        <>
          <span className={c.stats.totalReturn >= 0 ? "sx-pos" : "sx-neg"}>{signedPct(c.stats.totalReturn)}</span>
          <span className="sx-cmp-since">since {fmtMonth(c.window.start)}</span>
          <span className="sx-cmp-spark"><Spark points={sample(c.series, 64)} /></span>
        </>
      ),
    },
    { label: "Max drawdown", num: true, cell: ({ c }) => <span className="sx-neg">{signedPct(c.stats.maxDrawdown)}</span> },
    { label: "Positive months", num: true, cell: ({ c }) => `${c.stats.positiveMonths} of ${c.stats.months}` },
    { label: "Price", num: true, cell: ({ tier }) => <><PriceNow tier={tier} /> a month</> },
  ];
  return (
    <div className="sx-cmp sg-cmp" role="region" aria-labelledby="sg-compare-h" tabIndex={0}>
      <table>
        <caption className="sx-vh">Option buying and option selling side by side. Returns and drawdowns are percentages of each plan&apos;s capital base.</caption>
        <thead>
          <tr>
            <td />
            {cols.map(({ p }) => (
              <th key={p.slug} scope="col">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              {cols.map((x) => (
                <td key={x.p.slug} className={r.num ? "sx-n" : undefined}>
                  {r.cell(x)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
