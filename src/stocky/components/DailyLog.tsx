import DailyTable, { type DayRow } from "./DailyTable";

type Row = { date: string; dayPct: number; pct: number };

/** Server-rendered. Newest rows first: `shown` in plain view, the rest behind a native disclosure. `cap` limits the page weight. */
export default function DailyLog({ daily, shown = 30, cap = Infinity }: { daily: Row[]; shown?: number; cap?: number }) {
  const rows: DayRow[] = daily.slice(-cap).reverse().map((r) => [r.date, r.dayPct, r.pct]);
  const rest = rows.slice(shown);
  return (
    <>
      <DailyTable rows={rows.slice(0, shown)} label="Latest daily results, scrollable" />
      {rest.length > 0 && (
        <details className="tr-data">
          <summary>Show all {rows.length} days</summary>
          <DailyTable rows={rest} label="Earlier daily results, scrollable" />
        </details>
      )}
      {cap < daily.length && (
        <p className="sx-figcap">
          The log shows the latest {rows.length} of {daily.length} days. The curve and monthly grid cover them all.
        </p>
      )}
    </>
  );
}
