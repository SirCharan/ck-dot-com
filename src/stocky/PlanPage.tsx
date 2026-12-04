import Link from "next/link";
import { fmtDay } from "@/paper/pages/track-record/chartMath";
import { ATTRIBUTION, type PlanConfig } from "./config";
import { getCurve, thin } from "./curves";
import { formatINR } from "./pricing";
import DailyLog from "./components/DailyLog";
import MonthlyGrid from "./components/MonthlyGrid";
import { BottomBar, PlanCard } from "./components/PlanAside";
import PlanRows from "./components/PlanRows";
import RangeCurve from "./components/RangeCurve";
import Reserve from "./components/Reserve";
import Tiles from "./components/Tiles";

export default function PlanPage({ plan }: { plan: PlanConfig }) {
  const c = getCurve(plan.slug);
  const facts: [string, string][] = [
    ["Trades", plan.instruments],
    ["Holding", plan.holding],
    ["Signals", plan.frequency],
    ["Minimum capital", formatINR(plan.minCapital)],
  ];
  return (
    <>
      <div className="sx-wrap sx-plan">
        <p className="sx-crumb">
          <Link href="/stocky-signals#plans" className="sx-a">
            All plans
          </Link>
        </p>
        <header className="sx-plan-head">
          <h1 className="sx-h1 sx-plan-h1">{plan.name}</h1>
          <dl className="sx-facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="sx-plan-grid">
          <div className="sx-plan-main">
            <section className="sx-block" aria-labelledby="sx-res-h">
              <h2 id="sx-res-h" className="sx-h3">
                Results since {fmtDay(c.window.start)}
              </h2>
              <Tiles stats={c.stats} start={c.window.start} />
              <div className="sx-plan-chart">
                <RangeCurve
                  points={thin(c.series, 400, 2)}
                  size="lead"
                  captionId="sx-attr"
                  label={`${plan.name}, cumulative return in percent of the capital base`}
                />
              </div>
              <p id="sx-attr" className="sx-attr">
                {ATTRIBUTION}
              </p>
            </section>

            <section className="sx-block" aria-labelledby="sx-month-h">
              <h2 id="sx-month-h" className="sx-h3">
                Monthly returns, %
              </h2>
              <MonthlyGrid monthly={c.monthly} />
            </section>

            <section className="sx-block" aria-labelledby="sx-log-h">
              <h2 id="sx-log-h" className="sx-h3">
                Daily log
              </h2>
              <DailyLog daily={c.daily} cap={c.daily.length > 600 ? 250 : undefined} />
            </section>
          </div>

          <aside className="sx-plan-aside" aria-label={`${plan.name} price`}>
            <PlanCard plan={plan} />
          </aside>
        </div>

        <section id="reserve" className="sx-sec sx-plan-reserve" aria-labelledby="sx-reserve-h">
          <div className="sx-sec-head">
            <h2 id="sx-reserve-h">Reserve this plan</h2>
            <p>Pick a term to see what you would pay. You can switch to another plan here too.</p>
          </div>
          <Reserve initialPlan={plan.slug} />
        </section>

        <section className="sx-sec" aria-labelledby="sx-other-h">
          <div className="sx-sec-head">
            <h2 id="sx-other-h">The other plans</h2>
          </div>
          <PlanRows exclude={plan.slug} headingId="sx-other-h" />
        </section>
      </div>
      <BottomBar plan={plan} />
    </>
  );
}
