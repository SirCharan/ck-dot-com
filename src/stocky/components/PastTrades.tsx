import { fmtDay } from "@/paper/pages/track-record/chartMath";
import type { PlanCurve } from "../curves";
import { latestFirst, type PlanTrades } from "../trades";
import DailyLog from "./DailyLog";
import TradesTable from "./TradesTable";

/** The trade list once it exists; until then the daily results log, under one line that says so. */
export default function PastTrades({ name, trades, daily }: { name: string; trades: PlanTrades; daily: PlanCurve["daily"] }) {
  if (!trades.trades.length) {
    return (
      <>
        <p className="sx-figcap">Trade-by-trade history is being added. Until then, here is each day&apos;s result.</p>
        <DailyLog daily={daily} cap={daily.length > 600 ? 250 : undefined} />
      </>
    );
  }
  return (
    <>
      <TradesTable trades={latestFirst(trades.trades)} label={`${name}, past trades, scrollable`} />
      {trades.capturedAt && <p className="sx-figcap">Captured {fmtDay(trades.capturedAt)}.</p>}
    </>
  );
}
