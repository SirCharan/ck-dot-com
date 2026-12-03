import Link from "next/link";
import stocky from "@/data/stocky-curve.json";
import { SITE } from "@/data/site";
import { PressShell } from "@/press/components/PressShell";
import CountUp from "@/paper/motion/CountUp";
import { inr } from "@/lib/format";
import {
  curveValue,
  exclusionSentences,
  formatWindowStart,
  monthlyRollup,
  selectRecord,
  type Payload,
} from "@/lib/trackRecord";
import Curve from "./Curve";
import { fmtDay, signedPct, summarize, type Pt } from "./chartMath";
import "./track-record.css";

const SH = stocky.headline;
const signedInr = (n: number) => `${n < 0 ? "−" : "+"}${inr(Math.abs(n))}`;
const pnlClass = (n: number) => (n > 0 ? "tr-pos" : n < 0 ? "tr-neg" : "");

type Milestone = { date: string; title: string; note: string; stat?: string; imgs?: { src: string; cap: string }[] };

/** Image order matches content/blog/stocky-ai.md (heatmap then P&L; F&O overall then commodity). */
const MILESTONES: Milestone[] = [
  { date: "Jun 2025", title: "Stocky goes live", note: "Claude MCP + Haiku · ₹15L · Bank Nifty / Nifty / Sensex weeklies.", stat: "₹15L capital" },
  {
    date: "Jun–Sep 2025",
    title: "Four months, zero losses",
    note: "₹3.6L by September · ~₹90k/mo auto-pilot · 51 days · 0 losses.",
    stat: "+₹3.6L · 51 days · 0 losses",
    imgs: [
      { src: "/images/stocky/stocky-heatmap-jun-sep.png", cap: "F&O · calendar · Jun–Sep (all green)" },
      { src: "/images/stocky/stocky-pnl-jun-sep.png", cap: "F&O · P&L · Jun–Sep 2025" },
    ],
  },
  {
    date: "29 Sep 2025",
    title: "First loss",
    note: "Over-traded volatile names (Eternal, Asian Paints, Tata Motors, BSE) · tightened the universe · net +2.87L after the red day.",
    stat: "1st loss day",
    imgs: [
      { src: "/images/stocky/stocky-heatmap-first-loss.png", cap: "F&O · calendar · to 29 Sep (1st red day)" },
      { src: "/images/stocky/stocky-pnl-first-loss.png", cap: "F&O · P&L · after first loss (+2.87L net)" },
    ],
  },
  { date: "Oct 2025", title: "Adapt & rebound", note: "Bank Nifty weekly → monthly · explored Deepseek · October rebounded hard." },
  {
    date: "Nov 2025",
    title: "Second loss",
    note: "Second loss day of the run · net +3.94L through 24 Nov (two red days on the calendar).",
    stat: "2nd loss day",
    imgs: [
      { src: "/images/stocky/stocky-heatmap-second-loss.png", cap: "F&O · calendar · to 24 Nov (2nd red day)" },
      { src: "/images/stocky/stocky-pnl-second-loss.png", cap: "F&O · P&L · after second loss (+3.94L net)" },
    ],
  },
  {
    date: "Dec 2025",
    title: "Six months in",
    note: "₹5.32L PnL · 212 profitable days · only 2 loss days.",
    stat: "₹5.32L · 2 loss days",
    imgs: [
      { src: "/images/stocky/stocky-heatmap-jun-dec.png", cap: "F&O · calendar · Jun–Dec (2 red days)" },
      { src: "/images/stocky/stocky-pnl-jun-dec.png", cap: "F&O · P&L · Jun–Dec 2025" },
    ],
  },
  {
    date: "Year one",
    title: "₹15L → ₹31.57L",
    note: "Commodities ₹14.2L + F&O ₹2.37L = ₹16.57L profit · 73% win · Sharpe 2.29 · externally verified.",
    stat: "₹16.57L profit · verified",
    imgs: [
      { src: "/images/stocky/stocky-fno-overall.png", cap: "F&O · overall" },
      { src: "/images/stocky/stocky-commodity-overall.png", cap: "Commodity · overall" },
    ],
  },
];

