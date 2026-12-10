"use client";

import { useEffect, useState } from "react";
import type { PlanCurve } from "../curves";
import type { PlanSlug } from "../config";
import { loadTrades, type PlanTrades } from "../trades";
import DailyLog from "./DailyLog";
import TradesTable from "./TradesTable";

/** Trades of one plan, fetched when its view opens. Real trades by default; simulated ones behind a switch. */
export default function PastTrades({ slug, name, daily }: { slug: PlanSlug; name: string; daily: PlanCurve["daily"] }) {
  const [data, setData] = useState<PlanTrades | null>(null);
  const [failed, setFailed] = useState(false);
  const [withBacktest, setWithBacktest] = useState(false);

  useEffect(() => {
    let live = true;
    loadTrades(slug).then((d) => live && setData(d), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [slug]);

  const log = (
    <details className="tr-data sg-daily">
      <summary>Daily results log</summary>
      <DailyLog daily={daily} cap={daily.length > 600 ? 250 : undefined} />
    </details>
  );

  if (failed) return <><p className="sg-note">The trade list did not load. Here is each day&apos;s result instead.</p><DailyLog daily={daily} cap={daily.length > 600 ? 250 : undefined} /></>;
  if (!data) return <p className="sg-note" role="status">Loading trades…</p>;

  const real = data.trades.filter((t) => !t.backtest);
  const simCount = data.trades.length - real.length;
  const rows = withBacktest ? data.trades : real;
  return (
    <>
      <p className="sg-note">These are the trades the strategy provider has published for this plan, newest first.</p>
      {simCount > 0 && (
        <label className="sg-switch">
          <input type="checkbox" role="switch" checked={withBacktest} onChange={(e) => setWithBacktest(e.target.checked)} />
          <span>Include backtest trades ({simCount.toLocaleString("en-IN")})</span>
        </label>
      )}
      {real.length === 0 && !withBacktest && (
        <p className="sg-note">No trades placed in the market yet for this plan. Turn on the switch to see its backtest trades.</p>
      )}
      {rows.length > 0 && <TradesTable key={String(withBacktest)} trades={rows} label={`${name}, past trades, scrollable`} />}
      <p className="sx-figcap">Result is the return on the capital the strategy deploys for that trade. Backtest trades are simulated, not placed in the market.</p>
      {log}
    </>
  );
}
