const STEPS = [
  { h: "Pick a tier on the pricing page." },
  { h: "Join it on Topmate." },
  { h: "Get each call in a private Telegram channel." },
  { h: "Place it yourself, with any broker." },
];

/** A call is what I did: instrument, side, price, time. No stop, no target. */
const SIGNAL: [string, string][] = [
  ["Instrument", "NIFTY 26000 CE, 16 Dec expiry"],
  ["Side", "Sell"],
  ["Price", "₹112.40"],
  ["Time", "10:42:18 AM"],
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
            </li>
          ))}
        </ol>
      </div>

      <figure className="sx-tg" aria-labelledby="sx-tg-cap">
        <figcaption id="sx-tg-cap" className="sx-tg-cap">
          <strong>Illustrative example.</strong> Not a real trade or a recommendation.
        </figcaption>
        <div className="sx-tg-chat">
          <p className="sx-tg-day">Today</p>
          <div className="sx-tg-msg">
            <p className="sx-tg-from">Stocky Signals · Option selling</p>
            <p className="sx-tg-title">Entry</p>
            <dl className="sx-tg-fields">
              {SIGNAL.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="sx-tg-note">Exits and hedges come the same way, as their own messages.</p>
            <p className="sx-tg-time sx-n">
              <time>10:42 AM</time>
            </p>
          </div>
        </div>
      </figure>
    </div>
  );
}
