import Flow from "./Flow";
import { PRICING } from "./Shell";

const LOGOS = ["claude", "chatgpt", "grok", "gemini"];

export default function Hero() {
  return (
    <section className="sg-hero" aria-label="Stocky Signals">
      <div className="sg-top">
        <h1 className="sg-h1">
          <span className="sg-line"><span className="sg-line-in">Trade smarter.</span></span>
          <span className="sg-line">
            <span className="sg-line-in">
              With signals from the best{" "}
              <span className="sg-slot" aria-hidden="true">
                {LOGOS.map((n) => (
                  <span key={n} className={`sg-logo sg-logo-${n}`} />
                ))}
              </span>
              <span className="sg-vh">Claude, ChatGPT, Grok, Gemini</span>{" "}
              AI Agents.
            </span>
          </span>
        </h1>
        <p className="sg-lead">
          Every entry, exit and hedge I place on my own account,<br />
          sent to a private Telegram channel once it fills.
        </p>
      </div>

      <Flow />

      <div className="sg-cta-wrap">
        <a href={PRICING} className="sg-btn sg-cta">See pricing</a>
      </div>
    </section>
  );
}
