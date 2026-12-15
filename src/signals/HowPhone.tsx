"use client";

import { useEffect, useRef, useState } from "react";
import { BatteryFull, Check, CreditCard, Landmark, Megaphone, Signal, Wifi } from "lucide-react";
import { TIERS, formatPrice, offer } from "./pricing";

// "How does it work?" phone: the four moments of the real flow, one scene per step. Decorative; the aria-label carries it.
const PLAN = "Option selling";
const short = (name: string) => name.replace(/^Nifty o/, "O");
const ROWS = TIERS.map((t) => ({ name: short(t.name), price: formatPrice(offer(t).now) }));
const PICK = ROWS.find((r) => r.name === PLAN)!;

const SIGNAL = { kind: "Entry", inst: "NIFTY 15 Dec 26000 CE", side: "Sell", price: "45.69", time: "14 Dec 2026, 13:31 IST" };

const LABEL =
  `Example only, not a real trade or a recommendation. Four moments on a phone. One: a Topmate checkout where the ${PLAN} plan is picked at ${PICK.price} a month and paid by UPI or card. ` +
  `Two: Telegram is linked and you join Stocky Signals, ${PLAN}. ` +
  `Three: Stocky Bot posts a message in the channel: ${SIGNAL.kind}, ${SIGNAL.inst}, ${SIGNAL.side} at ${SIGNAL.price}, ${SIGNAL.time}. Shared for information. Trade at your own risk. ` +
  `Four: you fill the same order in your own broker's app and place it.`;

/** One beat of the loop: which scene (= step) and how far into it, held for `ms`. */
type Beat = { scene: 0 | 1 | 2 | 3; sub: number; ms: number };
const SCRIPT: Beat[] = [
  { scene: 0, sub: 0, ms: 900 },
  { scene: 0, sub: 1, ms: 1100 },
  { scene: 0, sub: 2, ms: 500 },
  { scene: 0, sub: 3, ms: 1300 },
  { scene: 1, sub: 0, ms: 1000 },
  { scene: 1, sub: 1, ms: 500 },
  { scene: 1, sub: 2, ms: 2200 },
  { scene: 2, sub: 0, ms: 500 },
  { scene: 2, sub: 1, ms: 3600 },
  { scene: 3, sub: 0, ms: 700 },
  { scene: 3, sub: 1, ms: 700 },
  { scene: 3, sub: 2, ms: 800 },
  { scene: 3, sub: 3, ms: 700 },
  { scene: 3, sub: 4, ms: 500 },
  { scene: 3, sub: 5, ms: 2400 },
];
const STILL: Beat = { scene: 2, sub: 1, ms: 0 }; // reduced motion and before JS: the signal message

const HEADS = [
  { icon: CreditCard, name: "Topmate", tag: "checkout" },
  { icon: CreditCard, name: "Topmate", tag: "membership" },
  { icon: Megaphone, name: "Stocky Signals", tag: "" },
  { icon: Landmark, name: "Your broker", tag: "order" },
] as const;

function Joined() {
  return <p className="sg-hp-pill">You joined Stocky Signals · {PLAN}</p>;
}

