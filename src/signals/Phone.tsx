"use client";

import { useEffect, useRef, useState } from "react";
import { BatteryFull, BellRing, SendHorizontal, Signal, Wifi } from "lucide-react";

// Decorative chat mock beside the hero flow. One aria-label carries the conversation; the inner text is hidden from AT.
const LABEL =
  "Example only, not a real trade or a recommendation. Illustration of a chat with the Claude bot on a phone. The bot says new trade and sends a signal: buy NIFTY 26000 CE at 142, stop loss 118, target 190, with a small price chart. Tapping show reason reveals two lines: put writers are holding 25,900, so dips are getting bought, and price just broke this morning's range high on rising volume. You ask how many lots; the bot replies that with ₹1L capital you should take 2 lots and keep the stop loss at 118. You ask to be reminded to exit at day end; the bot confirms a reminder set for 3:15 PM.";

// Price chart: premium 110..200 mapped onto a 240x80 box.
const Y = (p: number) => +(80 - ((p - 110) * 80) / 90).toFixed(1);
const PRICES = [131, 127, 133, 129, 124, 128, 126, 131, 129, 134, 132, 137, 135, 140, 142];
const LINE = PRICES.map((p, i) => `${i ? "L" : "M"} ${i * 12} ${Y(p)}`).join(" ");
const LAST_X = (PRICES.length - 1) * 12;

const ASK_LOTS = "How many lots?";
const ASK_EXIT = "Remind me to exit at day end";

/**
 * The script. Each phase is the chat's state, held for `ms`, then the next one. Messages 0..n-1 are shown;
 * `typing` adds Claude's dots in slot n; `compose` types a line into the input bar before it is sent.
 * Messages: 0 new trade, 1 signal, 2 lots question, 3 lots answer, 4 reminder request, 5 reminder set.
 */
export type Phase = { n: number; ms: number; typing?: boolean; compose?: string; tap?: boolean; open?: boolean; ring?: boolean; out?: boolean };
const SCRIPT: Phase[] = [
  { n: 0, ms: 400 },
  { n: 0, ms: 800, typing: true },
  { n: 1, ms: 1000 },
  { n: 1, ms: 800, typing: true },
  { n: 2, ms: 2200 },
  { n: 2, ms: 500, tap: true },
  { n: 2, ms: 2700, open: true },
  { n: 2, ms: 1100, open: true, compose: ASK_LOTS },
  { n: 3, ms: 500, open: true },
  { n: 3, ms: 900, open: true, typing: true },
  { n: 4, ms: 2100, open: true },
  { n: 4, ms: 1500, open: true, compose: ASK_EXIT },
  { n: 5, ms: 500, open: true },
  { n: 5, ms: 800, open: true, typing: true },
  { n: 6, ms: 3600, open: true, ring: true },
  { n: 6, ms: 500, open: true, out: true },
];
const FINAL = SCRIPT.length - 2; // the full conversation, used for reduced motion and before JS runs

