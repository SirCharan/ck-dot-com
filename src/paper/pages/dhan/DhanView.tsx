import { SITE } from "@/data/site";
import { PressShell } from "@/press/components/PressShell";
import { inr } from "@/lib/format";
import { exclusionSentences, type Payload } from "@/lib/trackRecord";
import Curve from "../track-record/Curve";
import { signedPct, summarize } from "../track-record/chartMath";
import "../track-record/track-record.css";
import "./dhan.css";
import Calendar from "./Calendar";
import { deriveDhan } from "./derive";

const signedInr = (n: number) => `${n < 0 ? "−" : "+"}${inr(Math.abs(n))}`;
const pnlClass = (n: number) => (n > 0 ? "dh-pos" : n < 0 ? "dh-neg" : "");

/** The /dhan page: the live book with its ratios, daily calendar, monthly table and method. */
export default function DhanView({ data }: { data: Payload | null }) {
  const d = deriveDhan(data);
  const { ex, m, e0, since, rec } = d;
  const sum = d.ok ? summarize("Dhan live book", d.pts, "return before charges") : "";

  return (
    <PressShell bare>
      <main className="tr-root dh-root">
        <header className="ph-wrap tr-head">
          <h1 className="paper-display tr-h1">The live book</h1>
          <p className="tr-lede">
            A rule-based algorithm, no LLM in the loop, trading my own capital. Rebuilt from the trade book every evening.
          </p>
        </header>

        <section className="tr-section" aria-labelledby="dh-return-h">
          <div className="ph-wrap">
            <h2 id="dh-return-h" className="paper-h2">Return</h2>
            <p className="ph-sectionline">
              Rule-based algo. No LLM. Rebuilt daily from the Dhan trade book. Cumulative return in percent of{" "}
              {e0 > 0 ? inr(e0) : "n/a"} capital, before charges{since ? `, since ${since}` : ""}.
            </p>

            <div className="tr-lead">
              <div className="tr-lead-chart">
                {d.ok ? (
                  <>
                    <Curve
                      points={d.pts}
                      animate
                      provisionalLast={!!data?.provisional}
                      captionId="dh-cap"
                      label={`Dhan live book, cumulative return in percent of capital${ex ? ", rule-based" : ""}`}
                    />
                    {ex && (
                      <div className="tr-excl">
                        <p className="tr-excl-label">{exclusionSentences(ex.label)}</p>
                        <p>
                          The {ex.count} excluded trades came to {signedInr(ex.totalNet)} after charges ({signedInr(ex.totalGross)} before).
                          Counting them, the all-trades return is {rec.allReturnPct != null ? signedPct(rec.allReturnPct) : "n/a"} before
                          charges, against {d.ret != null ? signedPct(d.ret) : "n/a"} for the rule-based book above.
                        </p>
                      </div>
                    )}
                    <p id="dh-cap" className="tr-caption">{sum}</p>
                    {data?.provisional && <p className="tr-minor paper-mono">The latest day is mark-to-market (provisional).</p>}
                  </>
                ) : (
                  <p className="tr-empty">Accumulating from live data.</p>
                )}
              </div>

              <dl className="tr-figs dh-figs">
                {d.figs.map((f) => (
                  <div key={f.label} className="tr-fig">
                    <dt>{f.label}</dt>
                    <dd className="paper-mono">{f.value}</dd>
                    {f.sub && <dd className="tr-fig-sub">{f.sub}</dd>}
                  </div>
                ))}
              </dl>
            </div>

            <p className="tr-minor paper-mono">
              Account metrics · refreshed daily{data ? "" : " · awaiting first settled day"}
            </p>
            {since && (
              <p className="tr-minor paper-mono dh-window">
                Window: {since} onward. The book traded before that date; those days are excluded here.
              </p>
            )}
          </div>
        </section>

        <section className="tr-section" aria-labelledby="dh-ratios-h">
          <div className="ph-wrap">
            <h2 id="dh-ratios-h" className="paper-h2">Risk-adjusted ratios</h2>
            <p className="ph-sectionline">
              Per active day{m ? `, N=${m.activeDays} days (small sample)` : ""}.
            </p>
            {d.ratios.length > 0 ? (
              <dl className="dh-ratios">
                {d.ratios.map((r) => (
                  <div key={r.l} className="dh-ratio">
                    <dt>{r.l}</dt>
                    <dd className="paper-mono">{r.v}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="tr-empty">Ratios accumulating from live data.</p>
            )}
          </div>
        </section>

        <section className="tr-section" aria-labelledby="dh-cal-h">
          <div className="ph-wrap">
            <h2 id="dh-cal-h" className="paper-h2">Daily P&amp;L</h2>
            <p className="ph-sectionline">
              Gross, before charges. Green is profit, red is loss. Choose a day to see its trades. The calendar and every trade list include all
              trades{ex ? `, even the ${ex.count} the rule-based headline leaves out` : ""}.
            </p>
            {data && data.series.length > 0 ? <Calendar series={d.calSeries} /> : <p className="tr-empty">Accumulating from live data.</p>}
          </div>
        </section>

        <section className="tr-section" aria-labelledby="dh-months-h">
          <div className="ph-wrap">
            <h2 id="dh-months-h" className="paper-h2">Month by month</h2>
            <p className="ph-sectionline">
              Gross ÷ {e0 > 0 ? inr(e0) : "n/a"} base. Settled days only{ex ? ", rule-based book" : ""}. Today (provisional) excluded.
            </p>
            {d.months.length > 0 ? (
              <div className="tr-scroll tr-months dh-months" data-lenis-prevent tabIndex={0} role="region" aria-label="Monthly results, scrollable">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Month</th>
                      <th scope="col" className="tr-num">Gross</th>
                      <th scope="col" className="tr-num">Net</th>
                      <th scope="col" className="tr-num">Days</th>
                      <th scope="col" className="tr-num">Win days</th>
                      <th scope="col" className="tr-num">Return %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.months.map((r) => (
                      <tr key={r.month}>
                        <th scope="row">{r.label}</th>
                        <td className={`tr-num ${pnlClass(r.gross)}`}>{inr(r.gross)}</td>
                        <td className={`tr-num ${pnlClass(r.net)}`}>{inr(r.net)}</td>
                        <td className="tr-num">{r.activeDays}</td>
                        <td className="tr-num">{r.winDays}</td>
                        <td className="tr-num">
                          {e0 > 0 ? `${r.gross >= 0 ? "+" : ""}${((r.gross / e0) * 100).toFixed(1)}%` : "n/a"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="tr-empty">Accumulating from live data.</p>
            )}
          </div>
        </section>

        <section className="tr-section" aria-labelledby="dh-method-h">
          <div className="ph-wrap">
            <div className="tr-method">
              <h2 id="dh-method-h" className="paper-h2">How this is counted</h2>
              <p>
                <strong>Disclaimer.</strong> An illustrative record of my own personal trading account, shown for transparency and educational
                purposes only. <em>Not</em> investment advice, a research recommendation, or a solicitation to buy, sell or copy any trade. Past
                performance is not indicative of future results; derivatives carry substantial risk of loss. I am not a SEBI-registered investment
                adviser.
              </p>
              <p className="paper-mono dh-method-mono">
                Method: reconstructed from my Dhan trade book by FIFO. Headline, calendar and curve show <em>gross</em> realized P&amp;L (matching
                the Dhan app); the net-of-charges figure (after brokerage/STT) is shown alongside, and each day&apos;s drill-down lists both.
                Risk-adjusted ratios are computed on the net series. The current day is mark-to-market (provisional). Stats use settled days only;
                open-day figures are excluded. Sharpe is per-active-day, annualized by root-252 (no-position days excluded, so not
                calendar-annualized), risk-free = 0. Drawdown-% is on a declared capital base. Ratios come from a small sample (
                {m?.activeDays ?? 0} active days) and will move materially as the record grows. Single account, single regime, no benchmark.
              </p>
              {ex && (
                <p>
                  {exclusionSentences(ex.label)} Figures marked rule-based leave those {ex.count} trades out; the all-trades return is shown
                  beside them. The calendar and the day-by-day trade lists keep every trade.
                </p>
              )}
              <p className="tr-cta">
                Want to run this yourself?{" "}
                <a className="ph-link" href={SITE.socials.topmate} target="_blank" rel="noreferrer">
                  Mirror this book on your own account ↗
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
    </PressShell>
  );
}