function Scene({ b }: { b: Beat }) {
  const { scene, sub } = b;
  if (scene === 0)
    return (
      <div className="sg-hp-sheet">
        <p className="sg-hp-title">Stocky Signals</p>
        <p className="sg-hp-label">Pick a plan · monthly</p>
        <ul className="sg-hp-plans">
          {ROWS.map((r) => (
            <li key={r.name} className="sg-hp-plan" data-on={(sub >= 1 && r === PICK) || undefined}>
              <span className="sg-hp-radio" />
              <span className="sg-hp-plan-name">{r.name}</span>
              <span className="sg-hp-plan-price">{r.price}/mo</span>
            </li>
          ))}
        </ul>
        {sub >= 3 ? (
          <p className="sg-hp-done"><Check size={14} strokeWidth={2.5} /> Paid {PICK.price} · renews monthly</p>
        ) : (
          <span className={`sg-hp-btn${sub === 2 ? " is-tap" : ""}`} data-off={sub < 1 || undefined}>Pay {PICK.price} · UPI or card</span>
        )}
      </div>
    );
  if (scene === 1)
    return sub < 2 ? (
      <div className="sg-hp-sheet">
        <p className="sg-hp-title">{PLAN}</p>
        <p className="sg-hp-label">Membership active</p>
        <p className="sg-hp-text">Link your Telegram once to get the private channel.</p>
        <span className={`sg-hp-btn${sub === 1 ? " is-tap" : ""}`}>Link Telegram</span>
      </div>
    ) : (
      <div className="sg-hp-sheet sg-hp-joined">
        <span className="sg-hp-tick"><Check size={18} strokeWidth={2.5} /></span>
        <p className="sg-hp-title">You joined Stocky Signals · {PLAN}</p>
        <p className="sg-hp-text">Private Telegram channel, open while your membership runs.</p>
      </div>
    );
  if (scene === 2)
    return (
      <div className="sg-hp-feed">
        <Joined />
        {sub >= 1 && (
          <div className="sg-msg sg-msg-bot sg-hp-sig">
            <p className="sg-hp-from">Stocky Bot</p>
            <p className="sg-hp-kind">{SIGNAL.kind}</p>
            <p className="sg-hp-inst">{SIGNAL.inst}</p>
            <p>{SIGNAL.side} at <span className="sg-hp-mono">{SIGNAL.price}</span></p>
            <p className="sg-hp-time">{SIGNAL.time}</p>
            <p className="sg-hp-fine">Shared for information. Trade at your own risk.</p>
          </div>
        )}
      </div>
    );
  const field = (label: string, value: string, at: number) => (
    <div className="sg-hp-field" data-on={sub >= at || undefined}>
      <span>{label}</span>
      <span className="sg-hp-mono">{sub >= at ? value : ""}</span>
    </div>
  );
  return (
    <div className="sg-hp-sheet">
      <p className="sg-hp-label">New order</p>
      {field("Symbol", SIGNAL.inst, 1)}
      <div className="sg-hp-sides">
        <span>Buy</span>
        <span data-on={sub >= 2 || undefined}>Sell</span>
      </div>
      {field("Price", SIGNAL.price, 2)}
      {field("Quantity", "1 lot", 3)}
      {sub >= 5 ? (
        <p className="sg-hp-done"><Check size={14} strokeWidth={2.5} /> Order placed</p>
      ) : (
        <span className={`sg-hp-btn${sub === 4 ? " is-tap" : ""}`} data-off={sub < 3 || undefined}>Place order</span>
      )}
    </div>
  );
}

/** `onScene` hears the scene (0..3) as it plays, so the steps beside the phone can follow it. */
export default function HowPhone({ onScene }: { onScene?: (scene: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [live, setLive] = useState(false); // false: the still frame (no JS yet, or reduced motion)
  const [run, setRun] = useState(false); // in view and tab visible

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLive(true);
    let seen = false;
    const sync = () => setRun(seen && !document.hidden);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: 0.35 });
    io.observe(ref.current!);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  useEffect(() => {
    if (!live || !run) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % SCRIPT.length), SCRIPT[step].ms);
    return () => clearTimeout(t);
  }, [live, run, step]);

  const b = live ? SCRIPT[step] : STILL;
  useEffect(() => {
    if (live) onScene?.(b.scene);
  }, [live, b.scene, onScene]);

  const head = HEADS[b.scene === 1 && b.sub >= 2 ? 2 : b.scene];
  const Icon = head.icon;

  return (
    <figure ref={ref} className={`sg-phone-wrap sg-hp${live ? " is-live" : ""}`} role="img" aria-label={LABEL} data-step={live ? step : "final"} data-scene={b.scene}>
      <div className="sg-phone" aria-hidden="true">
        <div className="sg-screen">
          <div className="sg-status">
            <span>13:31</span>
            <span className="sg-island" />
            <span className="sg-status-ico">
              <Signal size={12} strokeWidth={2} />
              <Wifi size={12} strokeWidth={2} />
              <BatteryFull size={15} strokeWidth={1.75} />
            </span>
          </div>
          <div className="sg-chat-head">
            <span className="sg-avatar sg-hp-avatar"><Icon size={15} strokeWidth={2} /></span>
            <span className="sg-chat-name sg-hp-name">{head.name}</span>
            {head.tag && <span className="sg-bot-tag">{head.tag}</span>}
            <span className="sg-ex-tag">Example</span>
          </div>
          <div className="sg-hp-body" key={head.name + b.scene}>
            <Scene b={b} />
          </div>
        </div>
      </div>
    </figure>
  );
}