/** `onPhase` hears each phase as it plays, so a section beside the phone can follow the conversation. */
export default function Phone({ onPhase }: { onPhase?: (p: Phase) => void } = {}) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(FINAL);
  const [live, setLive] = useState(false); // false: static final state (no JS yet, or reduced motion)
  const [run, setRun] = useState(false); // in view and tab visible

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLive(true);
    setStep(0);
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

  useEffect(() => {
    if (live) onPhase?.(SCRIPT[step]);
  }, [live, step, onPhase]);

  const p = live ? SCRIPT[step] : { ...SCRIPT[FINAL], ring: false };
  const slots = p.n + (p.typing ? 1 : 0);
  const cls = (base: string, i: number) => `sg-slot-row ${base}${i < p.n ? "" : " is-typing"}`;

  const msgs = [
    <div key={0} className="sg-msg sg-msg-bot sg-newtrade"><span className="sg-newtrade-dot" />New trade</div>,
    <div key={1} className="sg-msg sg-msg-bot sg-signal">
      <div className="sg-sig-top">
        <span className="sg-sig-side">BUY</span>
        <span className="sg-sig-inst">NIFTY 26000 CE</span>
      </div>
      <svg className="sg-chart" viewBox="0 0 240 80">
        <line className="sg-lvl sg-lvl-tp" x1="0" x2="240" y1={Y(190)} y2={Y(190)} />
        <line className="sg-lvl sg-lvl-en" x1="0" x2="240" y1={Y(142)} y2={Y(142)} />
        <line className="sg-lvl sg-lvl-sl" x1="0" x2="240" y1={Y(118)} y2={Y(118)} />
        <path className="sg-price" d={LINE} pathLength={1} />
        <circle className="sg-price-dot" cx={LAST_X} cy={Y(142)} r="3" />
        <text className="sg-lvl-txt sg-lvl-tp-txt" x="238" y={Y(190) - 4}>TP</text>
        <text className="sg-lvl-txt" x="238" y={Y(142) - 4}>Entry</text>
        <text className="sg-lvl-txt sg-lvl-sl-txt" x="238" y={Y(118) + 10}>SL</text>
      </svg>
      <dl className="sg-levels">
        <div><dt>Entry</dt><dd>142</dd></div>
        <div><dt>SL</dt><dd className="sg-sell">118</dd></div>
        <div><dt>TP</dt><dd className="sg-buy">190</dd></div>
      </dl>
      <div className={p.open ? "sg-reason is-open" : "sg-reason"}>
        <div>
          <p className="sg-why">Put writers are holding 25,900, so dips are getting bought.</p>
          <p className="sg-why">Price just broke this morning&apos;s range high on rising volume.</p>
        </div>
      </div>
      <span className={`sg-why-btn${p.tap ? " is-tap" : ""}`}>{p.open ? "Hide reason" : "Show reason"}</span>
    </div>,
    <p key={2} className="sg-msg sg-msg-you">{ASK_LOTS}</p>,
    <p key={3} className="sg-msg sg-msg-bot">Your capital is ₹1L, so take 2 lots. Keep the SL at 118.</p>,
    <p key={4} className="sg-msg sg-msg-you">{ASK_EXIT}</p>,
    <div key={5} className={`sg-msg sg-msg-bot sg-remind${p.ring ? " is-ring" : ""}`}>
      <span className="sg-bell"><BellRing size={14} strokeWidth={2} /></span>
      <span><strong>Reminder set</strong> for 3:15 PM. I&apos;ll ping you to exit.</span>
    </div>,
  ];

  return (
    <figure ref={ref} className={`sg-phone-wrap${live ? " is-live" : ""}`} role="img" aria-label={LABEL} data-step={live ? step : "final"}>
      <div className="sg-phone" aria-hidden="true">
        <div className="sg-screen">
          <div className="sg-status">
            <span>10:14</span>
            <span className="sg-island" />
            <span className="sg-status-ico">
              <Signal size={12} strokeWidth={2} />
              <Wifi size={12} strokeWidth={2} />
              <BatteryFull size={15} strokeWidth={1.75} />
            </span>
          </div>
          <div className={`sg-banner${p.ring ? " is-on" : ""}`}>
            <BellRing size={13} strokeWidth={2} />
            <span><strong>Reminder</strong> · Exit NIFTY 26000 CE, 3:15 PM</span>
          </div>

          <div className="sg-chat-head">
            <span className="sg-avatar"><img src="/images/signals/claude-color.svg" width={18} height={18} alt="" /></span>
            <span className="sg-chat-name">Claude</span>
            <span className="sg-bot-tag">bot</span>
            <span className="sg-ex-tag">Example</span>
          </div>

          <div className={`sg-thread${p.out ? " is-out" : ""}`}>
            {msgs.slice(0, slots).map((m, i) => (
              <div key={i} className={cls(i === 2 || i === 4 ? "sg-row-you" : "sg-row-bot", i)}>
                <div className="sg-slot-in">
                  {i < p.n ? m : <div className="sg-msg sg-msg-bot sg-dots"><i /><i /><i /></div>}
                </div>
              </div>
            ))}
          </div>

          <div className={`sg-compose${p.compose ? " is-typing" : ""}`}>
            <span className="sg-compose-field">
              {p.compose ? <span key={p.compose} className="sg-compose-txt" style={{ "--n": p.compose.length } as React.CSSProperties}>{p.compose}</span> : "Message"}
            </span>
            <span className="sg-send"><SendHorizontal size={14} strokeWidth={2} /></span>
          </div>
        </div>
      </div>
    </figure>
  );
}
