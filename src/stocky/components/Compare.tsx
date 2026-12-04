import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import { PLANS } from "../config";
import { getCurve } from "../curves";
import { formatINR } from "../pricing";

/** One table across the four plans. On phones it scrolls inside its own box with the row labels pinned. */
export default function Compare() {
  const cols = PLANS.map((p) => ({ p, c: getCurve(p.slug) }));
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
        </>
      ),
    },
    { label: "Max drawdown", num: true, cell: ({ c }) => <span className="sx-neg">{signedPct(c.stats.maxDrawdown)}</span> },
    { label: "Positive months", num: true, cell: ({ c }) => `${c.stats.positiveMonths} of ${c.stats.months}` },
    { label: "Price", num: true, cell: ({ p }) => `${formatINR(p.priceMonthly)} a month` },
  ];
  return (
    <div className="sx-cmp" role="region" aria-labelledby="sx-compare-h" tabIndex={0} data-lenis-prevent>
      <table>
        <caption className="sx-vh">The four plans side by side. Returns and drawdowns are percentages of each plan&apos;s capital base.</caption>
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
