"use client";

import { useEffect, useRef, useState } from "react";
import { BadgePercent, Eye, Hand, ImageIcon, KeyRound, Shield, Timer, TrendingDown, type LucideIcon } from "lucide-react";
import Phone from "./Phone";

// What the service does not do, each true of the page as written. Left four, then right four.
const NOS: { icon: LucideIcon; text: string }[] = [
  { icon: BadgePercent, text: "guaranteed returns" },
  { icon: KeyRound, text: "broker login shared, ever" },
  { icon: TrendingDown, text: "penny stock pumps" },
  { icon: Shield, text: "calls without a stop loss" },
  { icon: ImageIcon, text: "screenshots of someone else's P&L" },
  { icon: Timer, text: "FOMO countdowns" },
  { icon: Hand, text: "trades placed for you" },
  { icon: Eye, text: "hidden track record" },
];

/** Statement cards flanking the shared phone mock. Cards enter once in view; before JS they are simply visible. */
export default function Against() {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"" | "armed" | "in">("");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setState("armed");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setState("in"); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="against" className={`sg-sec sg-ag${state ? ` is-${state}` : ""}`} aria-labelledby="sg-ag-h">
      <h2 id="sg-ag-h" className="sg-h2 sg-ag-h">What won&rsquo;t you find here?</h2>
      <p className="sg-sub sg-ag-sub">The usual tip-group tricks. Every call has an entry, a stop loss and a target, and you place it yourself.</p>
      <div className="sg-ag-stage">
        <ul className="sg-ag-list">
          {NOS.map(({ icon: Icon, text }, i) => (
            <li key={text} className="sg-ag-item" style={{ "--i": i } as React.CSSProperties}>
              <div className="sg-ag-card">
                <span className="sg-ag-ico" aria-hidden="true"><Icon size={18} strokeWidth={1.75} /></span>
                <span className="sg-ag-text"><span className="sg-ag-no">No</span> {text}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="sg-ag-phone"><Phone /></div>
      </div>
    </section>
  );
}
