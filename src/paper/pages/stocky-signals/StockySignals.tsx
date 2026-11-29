import Link from "next/link";
import { PressShell } from "@/press/components/PressShell";
import HowItWorks from "./HowItWorks";
import TelegramButton from "./TelegramButton";
import { GUARDS, LIMITS, PLANS } from "./data";
import "./stocky-signals.css";

export default function StockySignals() {
  return (
    <PressShell bare>
      <main className="ss">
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
                {PLANS.map((p) => (
                  <li key={p.name} className="ss-plan">
                    <h3 className="ss-plan-h">{p.name}</h3>
                    <dl className="ss-plan-dl">
                      <div>
                        <dt>Trades</dt>
                        <dd>{p.trades}</dd>
                      </div>
                      <div>
                        <dt>Holding</dt>
                        <dd>{p.holding}</dd>
                      </div>
                      <div>
                        <dt>Signals</dt>
                        <dd>{p.cadence}</dd>
                      </div>
                      <div>
                        <dt>You need</dt>
                        <dd>{p.need}</dd>
                      </div>
                      <div>
                        <dt>Main risk</dt>
                        <dd>{p.risk}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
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
                When the service returns I will publish a verified record from my own account; until then, my existing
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
