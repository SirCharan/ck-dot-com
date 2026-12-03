import Link from "next/link";
import curves from "@/data/stratzy-curves.json";
import { PressShell } from "@/press/components/PressShell";
import Curve from "@/paper/pages/track-record/Curve";
import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import "@/paper/pages/track-record/track-record.css";
import HowItWorks from "./HowItWorks";
import TelegramButton from "./TelegramButton";
import { ATTRIBUTION, PLANS } from "./data";
import "./stocky-signals.css";

type Curves = Record<string, { window: { start: string }; series: { date: string; pct: number }[]; stats: { totalReturn: number } }>;

export default function StockySignals() {
  return (
    <PressShell bare>
      <main className="ss tr-root">
        <div className="ph-wrap">
          <header className="ss-head">
            <h1 className="paper-display ss-h1">Stocky Signals</h1>
            <p className="ss-status">
              <span className="ss-status-dot" aria-hidden="true" />
              <span>Stocky Signals is paused. It will be back soon.</span>
            </p>
            <p className="ss-lede">Telegram signals copied from algorithmic strategies that trade options and stocks.</p>
          </header>

          <section className="ss-sec ss-stack" aria-labelledby="ss-plans">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-plans" className="ss-h2">
              Four plans
            </h2>
            <div className="ss-body">
              <ul className="ss-plans">
                {PLANS.map((p) => {
                  const c = (curves.plans as Curves)[p.slug];
                  return (
                    <li key={p.slug}>
                      <Link className="ss-card" href={`/stocky-signals/${p.slug}`} data-cursor="View">
                        <h3 className="ss-plan-h">{p.name}</h3>
                        <p className="ss-card-sum">{p.trades}</p>
                        <p className="ss-card-ret paper-mono">
                          {signedPct(c.stats.totalReturn, 0)} <span>since {fmtMonth(c.window.start)}</span>
                        </p>
                        <span className="ss-card-go" aria-hidden="true">
                          →
                        </span>
                      </Link>
                      <Curve
                        points={c.series}
                        size="quiet"
                        captionId="ss-attr"
                        label={`${p.name}, cumulative return in percent of the capital base`}
                      />
                    </li>
                  );
                })}
              </ul>
              <p id="ss-attr" className="ss-figcap">
                {ATTRIBUTION}
              </p>
            </div>
          </section>

          <section className="ss-sec ss-stack" aria-labelledby="ss-how">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-how" className="ss-h2">
              How it works
            </h2>
            <div className="ss-body">
              <HowItWorks />
              <p className="ss-aside">Selling options can lose far more than you collect. Signals are general, not advice.</p>
            </div>
          </section>

          <section className="ss-close">
            <TelegramButton />
            <p className="ss-by">
              <Link className="ss-a" href="/track-record">
                Built and run by Charandeep Kapoor
              </Link>
            </p>
          </section>
        </div>
      </main>
    </PressShell>
  );
}
