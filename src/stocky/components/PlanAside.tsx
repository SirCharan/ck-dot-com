"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { REFUND_LINE, SIGNUPS_OPEN, type PlanConfig, type TermMonths } from "../config";
import { formatINR, priceFor } from "../pricing";
import { PriceBlock, TermToggle } from "./Term";

/** Desktop sticky card: price with a term toggle, minimum capital, refund line, the action. */
export function PlanCard({ plan }: { plan: PlanConfig }) {
  const [term, setTerm] = useState<TermMonths>(1);
  const [changed, setChanged] = useState(false);
  return (
    <div className="sx-card">
      <p className="sx-card-h">{plan.name}</p>
      <TermToggle
        term={term}
        label={`${plan.name} billing term`}
        onChange={(t) => {
          setTerm(t);
          setChanged(true);
        }}
      />
      <PriceBlock item={plan} term={term} changed={changed} size="lg" />
      <dl className="sx-card-facts">
        <div>
          <dt>Minimum capital</dt>
          <dd className="sx-n">{formatINR(plan.minCapital)}</dd>
        </div>
      </dl>
      <Link href="#reserve" className="sx-btn sx-btn-block">
        {SIGNUPS_OPEN ? "Reserve this plan" : "Reserve: opening soon"}
      </Link>
      <p className="sx-card-note">{REFUND_LINE}</p>
    </div>
  );
}

/**
 * Phone-only bar fixed to the bottom: monthly price and Reserve. It slides away while the
 * Reserve section or the footer is on screen, so it never covers them. Without JS it simply stays.
 */
export function BottomBar({ plan }: { plan: PlanConfig }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const targets = ["reserve", "sx-footer"].map((id) => document.getElementById(id)).filter((x): x is HTMLElement => !!x);
    if (!targets.length) return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      setHidden(seen.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);
  const p = priceFor(plan, 1);
  return (
    <div ref={ref} className="sx-bar" data-hidden={hidden ? "true" : "false"} aria-hidden={hidden || undefined} inert={hidden || undefined}>
      <p className="sx-bar-price">
        <span className="sx-bar-name">{plan.name}</span>
        <span className="sx-n">
          {formatINR(p.perMonth)} <span className="sx-bar-per">a month</span>
        </span>
      </p>
      <Link href="#reserve" className="sx-btn sx-btn-sm">
        Reserve
      </Link>
    </div>
  );
}
