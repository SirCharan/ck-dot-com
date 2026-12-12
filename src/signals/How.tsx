"use client";

import { useCallback, useState } from "react";
import { EXECUTION_LINE } from "@/stocky/config";
import Phone, { type Phase } from "./Phone";

const STEPS = [
  { h: "Pick a plan and join its channel.", s: "Option buying, option selling or the full portfolio. Calls arrive on Telegram." },
  { h: "Get each trade as one message.", s: "Entry, stop loss and target on one card. Tap Show reason to see why." },
  { h: "Ask the bot about it.", s: "How many lots fit your capital, or a reminder to exit on time." },
  { h: "Place it yourself, with any broker.", s: "Nothing is placed for you, so every order is your call." },
];

/** Which step the phone is acting out: the chat opening, the signal, the questions, then the exit reminder. */
function stepFor(p: Phase): number {
  if (p.ring || p.out) return 3;
  if (p.compose || p.n >= 3) return 2;
  if (p.n >= 1) return 1;
  return 0;
}

/** /signals "How does it work?": four steps beside the hero's phone, the step it is acting out highlighted. */
export default function How() {
  const [active, setActive] = useState(-1); // -1: no animation (reduced motion or before JS), every step at full strength
  const onPhase = useCallback((p: Phase) => setActive(stepFor(p)), []);

  return (
    <section id="how" className="sg-sec" aria-labelledby="sg-how-h">
      <h2 id="sg-how-h" className="sg-h2">How does it work?</h2>
      <div className={active < 0 ? "sg-how" : "sg-how is-live"}>
        <div className="sg-how-steps">
          <ol className="sg-steps">
            {STEPS.map((st, i) => (
              <li key={st.h} className="sg-step" data-active={i === active || undefined}>
                <span className="sg-step-n" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="sg-step-h">{st.h}</h3>
                  <p className="sg-step-s">{st.s}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="sg-how-exec">{EXECUTION_LINE}</p>
        </div>
        <div className="sg-how-phone">
          <p className="sg-how-cap">
            <strong>Illustrative example.</strong> Not a real trade or a recommendation.
          </p>
          <Phone onPhase={onPhase} />
        </div>
      </div>
    </section>
  );
}
