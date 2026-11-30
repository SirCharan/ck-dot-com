import Link from "next/link";
import curves from "@/data/stratzy-curves.json";
import { PressShell } from "@/press/components/PressShell";
import Curve from "@/paper/pages/track-record/Curve";
import { fmtDay } from "@/paper/pages/track-record/chartMath";
import "@/paper/pages/track-record/track-record.css";
import type { Plan } from "./data";
import "./stocky-signals.css";

type Curves = Record<string, { algos: string[]; window: { start: string; end: string }; series: { date: string; pct: number }[] }>;

export default function PlanPage({ plan }: { plan: Plan }) {
  const curve = (curves.plans as Curves)[plan.slug];
  const rows: [string, string][] = [
    ["Trades", plan.trades],
    ["Holding", plan.holding],
    ["Signals", plan.cadence],
    ["You need", plan.need],
    ["Main risk", plan.risk],
  ];
  return (
    <PressShell bare>
      <main className="ss tr-root">
        <div className="ph-wrap">
          <header className="ss-head">
            <Link className="ss-a ss-back" href="/stocky-signals">
              ← Stocky Signals
            </Link>
            <h1 className="paper-display ss-h1">{plan.name}</h1>
            <p className="ss-status">
              <span className="ss-status-dot" aria-hidden="true" />
              <span>Stocky Signals is paused. It will be back soon.</span>
            </p>
          </header>

          <section className="ss-sec ss-stack" aria-labelledby="ss-rows-h">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-rows-h" className="ss-h2">
              About this plan
            </h2>
            <div className="ss-body">
              <dl className="ss-rows">
                {rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {curve && (
            <section className="ss-sec ss-stack" aria-labelledby="ss-curve-h">
              <div className="ss-rule" aria-hidden="true" />
              <h2 id="ss-curve-h" className="ss-h2">
                Published performance
              </h2>
              <div className="ss-body">
                <figure className="ss-fig">
                  <p className="ss-fig-meta">
                    {curve.algos.join(", ")}
                    <span>
                      {fmtDay(curve.window.start)} to {fmtDay(curve.window.end)}
                    </span>
                  </p>
                  <Curve
                    points={curve.series}
                    size="quiet"
                    captionId="ss-figcap"
                    label={`${plan.name}, cumulative return in percent of maximum allocation`}
                  />
                  <figcaption id="ss-figcap" className="ss-figcap">
                    Stratzy&apos;s published performance for the algos behind this plan, on maximum allocation, before
                    brokerage and slippage. Not Stocky Signals customer returns. Past performance does not predict future
                    results.
                    {plan.slug === "all-three" ? " Stocks are not included." : ""}
                  </figcaption>
                </figure>
              </div>
            </section>
          )}
        </div>
      </main>
    </PressShell>
  );
}
