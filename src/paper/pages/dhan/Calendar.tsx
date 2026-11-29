"use client";

/**
 * Daily P&L calendar: one month at a time, Monday first, hairline grid. Every trade day is a
 * real button (date and net P&L in its label). Choosing one opens that day's trades directly
 * underneath; choosing it again closes them. Always the full, unfiltered book.
 */
import { useId, useMemo, useState } from "react";
import { inr, inrCompact } from "@/lib/format";
import { calendarMonths, monthGrid, monthTitle } from "./derive";
import { fmtDayLong } from "../track-record/chartMath";
import DayTrades from "./DayTrades";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const signed = (n: number, f: (v: number) => string) => (n > 0 ? `+${f(n)}` : f(n));

export default function Calendar({ series }: { series: { date: string; net: number }[] }) {
  const months = useMemo(() => calendarMonths(series), [series]);
  // Open on the latest month, unless it only has a day or two of trades and an earlier month exists.
  const [idx, setIdx] = useState(() => {
    const last = months.length - 1;
    const days = series.filter((s) => s.date.startsWith(months[last] ?? "x")).length;
    return Math.max(0, days < 3 && last > 0 ? last - 1 : last);
  });
  const [selected, setSelected] = useState<string | null>(null);
  const uid = useId().replace(/:/g, "");
  const panelId = `dh-day-${uid}`;
  const titleId = `dh-cal-${uid}`;

  const ym = months[idx];
  const weeks = useMemo(() => (ym ? monthGrid(series, ym) : []), [series, ym]);
  const maxAbs = Math.max(1, ...series.map((s) => Math.abs(s.net)));
  const go = (to: number) => {
    setIdx(to);
    setSelected(null);
  };
  if (!ym) return null;

  const level = (n: number) => Math.min(3, Math.ceil((Math.abs(n) / maxAbs) * 3)) || 1;

  return (
    <div className="dh-cal">
      <div className="dh-cal-nav">
        <button type="button" className="dh-nav-btn" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous month">
          <span aria-hidden="true">←</span> Prev
        </button>
        <p id={titleId} className="dh-cal-title" aria-live="polite">
          {monthTitle(ym)}
        </p>
        <button type="button" className="dh-nav-btn" onClick={() => go(idx + 1)} disabled={idx === months.length - 1} aria-label="Next month">
          Next <span aria-hidden="true">→</span>
        </button>
      </div>

      <table className="dh-grid" aria-labelledby={titleId}>
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col">{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, wi) => (
            <tr key={wi}>
              {w.map((c, ci) =>
                !c ? (
                  <td key={ci} className="dh-cell dh-pad" aria-hidden="true" />
                ) : c.net === null ? (
                  <td key={ci} className="dh-cell dh-off">
                    <span className="dh-day-n">{c.day}</span>
                  </td>
                ) : (
                  <td key={ci} className="dh-cell dh-on">
                    <button
                      type="button"
                      className={`dh-btn ${c.net > 0 ? "dh-pos" : c.net < 0 ? "dh-neg" : ""}`}
                      data-lvl={c.net === 0 ? 0 : level(c.net)}
                      aria-pressed={selected === c.iso}
                      aria-controls={selected === c.iso ? panelId : undefined}
                      aria-label={`${fmtDayLong(c.iso)}, net ${signed(c.net, inr)}. ${selected === c.iso ? "Hide" : "Show"} trades.`}
                      onClick={() => setSelected((cur) => (cur === c.iso ? null : c.iso))}
                    >
                      <span className="dh-day-n" aria-hidden="true">{c.day}</span>
                      <span className="dh-val paper-mono" aria-hidden="true">
                        <span className="dh-full">{signed(c.net, inr)}</span>
                        <span className="dh-short">{signed(c.net, inrCompact)}</span>
                      </span>
                    </button>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {selected && <DayTrades date={selected} id={panelId} />}
    </div>
  );
}
