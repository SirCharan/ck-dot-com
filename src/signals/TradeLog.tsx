"use client";

import { useEffect, useMemo, useState } from "react";
import { signedPct } from "@/paper/pages/track-record/chartMath";
import { loadTrades } from "@/stocky/trades";
import type { LogRow } from "./myPortfolio";

const STEP = 25;
const num = (n: number | null) => (n == null ? "–" : n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const tone = (n: number | null) => (n == null || n === 0 ? "" : n > 0 ? "sx-pos" : "sx-neg");

/** Past trades, newest first by default. 25 rows at a time; cards on phones. Rows come from a plan's trade file (loaded when the tab opens) or are passed in. */
export default function TradeLog({
  plan,
  rows: given,
  caption,
  resultLabel = "Result",
  emptyNote = "No rows to show.",
}: {
  plan?: "option-buying" | "option-selling";
  rows?: LogRow[];
  caption: string;
  resultLabel?: string;
  emptyNote?: string;
}) {
  const [loaded, setLoaded] = useState<LogRow[] | null>(given ?? null);
  const [failed, setFailed] = useState(false);
  const [newestFirst, setNewestFirst] = useState(true);
  const [shown, setShown] = useState(STEP);

  useEffect(() => {
    if (!plan) return;
    let live = true;
    loadTrades(plan)
      .then((p) => live && setLoaded(p.trades.map((t) => ({ date: t.date, instrument: t.instrument, side: t.side, entry: t.entry, exit: t.exit, resultPct: t.resultPct }))))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [plan]);

  const rows = useMemo(() => {
    if (!loaded) return [];
    const out = [...loaded].sort((a, b) => a.date.localeCompare(b.date));
    return newestFirst ? out.reverse() : out;
  }, [loaded, newestFirst]);

  if (failed) return <p className="sg-log-note">The trade log could not be loaded. Reload the page to try again.</p>;
  if (!loaded) return <p className="sg-log-note" role="status">Loading trades…</p>;
  if (!rows.length) return <p className="sg-log-note">{emptyNote}</p>;

  const visible = rows.slice(0, shown);
  return (
    <div className="sg-log">
      <div className="sg-log-bar">
        <button type="button" className="sg-log-sort" onClick={() => { setNewestFirst((v) => !v); setShown(STEP); }}>
          Sorted by date, {newestFirst ? "newest first" : "oldest first"}. Switch to {newestFirst ? "oldest first" : "newest first"}
        </button>
      </div>
      <table>
        <caption className="sg-vh">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={newestFirst ? "descending" : "ascending"}>Date</th>
            <th scope="col">Instrument</th>
            <th scope="col">Side</th>
            <th scope="col" className="sg-log-n">Entry</th>
            <th scope="col" className="sg-log-n">Exit</th>
            <th scope="col" className="sg-log-n">{resultLabel}</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((r, i) => (
            <tr key={`${r.date}-${r.instrument}-${i}`} className={r.tag ? "sg-log-flag" : undefined}>
              <td data-label="Date">{r.date}</td>
              <td data-label="Instrument">
                {r.instrument}
                {r.tag && <span className="sg-log-tag">{r.tag}</span>}
              </td>
              <td data-label="Side" className={r.side ? undefined : "sg-log-nil"}>{r.side ?? "–"}</td>
              <td data-label="Entry" className={`sg-log-n${r.entry == null ? " sg-log-nil" : ""}`}>{num(r.entry)}</td>
              <td data-label="Exit" className={`sg-log-n${r.exit == null ? " sg-log-nil" : ""}`}>{num(r.exit)}</td>
              <td data-label={resultLabel} className={`sg-log-n ${tone(r.resultPct)}`}>{r.resultPct == null ? "–" : signedPct(r.resultPct, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="sg-log-foot">
        <p role="status">Showing {visible.length} of {rows.length}</p>
        {visible.length < rows.length && (
          <button type="button" className="sg-btn sg-btn-ghost sg-log-more" onClick={() => setShown((n) => n + STEP)}>
            Show {Math.min(STEP, rows.length - visible.length)} more
          </button>
        )}
      </div>
    </div>
  );
}
