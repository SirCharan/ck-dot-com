import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import type { Stats } from "../curves";

/** A helper line. With `short` set, a terser line is added for a host page to show on phones instead (its CSS picks one). */
function Sub({ long, short }: { long: string; short?: string }) {
  if (!short) return <span className="sx-tile-sub">{long}</span>;
  return (
    <>
      <span className="sx-tile-sub sx-tile-long">{long}</span>
      <span className="sx-tile-sub sx-tile-short">{short}</span>
    </>
  );
}

/** Return, Max drawdown, Win days, Positive months. P&L colour only on the signed figures, always with a sign. */
export default function Tiles({ stats: s, start, short = false }: { stats: Stats; start: string; short?: boolean }) {
  return (
    <dl className="sx-tiles">
      <div className="sx-tile sx-tile-lead">
        <dt>Return</dt>
        <dd>
          <span className={s.totalReturn >= 0 ? "sx-pos" : "sx-neg"}>{signedPct(s.totalReturn)}</span>
          <Sub long={`since ${fmtMonth(start)}`} />
        </dd>
      </div>
      <div className="sx-tile">
        <dt>Max drawdown</dt>
        <dd>
          <span className="sx-neg">{signedPct(s.maxDrawdown)}</span>
          <Sub long="largest fall from a high" short={short ? "peak to trough" : undefined} />
        </dd>
      </div>
      <div className="sx-tile">
        <dt>Win days</dt>
        <dd>
          {s.winDayPct}%<Sub long="of trading days ended in profit" short={short ? "of days" : undefined} />
        </dd>
      </div>
      <div className="sx-tile">
        <dt>Positive months</dt>
        <dd>
          {s.positiveMonths} of {s.months}
          <Sub long="months ended in profit" short={short ? "in profit" : undefined} />
        </dd>
      </div>
    </dl>
  );
}
