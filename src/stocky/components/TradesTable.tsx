"use client";

import { useState } from "react";
import { fmtDay, signedPct } from "@/paper/pages/track-record/chartMath";
import type { Trade } from "../trades";

const STEP = 50;
const SIDE = { BUY: "Buy", SELL: "Sell", SPREAD: "Spread", BASKET: "Basket" } as const;
const px = (n: number | null) => (n == null ? "–" : n.toLocaleString("en-IN", { maximumFractionDigits: 2 }));

/** Newest trades first, 50 at a time. */
export default function TradesTable({ trades, label }: { trades: Trade[]; label: string }) {
  const [n, setN] = useState(STEP);
  const rows = trades.slice(0, n);
  return (
    <>
      <div className="tr-scroll" data-lenis-prevent tabIndex={0} role="region" aria-label={label}>
        <table className="sg-trades">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Instrument</th>
              <th scope="col">Side</th>
              <th scope="col" className="tr-num">Entry</th>
              <th scope="col" className="tr-num">Exit</th>
              <th scope="col" className="tr-num">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t, i) => (
              <tr key={`${t.date}-${t.instrument}-${i}`}>
                <th scope="row">{fmtDay(t.date)}</th>
                <td className="sg-ins">
                  {t.instrument}
                  {t.backtest && <span className="sg-bt">Backtest</span>}
                </td>
                <td>{SIDE[t.side]}</td>
                <td className="tr-num">{px(t.entry)}</td>
                <td className="tr-num">{px(t.exit)}</td>
                <td className={`tr-num ${t.resultPct == null ? "" : t.resultPct > 0 ? "tr-pos" : t.resultPct < 0 ? "tr-neg" : ""}`}>
                  {t.resultPct == null ? "–" : signedPct(t.resultPct, 2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {trades.length > n && (
        <button type="button" className="sx-btn sg-more" onClick={() => setN(n + STEP)}>
          Show {Math.min(STEP, trades.length - n)} more of {trades.length - n}
        </button>
      )}
    </>
  );
}
