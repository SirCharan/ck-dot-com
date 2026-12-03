import Link from "next/link";
import curves from "@/data/stratzy-curves.json";
import { PressShell } from "@/press/components/PressShell";
import { Figure } from "@/paper/pages/track-record/TrackRecordView";
import { fmtDay, signedPct } from "@/paper/pages/track-record/chartMath";
import "@/paper/pages/track-record/track-record.css";
import DailyLog from "./DailyLog";
import MonthlyGrid from "./MonthlyGrid";
import RangeCurve from "./RangeCurve";
import { ATTRIBUTION, type Plan } from "./data";
import "./stocky-signals.css";

type Curve = {
  window: { start: string; end: string };
  series: { date: string; pct: number }[];
  daily: { date: string; dayPct: number; pct: number }[];
  monthly: { month: string; pct: number }[];
  stats: { totalReturn: number; maxDrawdown: number; winDayPct: number; positiveMonths: number; months: number };
};

export default function PlanPage({ plan }: { plan: Plan }) {
  const c = (curves.plans as Record<string, Curve>)[plan.slug];
  const s = c.stats;
  return (
    <PressShell bare>
      <main className="ss tr-root">
        <div className="ph-wrap">
          <header className="ss-head">
            <Link className="ss-a ss-back" href="/stocky-signals">
              ← Stocky Signals
            </Link>
            <h1 className="paper-display ss-h1">{plan.name}</h1>
            <dl className="ss-rows ss-facts">
              <div>
                <dt>Trades</dt>
                <dd>{plan.trades}</dd>
              </div>
              <div>
                <dt>Capital base</dt>
                <dd>{plan.base}</dd>
              </div>
            </dl>
          </header>

          <section className="ss-sec ss-stack" aria-labelledby="ss-curve-h">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-curve-h" className="ss-h2">
              Results since {fmtDay(c.window.start)}
            </h2>
            <div className="ss-body">
              <dl className="tr-figs ss-figs">
                <Figure label="Return" value={signedPct(s.totalReturn)} />
                <Figure label="Max drawdown" value={signedPct(s.maxDrawdown)} />
                <Figure label="Win days" value={`${s.winDayPct}%`} />
                <Figure label="Positive months" value={`${s.positiveMonths} of ${s.months}`} count={false} />
              </dl>
              <figure className="ss-fig ss-curvefig">
                <RangeCurve
                  points={c.series}
                  captionId="ss-attr"
                  label={`${plan.name}, cumulative return in percent of the capital base`}
                />
                <figcaption id="ss-attr" className="ss-figcap">
                  {ATTRIBUTION}
                </figcaption>
              </figure>
            </div>
          </section>

          <section className="ss-sec ss-stack" aria-labelledby="ss-month-h">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-month-h" className="ss-h2">
              Monthly returns, %
            </h2>
            <div className="ss-body">
              <MonthlyGrid monthly={c.monthly} />
            </div>
          </section>

          <section className="ss-sec ss-stack" aria-labelledby="ss-log-h">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-log-h" className="ss-h2">
              Daily log
            </h2>
            <div className="ss-body">
              <DailyLog daily={c.daily} cap={c.daily.length > 600 ? 250 : undefined} />
            </div>
          </section>
        </div>
      </main>
    </PressShell>
  );
}
