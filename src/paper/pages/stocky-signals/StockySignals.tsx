import Link from "next/link";
import curves from "@/data/stratzy-curves.json";
import { PressShell } from "@/press/components/PressShell";
import Curve from "@/paper/pages/track-record/Curve";
import "@/paper/pages/track-record/track-record.css";
import HowItWorks from "./HowItWorks";
import TelegramButton from "./TelegramButton";
import { GUARDS, LIMITS, PLANS } from "./data";
import "./stocky-signals.css";

type Curves = Record<string, { series: { date: string; pct: number }[] }>;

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
            <p className="ss-lede">
              Trade signals on Telegram, from algorithmic option strategies and a long-term stock portfolio, with a risk
              layer in between.
            </p>
          </header>

          <section className="ss-sec ss-stack" aria-labelledby="ss-how">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-how" className="ss-h2">
              How it works
            </h2>
            <div className="ss-body">
              <HowItWorks />
              <p className="ss-aside">
                The stocks plan is a long-term portfolio with few changes. Those changes reach you the same way, as
                Telegram signals.
              </p>
            </div>
          </section>

          <section className="ss-sec ss-stack" aria-labelledby="ss-plans">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-plans" className="ss-h2">
              Four plans
            </h2>
            <div className="ss-body">
              <ul className="ss-plans">
                {PLANS.map((p) => {
                  const curve = (curves.plans as Curves)[p.slug];
                  return (
                    <li key={p.slug}>
                      <Link className="ss-card" href={`/stocky-signals/${p.slug}`}>
                        <h3 className="ss-plan-h">{p.name}</h3>
                        <p className="ss-card-sum">{p.summary}</p>
                        <span className="ss-card-go" aria-hidden="true">
                          →
                        </span>
                      </Link>
                      {curve && (
                        <figure className="ss-fig">
                          <Curve
                            points={curve.series}
                            size="quiet"
                            captionId={`ss-figcap-${p.slug}`}
                            label={`${p.name}, cumulative return in percent of maximum allocation`}
                          />
                          <figcaption id={`ss-figcap-${p.slug}`} className="ss-figcap">
                            Stratzy&apos;s published numbers, on maximum allocation, before brokerage and slippage. Not
                            customer returns.
                          </figcaption>
                        </figure>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section className="ss-sec" aria-labelledby="ss-risk">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-risk" className="ss-h2">
              What the risk layer does
            </h2>
            <div className="ss-body">
              <ul className="ss-guards">
                {GUARDS.map((g) => (
                  <li key={g.title}>
                    <h3 className="ss-guard-h">{g.title}</h3>
                    <p>{g.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="ss-sec" aria-labelledby="ss-limits">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-limits" className="ss-h2">
              Honest limits
            </h2>
            <div className="ss-body">
              <ul className="ss-limits">
                {LIMITS.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="ss-sec" aria-labelledby="ss-results">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-results" className="ss-h2">
              Results
            </h2>
            <div className="ss-body">
              <p className="ss-prose">
                Each plan page shows Stratzy's published curve for the algos behind it, where one exists. When the service
                returns I will publish a verified record from my own account; until then, my existing
                public live book is on the{" "}
                <Link className="ss-a" href="/track-record">
                  track record
                </Link>{" "}
                page.
              </p>
            </div>
          </section>

          <section className="ss-close" aria-labelledby="ss-close-h">
            <div className="ss-rule" aria-hidden="true" />
            <h2 id="ss-close-h" className="paper-display ss-close-h">
              The waitlist opens soon.
            </h2>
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
