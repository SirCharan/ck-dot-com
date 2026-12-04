"use client";

import { fmtDay, signedPct } from "@/paper/pages/track-record/chartMath";

/** [date, day %, running total %]: compact so the page payload stays small. */
export type DayRow = [string, number, number];

/** Client component only so its rows travel as compact tuples instead of a rendered tree; the HTML is the same. */
export default function DailyTable({ rows, label }: { rows: DayRow[]; label: string }) {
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
          {rows.map(([date, dayPct, pct]) => (
            <tr key={date}>
              <th scope="row">{fmtDay(date)}</th>
              <td className={`tr-num ${dayPct > 0 ? "tr-pos" : dayPct < 0 ? "tr-neg" : ""}`}>{signedPct(dayPct, 2)}</td>
              <td className="tr-num">{signedPct(pct, 1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

