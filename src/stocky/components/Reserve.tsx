"use client";

import { useState } from "react";
import {
  BUNDLE,
  PLANS,
  REFUND_LINE,
  SIGNUPS_OPEN,
  type TermMonths,
} from "../config";
import { formatINR, priceFor } from "../pricing";
import type { Reservation } from "../reserve";
import ReserveForm from "./ReserveForm";
import { billedLine, TermToggle, TERM_NAME } from "./Term";

const ITEMS = [...PLANS, BUNDLE];

/**
 * Plan and term chooser with a live summary. While signups are closed the form is not rendered
 * at all (no inputs in the HTML); the button is a disabled "Opening soon". `open` exists for tests.
 */
export default function Reserve({
  open = SIGNUPS_OPEN,
  initialPlan = BUNDLE.slug,
}: {
  open?: boolean;
  initialPlan?: Reservation["plan"];
}) {
  const [plan, setPlan] = useState<Reservation["plan"]>(initialPlan);
  const [term, setTerm] = useState<TermMonths>(1);
  const [changed, setChanged] = useState(false);
  const item = ITEMS.find((i) => i.slug === plan) ?? BUNDLE;
  const p = priceFor(item, term);

  return (
    <div className="sx-reserve">
      <div className="sx-reserve-pick">
        <div className="sx-pick">
          <p className="sx-pick-label" aria-hidden="true">
            Plan
          </p>
          <div className="sx-seg sx-plans-pick" role="group" aria-label="Plan">
            {ITEMS.map((i) => (
              <button
                key={i.slug}
                type="button"
                className="sx-seg-btn"
                aria-pressed={i.slug === plan}
                onClick={() => {
                  setPlan(i.slug);
                  setChanged(true);
                }}
              >
                {i.slug === BUNDLE.slug ? "All four" : i.name}
              </button>
            ))}
          </div>
        </div>
        <div className="sx-pick">
          <p className="sx-pick-label" aria-hidden="true">
            Term
          </p>
          <TermToggle
            term={term}
            onChange={(t) => {
              setTerm(t);
              setChanged(true);
            }}
          />
        </div>
      </div>

      <div className="sx-reserve-sum">
        <p className="sx-reserve-line" aria-live="polite">
          <span className="sx-reserve-what">
            {item.name}, {TERM_NAME[term].toLowerCase()}
          </span>
          <span
            className={`sx-reserve-price sx-n${changed ? " sx-swap" : ""}`}
            key={`${plan}-${term}`}
          >
            {formatINR(p.perMonth)} a month
          </span>
          <span className="sx-reserve-billed">
            {billedLine(item, term)}
            {p.saved ? `, you save ${formatINR(p.saved)}` : ""}. Minimum capital{" "}
            {formatINR(item.minCapital)}.
          </span>
        </p>
        <div>
          {open ? (
            <ReserveForm plan={plan} term={term} />
          ) : (
            <div className="sx-reserve-closed">
              <button
                type="button"
                className="sx-btn"
                disabled
                aria-describedby="sx-closed-note"
              >
                Opening soon
              </button>
              <p id="sx-closed-note" className="sx-reserve-note">
                Reservations open shortly. Founding members pay nothing until
                signals start.
              </p>
            </div>
          )}
          <p className="sx-reserve-refund">{REFUND_LINE}</p>
        </div>
      </div>
    </div>
  );
}
