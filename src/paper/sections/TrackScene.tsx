import Link from "next/link";
import { CAPITAL_BASE, curveValue, exclusionSentences, formatWindowStart, selectRecord, type Payload } from "@/lib/trackRecord";
import { PROOF, STOCKY_VERIFIED } from "@/press/lib/proof";
import CurveScene from "./CurveScene";

export default function TrackScene({ dhan }: { dhan: Payload | null }) {
  // Rule-based series and metrics when the feed sends them, otherwise the full record as before.
  const rec = selectRecord(dhan);
  const series = rec.series;
  const e0 = dhan?.meta?.e0 ?? 0;
  const ok = series.length >= 2 && e0 > 0;
  // Percent of starting capital, gross (matches /track-record and the Dhan app). A 0 point
  // opens the line at the baseline: day one's own P&L is a real step, not the start level.
  const points = ok ? [0, ...series.map((s) => (curveValue(s) / e0) * 100)] : [];
  const m = rec.metrics;
  const ret = ok ? points[points.length - 1] : 0;
  const sharpe = m?.sharpeAnnualized ?? null;
  const dd = m?.maxDrawdownPct != null ? m.maxDrawdownPct * 100 : null;
  const since = formatWindowStart(dhan?.meta?.from);
  const asOf = dhan?.asOf ?? null;

  const head = (
    <div className="ph-wrap ph-curve-head">
      <h2 id="curve-h" className="paper-h2">
        The track record, in percent
      </h2>
      <p className="ph-sectionline">
        A rule-based book on Dhan, rebuilt daily, with no LLM in the loop.
        {asOf ? ` As of ${asOf}, return before charges.` : ""}{" "}
        Percent of ₹{CAPITAL_BASE / 100_000} lakh capital.
      </p>
      {rec.exclusions && <p className="ph-sectionline">{exclusionSentences(rec.exclusions.label)}</p>}
    </div>
  );
  const foot = (
    <div className="ph-wrap ph-curve-foot">
      <p className="ph-curve-before">
        Before this, <a className="ph-link" href={STOCKY_VERIFIED} target="_blank" rel="noopener noreferrer">Stocky</a>{" "}
        returned {PROOF.tickets[0].value} with a Sharpe of {PROOF.tickets[1].value}, and{" "}
        <a className="ph-link" href={PROOF.tickets[2].href} target="_blank" rel="noopener noreferrer">Timelock</a>, which I
        founded, reached {PROOF.tickets[2].value} in volume.
      </p>
      <Link href="/track-record" className="ph-link ph-curve-all">
        Full track record
      </Link>
    </div>
  );

  return (
    <section className="ph-section ph-curve" aria-labelledby="curve-h">
      {ok ? (
        <CurveScene
          points={points}
          figures={{ ret, sharpe, dd }}
          startLabel={since ?? series[0].date}
          endLabel={asOf ?? series[series.length - 1].date}
          head={head}
          foot={foot}
        />
      ) : (
        <>
          {head}
          <div className="ph-wrap">
            <p className="ph-sectionline">The live curve is unavailable right now. The full record has its own page.</p>
          </div>
          {foot}
        </>
      )}
    </section>
  );
}
