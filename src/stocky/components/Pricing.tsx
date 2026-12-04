"use client";

import { useState } from "react";
import { BUNDLE, PLANS, type TermMonths } from "../config";
import { formatINR, priceFor } from "../pricing";
import { PriceBlock, TermToggle } from "./Term";

/** Four plan cards on one shared grid, the bundle as its own wider card, one term toggle over all five. */
export default function Pricing() {
  const [term, setTerm] = useState<TermMonths>(1);
  const [changed, setChanged] = useState(false);
  const change = (t: TermMonths) => {
    setTerm(t);
    setChanged(true);
  };
  const separate = PLANS.reduce((a, p) => a + priceFor(p, term).perMonth, 0);
  const less = separate - priceFor(BUNDLE, term).perMonth;
  return (
    <div className="sx-pricing">
      <TermToggle term={term} onChange={change} />
      <div className="sx-price-grid">
        <ul className="sx-price-plans">
          {PLANS.map((p) => (
            <li key={p.slug} className="sx-pcard" data-plan={p.slug}>
              <h3 className="sx-pcard-h">{p.name}</h3>
              <p className="sx-pcard-sub">{p.instruments}</p>
              <PriceBlock item={p} term={term} changed={changed} />
              <p className="sx-pcard-min">
                Minimum capital <span className="sx-n">{formatINR(p.minCapital)}</span>
              </p>
            </li>
          ))}
        </ul>
        <div className="sx-pcard sx-pcard-bundle" data-plan={BUNDLE.slug}>
          <h3 className="sx-pcard-h">{BUNDLE.name}</h3>
          <p className="sx-pcard-sub">Every signal from all four plans, in one subscription.</p>
          <PriceBlock item={BUNDLE} term={term} changed={changed} size="lg" />
          <ul className="sx-bundle-list" aria-label="The same four plans bought one by one">
            {PLANS.map((p) => (
              <li key={p.slug}>
                <span>{p.name}</span>
                <span className="sx-n">{formatINR(priceFor(p, term).perMonth)}</span>
              </li>
            ))}
            <li className="sx-bundle-total">
              <span>One by one</span>
              <span className="sx-n">{formatINR(separate)} a month</span>
            </li>
          </ul>
          <p className="sx-pcard-vs">
            Together you pay <strong className="sx-n">{formatINR(less)} a month less</strong>.
          </p>
          <p className="sx-pcard-min">
            Minimum capital <span className="sx-n">{formatINR(BUNDLE.minCapital)}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
