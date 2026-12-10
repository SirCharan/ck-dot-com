import { fmtDay, fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import { ATTRIBUTION, PLANS } from "@/stocky/config";
import { getCurve, sample, thin } from "@/stocky/curves";
import { formatINR } from "@/stocky/pricing";
import { getTrades } from "@/stocky/trades";
import MonthlyGrid from "@/stocky/components/MonthlyGrid";
import PastTrades from "@/stocky/components/PastTrades";
import RangeCurve from "@/stocky/components/RangeCurve";
import Spark from "@/stocky/components/Spark";
import Tiles from "@/stocky/components/Tiles";
import Brokers from "./Brokers";
import Disclosure from "./Disclosure";

/** The four strategies, each a row that opens to its chart, months and past trades. */
export default function Strategies() {
  return (
    <section id="plans" className="sg-sec" aria-labelledby="sg-plans-h">
      <h2 id="sg-plans-h" className="sg-h2">How has each strategy done?</h2>
      <p className="sg-sub">Open one to see its chart, every month and its past trades.</p>
      <div className="sx tr-root sg-sx">
        <ul className="sg-sts">
          {PLANS.map((p) => {
            const c = getCurve(p.slug);
            const facts: [string, string][] = [
              ["Trades", p.instruments],
              ["Holding", p.holding],
              ["Signals", p.frequency],
              ["Minimum capital", formatINR(p.minCapital)],
            ];
            return (
              <Disclosure
                key={p.slug}
                id={p.slug}
                summary={
                  <>
                    <span className="sg-st-name">
                      <span className="sg-st-title">{p.name}</span>
                      <span className="sg-st-sub">{p.instruments}</span>
                    </span>
                    <span className={p.deliveringToday ? "sg-st-tag is-on" : "sg-st-tag"}>{p.deliveringToday ? "Calls going out" : "Starts later"}</span>
                    <span className="sg-st-spark">
                      <Spark points={sample(c.series, 64)} />
                    </span>
                    <span className="sg-st-ret sx-n">
                      <span className="sx-vh">Return </span>
                      <span className={c.stats.totalReturn >= 0 ? "sx-pos" : "sx-neg"}>{signedPct(c.stats.totalReturn, 0)}</span>
                      <span className="sg-st-since"> since {fmtMonth(c.window.start)}</span>
                    </span>
                  </>
                }
              >
                <dl className="sx-facts">
                  {facts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <section className="sx-block" aria-label={`${p.name}, results since ${fmtDay(c.window.start)}`}>
                  <Tiles stats={c.stats} start={c.window.start} />
                  <div className="sx-plan-chart">
                    <RangeCurve
                      points={thin(c.series, 400, 2)}
                      size="lead"
                      captionId="sx-attr"
                      label={`${p.name}, cumulative return in percent of the capital base`}
                    />
                  </div>
                </section>
                <section className="sx-block" aria-labelledby={`${p.slug}-month-h`}>
                  <h4 id={`${p.slug}-month-h`} className="sx-h3">Month by month, %</h4>
                  <MonthlyGrid monthly={c.monthly} />
                </section>
                <section className="sx-block" aria-labelledby={`${p.slug}-trades-h`}>
                  <h4 id={`${p.slug}-trades-h`} className="sx-h3">Past trades</h4>
                  <PastTrades name={p.name} trades={getTrades(p.slug)} daily={c.daily} />
                </section>
              </Disclosure>
            );
          })}
        </ul>
        <p id="sx-attr" className="sx-attr">
          {ATTRIBUTION}
        </p>
      </div>
      <Brokers />
    </section>
  );
}
