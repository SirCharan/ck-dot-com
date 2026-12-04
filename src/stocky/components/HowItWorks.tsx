import { EXECUTION_LINE } from "../config";

const STEPS = [
  { h: "Pick a plan", p: "One plan, or all four. Each has its own minimum capital." },
  { h: "Join its Telegram channel", p: "Once you subscribe, you get the private channel for your plan." },
  { h: "Get each trade as one message", p: "Instrument, buy or sell, entry, stop, target and quantity, sent when the plan takes the trade." },
  { h: "Place it yourself", p: "You decide, and you place the order with your own broker." },
];

const SIGNAL: [string, string][] = [
  ["Instrument", "NIFTY 26000 CE, 8 Dec expiry"],
  ["Direction", "Buy"],
  ["Entry", "₹112 to ₹115"],
  ["Stop loss", "₹92"],
  ["Target", "₹150"],
  ["Quantity", "1 lot"],
];

export default function HowItWorks() {
  return (
    <div className="sx-how">
      <div className="sx-how-steps">
        <ol className="sx-steps">
          {STEPS.map((s, i) => (
            <li key={s.h}>
              <span className="sx-step-n sx-n" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.h}</h3>
              <p>{s.p}</p>
            </li>
          ))}
        </ol>
        <p className="sx-how-exec">{EXECUTION_LINE}</p>
      </div>

      <figure className="sx-tg" aria-labelledby="sx-tg-cap">
        <figcaption id="sx-tg-cap" className="sx-tg-cap">
          <strong>Illustrative example.</strong> Not a real trade or a recommendation.
        </figcaption>
        <div className="sx-tg-chat">
          <p className="sx-tg-day">Today</p>
          <div className="sx-tg-msg">
            <p className="sx-tg-from">Stocky Signals · Option buying</p>
            <p className="sx-tg-title">New trade</p>
            <dl className="sx-tg-fields">
              {SIGNAL.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="sx-tg-note">Exit at the stop or the target, or at 3:15 PM if neither is hit.</p>
            <p className="sx-tg-time sx-n">
              <time>10:42 AM</time>
            </p>
          </div>
        </div>
      </figure>
    </div>
  );
}
