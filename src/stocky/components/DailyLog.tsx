import { fmtDay, signedPct } from "@/paper/pages/track-record/chartMath";

type Row = { date: string; dayPct: number; pct: number };

function Table({ rows, label }: { rows: Row[]; label: string }) {
  return (
    <div className="tr-scroll" data-lenis-prevent tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col" className="tr-num">
              Day
            </th>
            <th scope="col" className="tr-num">
              Running total
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.date}>
              <th scope="row">{fmtDay(r.date)}</th>
              <td className={`tr-num ${r.dayPct > 0 ? "tr-pos" : r.dayPct < 0 ? "tr-neg" : ""}`}>{signedPct(r.dayPct, 2)}</td>
              <td className="tr-num">{signedPct(r.pct, 1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Server-rendered. Newest rows first: `shown` in plain view, the rest behind a native disclosure. `cap` limits the page weight. */
export default function DailyLog({ daily, shown = 30, cap = Infinity }: { daily: Row[]; shown?: number; cap?: number }) {
  const rows = daily.slice(-cap).reverse();
  const rest = rows.slice(shown);
  return (
    <>
      <Table rows={rows.slice(0, shown)} label="Latest daily results, scrollable" />
      {rest.length > 0 && (
        <details className="tr-data">
          <summary>Show all {rows.length} days</summary>
          <Table rows={rest} label="Earlier daily results, scrollable" />
        </details>
      )}
      {cap < daily.length && (
        <p className="ss-figcap">
          The log shows the latest {rows.length} of {daily.length} days. The curve and monthly grid cover them all.
        </p>
      )}
    </>
  );
}
