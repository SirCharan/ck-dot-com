import Link from "next/link";
import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import { PLANS, type PlanSlug } from "../config";
import { getCurve, sample } from "../curves";
import { formatINR } from "../pricing";
import Spark from "./Spark";

/**
 * The signature element: the four plans as one dense, scannable table of links. A list of
 * links (not a <table>) so each whole row is one target; every figure carries a visually
 * hidden label for screen readers, and the column heads are visual only.
 */
export default function PlanRows({ exclude, headingId }: { exclude?: PlanSlug; headingId?: string }) {
  const plans = PLANS.filter((p) => p.slug !== exclude);
  return (
    <div className="sx-rows">
      <div className="sx-rows-head" aria-hidden="true">
        <span>Plan</span>
        <span className="sx-n">Return</span>
        <span className="sx-n">Max drawdown</span>
        <span className="sx-n">Min capital</span>
        <span className="sx-n">Price</span>
        <span />
      </div>
      <ul className="sx-rows-list" aria-labelledby={headingId}>
        {plans.map((p) => {
          const c = getCurve(p.slug);
          return (
            <li key={p.slug}>
              <Link href={`/stocky-signals/${p.slug}`} className="sx-row" data-cursor="View" data-plan={p.slug}>
                <span className="sx-row-name">
                  <span className="sx-row-title">{p.name}</span>
                  <span className="sx-row-sub">{p.instruments}</span>
                </span>
                <span className="sx-row-ret sx-n">
                  <span className="sx-vh">Return </span>
                  <span className={c.stats.totalReturn >= 0 ? "sx-pos" : "sx-neg"}>{signedPct(c.stats.totalReturn, 0)}</span>
                  <span className="sx-row-since"> since {fmtMonth(c.window.start)}</span>
                </span>
                <span className="sx-row-dd sx-n">
                  <span className="sx-row-k">Drawdown </span>
                  <span className="sx-neg">{signedPct(c.stats.maxDrawdown, 0)}</span>
                </span>
                <span className="sx-row-min sx-n">
                  <span className="sx-row-k">Min </span>
                  {formatINR(p.minCapital)}
                </span>
                <span className="sx-row-price sx-n">
                  <span className="sx-vh">Price </span>
                  {formatINR(p.priceMonthly)}
                  <span className="sx-row-per">/mo</span>
                </span>
                <span className="sx-row-spark">
                  <Spark points={sample(c.series, 64)} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
