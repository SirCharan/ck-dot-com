import Link from "next/link";
import { formatWindowStart } from "@/lib/trackRecord";
import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import MonthlyGrid from "@/stocky/components/MonthlyGrid";
import RangeCurve from "@/stocky/components/RangeCurve";
import Tiles from "@/stocky/components/Tiles";
import { ATTRIBUTION } from "@/stocky/config";
import { loadTrades } from "@/stocky/trades";
import { MyPortfolioNote } from "./Perf";
import TradeLog from "./TradeLog";
import { myPortfolioLog, type LogRow, type PortfolioNote } from "./myPortfolio";
import type { SignalsPlan } from "./perfPlans";
import { seriesStats, tradeStats, type TradeStats } from "./perfStats";
import type { Payload } from "@/lib/trackRecord";

const CRYPTO_URL = "https://drishtisignals.in";
const tone = (n: number) => (n > 0 ? "sx-pos" : n < 0 ? "sx-neg" : "");

function Fig({ label, value, sub, cls }: { label: string; value: string; sub?: string; cls?: string }) {
  return (
    <div className="sg-fig">
      <dt>{label}</dt>
      <dd>
        <span className={cls}>{value}</span>
        {sub && <span className="sg-fig-sub">{sub}</span>}
      </dd>
    </div>
  );
}

function basis(slug: string) {
  if (slug === "my-portfolio") return "This is my own account, not a model or a backtest. The curve is the rule-based book, in percent of the account's capital base.";
  if (slug === "crypto") return "Published results of the Drishti crypto signals, in percent of their capital base. Not customer returns.";
  return ATTRIBUTION;
}

/** One tab of /signals/performance: basis, curve, every stat computed from the series, month grid and past trades. */
export default async function PerfDetail({ plan, note, data }: { plan: SignalsPlan; note: PortfolioNote | null; data: Payload | null }) {
  const s = seriesStats(plan.full);
  const optionSlug = plan.slug === "option-buying" || plan.slug === "option-selling" ? plan.slug : null;
  const planTrades = optionSlug ? await loadTrades(optionSlug) : null;
  const ts: TradeStats | null = planTrades ? tradeStats(planTrades.trades) : null;
  const mine = plan.slug === "my-portfolio" ? myPortfolioLog(data) : null;
  const myRows: LogRow[] | null = mine ? [...mine.days, ...mine.excluded] : null;

  return (
    <div className="sx tr-root sg-perf sg-perfpage" id="perf-panel" aria-labelledby={`perf-tab-${plan.slug}`}>
      <p className="sg-basis">{basis(plan.slug)}</p>

      <div className="sx-perf-chart sg-perf-chart">
        <RangeCurve points={plan.series} size="lead" captionId="perf-h" label={`${plan.name}, cumulative return in percent of the capital base`} />
        {plan.slug === "my-portfolio" && note && <MyPortfolioNote n={note} />}
      </div>

      {s ? (
        <>
          <Tiles stats={plan.stats} start={plan.start} short />
          <h2 className="sg-h3">More detail</h2>
          <dl className="sg-figs" data-testid="more-stats">
            <Fig label="Start date" value={formatWindowStart(s.start) ?? s.start} sub={`${s.days} trading days to ${formatWindowStart(s.end) ?? s.end}`} />
            <Fig label="Current drawdown" value={s.currentDrawdown === 0 ? "0.0%" : signedPct(s.currentDrawdown)} sub="from the highest point so far" cls={tone(s.currentDrawdown)} />
            <Fig label="Best month" value={signedPct(s.bestMonth.pct)} sub={fmtMonth(`${s.bestMonth.month}-01`)} cls={tone(s.bestMonth.pct)} />
            <Fig label="Worst month" value={signedPct(s.worstMonth.pct)} sub={fmtMonth(`${s.worstMonth.month}-01`)} cls={tone(s.worstMonth.pct)} />
            <Fig label="Average month" value={signedPct(s.avgMonth)} sub={`across ${s.months} months`} cls={tone(s.avgMonth)} />
            <Fig label="Longest winning streak" value={`${s.longestWinStreak} days`} sub="in a row, each ended in profit" />
            <Fig label="Longest losing streak" value={`${s.longestLossStreak} days`} sub="in a row, each ended in a loss" />
          </dl>

          {ts && (
            <>
              <h2 className="sg-h3">Trade by trade</h2>
              <dl className="sg-figs" data-testid="trade-stats">
                <Fig label="Trades" value={String(ts.count)} sub="placed trades with a result" />
                <Fig label="Win rate" value={`${ts.winRate.toFixed(1)}%`} sub="of trades ended in profit" />
                {ts.avgWin != null && <Fig label="Average win" value={signedPct(ts.avgWin)} sub="per winning trade" cls="sx-pos" />}
                {ts.avgLoss != null && <Fig label="Average loss" value={signedPct(ts.avgLoss)} sub="per losing trade" cls="sx-neg" />}
                {ts.profitFactor != null && <Fig label="Profit factor" value={ts.profitFactor.toFixed(2)} sub="total wins divided by total losses" />}
              </dl>
            </>
          )}

          <h2 className="sg-h3">Month by month</h2>
          <MonthlyGrid monthly={s.monthly} />
        </>
      ) : (
        <p className="sg-log-note">Not enough data yet to compute these figures.</p>
      )}

      <h2 className="sg-h3" id="log-h">Past trades</h2>
      {optionSlug && planTrades && (
        <>
          <p className="sg-log-note" data-testid="trade-basis">
            Result is each trade&apos;s return on the capital the strategy puts into it, newest first. Trades from the strategies behind this plan, as published, from {planTrades.trades.at(-1)?.date}.{" "}
            {planTrades.backtestExcluded > 0
              ? `${planTrades.backtestExcluded} rows the provider flags as backtest (simulated, not placed) are left out of the log and the figures above.`
              : "No rows flagged as backtest."}
          </p>
          <TradeLog plan={optionSlug} caption={`${plan.name}: past trades`} />
        </>
      )}
      {myRows && mine && (
        <>
          <p className="sg-log-note" data-testid="trade-basis">
            One row per trading day of the curve above, as a percent of the capital base. {mine.excluded.length} extra {mine.excluded.length === 1 ? "row marks" : "rows mark"} the day{mine.excluded.length === 1 ? "" : "s"} when the
            {note ? ` ${note.count}` : ""} left-out trades moved the account; they are not in the curve above. The feed gives those trades as a total, so they appear by day, not by fill.
            Every fill of a day is on <Link href="/dhan">the Dhan page</Link>.
          </p>
          <TradeLog rows={myRows} resultLabel="Day" caption="My portfolio: result by trading day" />
        </>
      )}
      {plan.slug === "crypto" && (
        <p className="sg-log-note" data-testid="trade-basis">
          Trade log for crypto is on <a href={CRYPTO_URL}>drishtisignals.in</a>.
        </p>
      )}
    </div>
  );
}
