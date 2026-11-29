"use client";

/**
 * Per-day drill-down: lazily fetches one day's trades from the public track-trades endpoint
 * and lists them in a scrolling table. Per-trade P&L is gross (realized); the footer shows
 * the day's gross total and the net after charges. Surfaces per-instrument detail publicly,
 * a ck-authorised override of the aggregate-only rule (2026-07-11). Unfiltered: it lists
 * every trade of the day, including any the rule-based headline leaves out.
 */
import { useEffect, useRef, useState } from "react";
import { clockTime, inr, inr2 } from "@/lib/format";
import { fmtDayLong } from "../track-record/chartMath";

const TRADES_URL =
  process.env.NEXT_PUBLIC_TRACK_TRADES_URL || "https://zerodha-tg-bot.vercel.app/api/dhan/track-trades";

type TradeRow = { time: string; sym: string; side: "BUY" | "SELL"; qty: number; price: number; realized: number; charges: number };
type State =
  | { k: "loading" }
  | { k: "error" }
  | { k: "ok"; trades: TradeRow[]; net: number; gross: number; charges: number };

const pnl = (n: number) => (n > 0 ? "dh-pos" : n < 0 ? "dh-neg" : "");
const signed = (n: number) => `${n > 0 ? "+" : ""}${inr(n)}`;

export default function DayTrades({ date, id }: { date: string; id: string }) {
  const [state, setState] = useState<State>({ k: "loading" });
  const cache = useRef<Map<string, State>>(new Map());

  useEffect(() => {
    const cached = cache.current.get(date);
    if (cached) {
      setState(cached);
      return;
    }
    let alive = true;
    setState({ k: "loading" });
    (async () => {
      try {
        const res = await fetch(`${TRADES_URL}?date=${date}&t=${Math.floor(Date.now() / 60000)}`);
        if (!res.ok) throw new Error(String(res.status));
        const json = await res.json();
        const next: State = json?.ok
          ? {
              k: "ok",
              trades: json.trades ?? [],
              net: json.net ?? 0,
              gross: json.gross ?? json.net ?? 0,
              charges: json.charges ?? 0,
            }
          : { k: "error" };
        cache.current.set(date, next);
        if (alive) setState(next);
      } catch {
        if (alive) setState({ k: "error" });
      }
    })();
    return () => {
      alive = false;
    };
  }, [date]);

  return (
    <div id={id} className="dh-day" role="region" aria-live="polite" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="dh-day-h">
        Trades on {fmtDayLong(date)}
      </h3>
      {state.k === "loading" && <p className="dh-day-note">loading trades…</p>}
      {state.k === "error" && <p className="dh-day-note">trade detail unavailable for this day</p>}
      {state.k === "ok" && state.trades.length === 0 && <p className="dh-day-note">no trade detail retained for this day</p>}
      {state.k === "ok" && state.trades.length > 0 && (
        <div className="tr-scroll dh-trades" data-lenis-prevent tabIndex={0} role="region" aria-label="Trades for the day, scrollable">
          <table>
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Instrument</th>
                <th scope="col">Side</th>
                <th scope="col" className="tr-num">Qty</th>
                <th scope="col" className="tr-num">Price</th>
                <th scope="col" className="tr-num">P&amp;L (₹)</th>
              </tr>
            </thead>
            <tbody>
              {state.trades.map((r, i) => (
                <tr key={i}>
                  <td className="paper-mono dh-dim">{clockTime(r.time)}</td>
                  <td className="paper-mono">{r.sym}</td>
                  <td className="paper-mono">{r.side}</td>
                  <td className="tr-num">{r.qty}</td>
                  <td className="tr-num">{inr2(r.price)}</td>
                  <td className={`tr-num ${pnl(r.realized)}`}>{signed(r.realized)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={5}>Day total · gross</th>
                <td className={`tr-num ${pnl(state.gross)}`}>{signed(state.gross)}</td>
              </tr>
              <tr className="dh-foot-sub">
                <th scope="row" colSpan={5}>net of ₹{Math.abs(Math.round(state.charges)).toLocaleString("en-US")} charges</th>
                <td className="tr-num">{signed(state.net)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
