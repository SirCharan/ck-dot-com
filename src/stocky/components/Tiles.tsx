import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import type { Stats } from "../curves";

/** Return, Max drawdown, Win days, Positive months. P&L colour only on the signed figures, always with a sign. */
export default function Tiles({ stats: s, start }: { stats: Stats; start: string }) {
  return (
    <dl className="sx-tiles">
      <div className="sx-tile sx-tile-lead">
        <dt>Return</dt>
        <dd>
          <span className={s.totalReturn >= 0 ? "sx-pos" : "sx-neg"}>{signedPct(s.totalReturn)}</span>
          <span className="sx-tile-sub">since {fmtMonth(start)}</span>
        </dd>
      </div>
      <div className="sx-tile">
        <dt>Max drawdown</dt>
        <dd>
          <span className="sx-neg">{signedPct(s.maxDrawdown)}</span>
          <span className="sx-tile-sub">largest fall from a high</span>
        </dd>
      </div>
      <div className="sx-tile">
        <dt>Win days</dt>
        <dd>
          {s.winDayPct}%<span className="sx-tile-sub">of trading days ended in profit</span>
        </dd>
      </div>
      <div className="sx-tile">
        <dt>Positive months</dt>
        <dd>
          {s.positiveMonths} of {s.months}
          <span className="sx-tile-sub">months ended in profit</span>
        </dd>
      </div>
    </dl>
  );
}
