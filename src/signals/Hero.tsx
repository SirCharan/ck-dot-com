import Flow from "./Flow";
import Header from "./Header";
import { LaunchBanner } from "./Offer";
import { PICK_PLAN } from "./pricing";

export { Mark } from "./Mark";

const LOGOS = ["claude", "chatgpt", "grok", "gemini"];

export default function Hero({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <Header />

      <main>
        <LaunchBanner seePricing />
        <section className="sg-hero" aria-label="Stocky Signals">
        <div className="sg-top">
          <h1 className="sg-h1">
            <span className="sg-line"><span className="sg-line-in">Trade smarter.</span></span>
            <span className="sg-line">
              <span className="sg-line-in">
                With signals from the best{" "}
                {/* kept together, so a narrow screen breaks before the logo and never leaves "Agents." alone */}
                <span className="sg-nb">
                  <span className="sg-slot" aria-hidden="true">
                    {LOGOS.map((n) => (
                      <span key={n} className={`sg-logo sg-logo-${n}`} />
                    ))}
                  </span>
                  <span className="sg-vh">Claude, ChatGPT, Grok, Gemini</span>{" "}
                  AI Agents.
                </span>
              </span>
            </span>
          </h1>
          <p className="sg-lead">
            Get real-time trade calls, risk management, and expert insights.<br />
            All in one place.
          </p>
        </div>

        <Flow />

        <div className="sg-cta-wrap">
          <a href={PICK_PLAN.href} className="sg-btn sg-cta">{PICK_PLAN.label}</a>
        </div>
        </section>
        {children}
      </main>
    </>
  );
}
