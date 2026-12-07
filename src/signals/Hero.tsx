import Brokers from "./Brokers";
import Flow from "./Flow";

const LOGOS = ["claude", "chatgpt", "grok", "gemini"];

export function Mark({ className = "sg-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18.36 6.64A9 9 0 1 0 21 12" />
      <line x1="12" y1="12" x2="20" y2="4" />
    </svg>
  );
}

export default function Hero({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <header className="sg-header">
        <a href="/stocky-signals" className="sg-brand">
          <Mark />
          <span>Stocky Signals</span>
        </a>
        <nav className="sg-nav" aria-label="Primary">
          <a href="#plans">Plans</a>
          <a href="#performance">Performance</a>
          <a href="/stocky-signals#pricing">Pricing</a>
        </nav>
        <a href="/stocky-signals#reserve" className="sg-btn sg-header-cta">Reserve your spot</a>
      </header>

      <main>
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
            Get real-time trade calls, risk management, and expert insights.<br />
            All in one place.
          </p>
        </div>

        <Flow />

        <div className="sg-cta-wrap">
          <a href="/stocky-signals#reserve" className="sg-btn sg-cta">Reserve your spot</a>
        </div>

        <Brokers />
        </section>
        {children}
      </main>
    </>
  );
}