export function Figure({ label, value, sub, count = true }: { label: string; value: string; sub?: string; count?: boolean }) {
  return (
    <div className="tr-fig">
      <dt>{label}</dt>
      <dd className="paper-mono">{count ? <CountUp text={value} /> : value}</dd>
      {sub && <dd className="tr-fig-sub">{sub}</dd>}
    </div>
  );
}

/** The /track-record page: Dhan live book (lead), monthly table, Stocky, method. Data from app/track-record/page.tsx. */
export default function TrackRecordView({ data }: { data: Payload | null }) {
  const rec = selectRecord(data);
  const e0 = data?.meta?.e0 ?? 0;
  const m = rec.metrics;
  const asOf = data?.asOf ?? null;
  const since = formatWindowStart(data?.meta?.from);
  const ok = !!data && rec.series.length >= 2 && e0 > 0;
  const ex = rec.exclusions;

  // Percent of starting capital, before charges, opened at a 0 baseline (same as the home scene).
  const startIso = data?.meta?.from ?? rec.series[0]?.date ?? "";
  const pts: Pt[] = ok
    ? [
        { date: startIso, pct: 0, rupees: 0, tag: "Start" },
        ...rec.series.map((s) => ({ date: s.date, pct: (curveValue(s) / e0) * 100, rupees: curveValue(s) })),
      ]
    : [];
  const ret = pts.length ? pts[pts.length - 1].pct : null;
  const months = data ? monthlyRollup(rec.series, data.provisional) : [];
  const grossRs = m?.grossCumulative ?? m?.cumulative ?? null;
  const dd = m?.maxDrawdown != null ? inr(-Math.abs(m.maxDrawdown)) : null;
  const ddPct = m?.maxDrawdownPct != null ? `${(m.maxDrawdownPct * 100).toFixed(1)}%` : null;
  const sum = ok ? summarize("Dhan live book", pts, "return before charges") : "";

  const sPts: Pt[] = stocky.series.map((p) => ({ date: p.date, pct: p.pct }));
  const sSum = summarize("Stocky", sPts, "return, net, as a percentage of ₹15L");

  return (
    <PressShell bare>
      <main className="tr-root">
        <header className="ph-wrap tr-head">
          <h1 className="paper-display tr-h1">Real capital, in the open</h1>
          <p className="tr-lede">
            Live Dhan (rule-based algo) and Stocky (AI, verified): the same book I run, shown for transparency.{" "}
            <span className="tr-asof">
              {asOf ? `The live record is as of ${fmtDay(asOf)}.` : "The live record is unavailable right now."}
            </span>
          </p>
        </header>

        <section className="tr-section" aria-labelledby="dhan-h">
          <div className="ph-wrap">
            <h2 id="dhan-h" className="paper-h2">
              Dhan, the live book
            </h2>
            <p className="ph-sectionline">
              Rule-based algo. No LLM. Rebuilt daily from the Dhan trade book.
              {since ? ` Window starts ${since}.` : ""}
            </p>

            {ok ? (
              <div className="tr-lead">
                <div className="tr-lead-chart">
                  <Curve
                    points={pts}
                    animate
                    provisionalLast={!!data?.provisional}
                    captionId="dhan-cap"
                    label={`Dhan live book, cumulative return in percent of capital${ex ? ", rule-based" : ""}`}
                  />
                  {ex && (
                    <div className="tr-excl">
                      <p className="tr-excl-label">{exclusionSentences(ex.label)}</p>
                      <p>
                        The {ex.count} excluded trades came to {signedInr(ex.totalNet)} after charges ({signedInr(ex.totalGross)} before).
                        Counting them, the all-trades return is{" "}
                        {rec.allReturnPct != null ? signedPct(rec.allReturnPct) : "n/a"} before charges, against{" "}
                        {ret != null ? signedPct(ret) : "n/a"} for the rule-based book above.
                      </p>
                    </div>
                  )}
                  <p id="dhan-cap" className="tr-caption">
                    {sum}
                  </p>
                </div>
                <dl className="tr-figs">
                  {ret != null && (
                    <Figure
                      label={ex ? "Return, rule-based, before charges" : "Return before charges"}
                      value={signedPct(ret)}
                      sub={
                        grossRs != null
                          ? `${inr(grossRs)} gross${m?.cumulative != null ? ` · ${inr(m.cumulative)} after charges` : ""}`
                          : undefined
                      }
                    />
                  )}
                  {m?.sharpeAnnualized != null && <Figure label="Sharpe, annualised" value={m.sharpeAnnualized.toFixed(2)} />}
                  {dd && (
                    <Figure
                      label="Max drawdown"
                      value={dd}
                      sub={ddPct ? `${ddPct} of ${inr(e0)} capital` : undefined}
                    />
                  )}
                  {ex && rec.allReturnPct != null && (
                    <Figure
                      label="All trades, before charges"
                      value={signedPct(rec.allReturnPct)}
                      sub={rec.allGross != null ? `${inr(rec.allGross)} gross, including the ${ex.count} excluded` : undefined}
                      count={false}
                    />
                  )}
                </dl>
              </div>
            ) : (
              <p className="tr-empty">The live curve is unavailable right now. The record accumulates from live trading days.</p>
            )}

            {ok && m && (
              <p className="tr-minor paper-mono">
                {m.activeDays} active days
                {m.positiveDays != null ? ` · ${Math.round(m.positiveDays * 100)}% win days` : ""}
                {asOf ? ` · as of ${fmtDay(asOf)}` : ""}
                {data?.provisional ? " · latest day is mark-to-market" : ""}
              </p>
            )}

            {ok && (
              <details className="tr-data">
                <summary>Daily values as a table</summary>
                <div className="tr-scroll" data-lenis-prevent tabIndex={0} role="region" aria-label="Daily cumulative return, scrollable">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col" className="tr-num">
                          Return
                        </th>
                        <th scope="col" className="tr-num">
                          Cumulative, before charges
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pts.slice(1).map((p) => (
                        <tr key={p.date}>
                          <th scope="row">{fmtDay(p.date)}</th>
                          <td className="tr-num">{signedPct(p.pct)}</td>
                          <td className="tr-num">{inr(p.rupees ?? 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </div>
        </section>

        {months.length > 0 && (
          <section className="tr-section" aria-labelledby="months-h">
            <div className="ph-wrap">
              <h2 id="months-h" className="paper-h2">
                Month by month
              </h2>
              <p className="ph-sectionline">
                Settled days only{ex ? ", rule-based book" : ""}. Win days are days that closed in profit before charges.
              </p>
              <div className="tr-scroll tr-months" data-lenis-prevent tabIndex={0} role="region" aria-label="Monthly results, scrollable">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Month</th>
                      <th scope="col" className="tr-num">
                        Before charges
                      </th>
                      <th scope="col" className="tr-num">
                        After charges
                      </th>
                      <th scope="col" className="tr-num">
                        Win days
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {months.map((r) => (
                      <tr key={r.month}>
                        <th scope="row">{r.label}</th>
                        <td className={`tr-num ${pnlClass(r.gross)}`}>{signedInr(r.gross)}</td>
                        <td className={`tr-num ${pnlClass(r.net)}`}>{signedInr(r.net)}</td>
                        <td className="tr-num">
                          {r.winDays}/{r.activeDays}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="tr-more">
                <Link href="/dhan" className="ph-link">
                  Day by day: the daily calendar, every trade and the full ratios on the Dhan page
                </Link>
              </p>
            </div>
          </section>
        )}
        {months.length === 0 && (
          <div className="ph-wrap tr-more">
            <Link href="/dhan" className="ph-link">
              Day by day: the daily calendar, every trade and the full ratios on the Dhan page
            </Link>
          </div>
        )}

        <section className="tr-section tr-quiet" aria-labelledby="stocky-h">
          <div className="ph-wrap">
            <h2 id="stocky-h" className="paper-h2">
              Stocky, the AI run
            </h2>
            <p className="ph-sectionline">
              {SH.method.charAt(0).toUpperCase() + SH.method.slice(1)} placed every trade itself. Indian F&amp;O and commodities · {SH.run} · now retired. Return in percent of ₹15L, Zerodha,{" "}
              {fmtDay(stocky.window.start)} to {fmtDay(stocky.window.end)}.
            </p>
            <div className="tr-lead tr-lead-quiet">
              <div className="tr-lead-chart">
                <Curve points={sPts} size="quiet" captionId="stocky-cap" label="Stocky, cumulative net return in percent of 15 lakh rupees" />
                <p id="stocky-cap" className="tr-caption">
                  {sSum} Realized P&amp;L, holding-period-smoothed.
                </p>
              </div>
              <dl className="tr-figs tr-figs-quiet">
                <Figure label="Capital to end" value={`${SH.capital} → ${SH.endNet}`} sub={`${SH.roiNetPct} net`} count={false} />
                <div className="tr-fig">
                  <dt>Net profit</dt>
                  <dd className="paper-mono">{SH.profit}</dd>
                  <dd className="tr-fig-sub">
                    <a className="ph-link" href={SH.verifiedUrl} target="_blank" rel="noopener noreferrer">
                      net verified
                    </a>
                  </dd>
                </div>
                <Figure label="Win rate" value={SH.winRate} count={false} />
                <Figure label="Sharpe" value={SH.sharpe} count={false} />
              </dl>
            </div>

            <ol className="tr-timeline">
              {MILESTONES.map((ms) => (
                <li key={ms.date} className="tr-ms">
                  <p className="tr-ms-date paper-mono">{ms.date}</p>
                  <div className="tr-ms-body">
                    <h3>{ms.title}</h3>
                    <p>{ms.note}</p>
                    {ms.stat && <p className="tr-ms-stat paper-mono">{ms.stat}</p>}
                    {ms.imgs && (
                      <details className="tr-shots">
                        <summary>Screenshots ({ms.imgs.length})</summary>
                        <div className="tr-shots-grid">
                          {ms.imgs.map((s) => (
                            <figure key={s.src}>
                              <img src={s.src} alt={`Stocky · ${s.cap}`} loading="lazy" />
                              <figcaption className="paper-mono">{s.cap}</figcaption>
                            </figure>
                          ))}
                        </div>
                      </details>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <p className="tr-more">
              <Link href="/blog/stocky-ai" className="ph-link">
                Full Stocky story
              </Link>
            </p>
          </div>
        </section>

        <section className="tr-section" aria-labelledby="method-h">
          <div className="ph-wrap">
            <div className="tr-method">
            <h2 id="method-h" className="paper-h2">
              How this is counted
            </h2>
            <p>
              Reconstructed from my Dhan trade book by FIFO. Headline, curve and calendar show <em>gross</em> realized P&amp;L (matching the Dhan
              app); the net-of-charges figure (after brokerage and STT) is shown alongside, and each day&apos;s drill-down on the Dhan page lists
              both. Risk-adjusted ratios are computed on the net series. The current day is mark-to-market (provisional); stats use settled days
              only.
            </p>
            {ex && (
              <p>
                {exclusionSentences(ex.label)} Figures marked rule-based leave those {ex.count} trades out; the all-trades return is shown beside
                them.
              </p>
            )}
            <p>
              Sharpe is per-active-day, annualised by root-252 (no-position days excluded, so not calendar-annualised), risk-free = 0. Drawdown-% is
              on a declared capital base. Ratios come from a small sample ({m?.activeDays ?? 0} active days) and will move materially as the record
              grows. Single account, single regime, no benchmark.
            </p>
            {since && (
              <p>
                Window: {since} onward. The book traded before that date; those days are excluded here.
              </p>
            )}
            <p>
              <strong>Disclaimer.</strong> An illustrative record of my own personal trading account, shown for transparency and educational purposes
              only. <em>Not</em> investment advice, a research recommendation, or a solicitation to buy, sell or copy any trade. Past performance is
              not indicative of future results; derivatives carry substantial risk of loss. I am not a SEBI-registered investment adviser.
            </p>
            <p className="tr-cta">
              Want to run this yourself?{" "}
              <a className="ph-link" href={SITE.socials.topmate} target="_blank" rel="noreferrer">
                Mirror this book on your own account
              </a>
            </p>
            </div>
          </div>
        </section>
      </main>
    </PressShell>
  );
}
