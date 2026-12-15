"use client";

import { useState } from "react";
import HowPhone from "./HowPhone";

const STEPS = [
  { h: "Pick a plan and pay on Topmate.", s: "Option buying, Option selling or Copy my portfolio. Billed monthly, by UPI or card." },
  { h: "Link your Telegram once.", s: "Topmate then adds you to your plan's private channel by itself." },
  { h: "Get every trade as one message.", s: "Stocky Bot posts each entry, exit or hedge: the instrument, buy or sell, the price and the time." },
  { h: "Place it yourself, with any broker.", s: "Cancel on Topmate any time. Channel access ends with the membership." },
];

/** /signals "How does it work?": four steps beside a phone acting out each one, the current step lit. */
export default function How() {
  const [active, setActive] = useState(-1); // -1: no animation (reduced motion or before JS), every step at full strength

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
        </div>
        <div className="sg-how-phone">
          <HowPhone onScene={setActive} />
        </div>
      </div>
    </section>
  );
}
