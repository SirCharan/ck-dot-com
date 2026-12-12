"use client";

import { useState } from "react";
import { groupINR, parseRupees } from "@/stocky/calc";
import { formatINR } from "@/stocky/pricing";
import { CALC_ITEMS, describeSignalsCapital } from "./calc";

const CHIPS = [10000, 50000, 100000];

/** /signals/pricing: rupee input → the plans it covers and what the next one needs. Same markup as the stocky calculator. */
export default function Calculator({ initial = 10000 }: { initial?: number }) {
  const [amount, setAmount] = useState(initial);
  const r = describeSignalsCapital(amount);
  return (
    <div className="sx-calc">
      <div className="sx-calc-in">
        <label htmlFor="sg-capital" className="sx-calc-label">
          Your trading capital
        </label>
        <div className="sx-calc-field">
          <span aria-hidden="true">₹</span>
          <input
            id="sg-capital"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="0"
            value={groupINR(amount)}
            onChange={(e) => setAmount(parseRupees(e.target.value))}
            aria-describedby="sg-calc-out"
          />
        </div>
        <div className="sx-seg sx-calc-chips" role="group" aria-label="Quick amounts">
          {CHIPS.map((c) => (
            <button key={c} type="button" className="sx-seg-btn sx-calc-chip" aria-pressed={amount === c} onClick={() => setAmount(c)}>
              {formatINR(c)}
            </button>
          ))}
        </div>
      </div>
      <div className="sx-calc-out">
        <div id="sg-calc-out" role="status" aria-live="polite" aria-atomic="true">
          <p className="sx-calc-head">{r.headline}</p>
          {r.next && <p className="sx-calc-next">{r.next}</p>}
        </div>
        <ul className="sx-calc-list">
          {CALC_ITEMS.map((it) => {
            const ok = r.covered.includes(it.slug);
            return (
              <li key={it.slug} className={ok ? "is-ok" : undefined} data-covered={ok ? "yes" : "no"}>
                <span className="sx-calc-mark" aria-hidden="true">
                  {ok ? (
                    <svg viewBox="0 0 16 16">
                      <path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" />
                    </svg>
                  ) : null}
                </span>
                <span className="sx-calc-name">{it.name}</span>
                <span className="sx-calc-min sx-n">
                  <span className="sx-vh">{ok ? "Covered. Minimum " : "Not covered. Minimum "}</span>
                  {formatINR(it.minCapital)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
