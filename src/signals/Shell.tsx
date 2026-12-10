import { LEGAL_PUBLISHED, RA } from "@/stocky/config";

export const RISK_LINE = "Option selling can lose far more than the premium collected. Signals are general, not personal advice.";
export const PRICING = "/stocky-signals/pricing";

const NAV = [
  { href: "/stocky-signals#plans", label: "Strategies" },
  { href: PRICING, label: "Pricing" },
  { href: "/stocky-signals#faq", label: "FAQ" },
];

const LEGAL = [
  { slug: "terms", label: "Terms" },
  { slug: "privacy", label: "Privacy" },
  { slug: "refunds", label: "Refunds" },
  { slug: "risk", label: "Risk disclosure" },
];

export function Mark({ className = "sg-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18.36 6.64A9 9 0 1 0 21 12" />
      <line x1="12" y1="12" x2="20" y2="4" />
    </svg>
  );
}

function Brand() {
  return (
    <a href="/stocky-signals" className="sg-brand">
      <Mark />
      <span>Stocky Signals</span>
    </a>
  );
}

/** The registration line. Renders nothing until RA is set. */
export function RaLine({ className }: { className?: string }) {
  if (!RA) return null;
  return (
    <p className={className}>
      {RA.name}, SEBI Research Analyst, registration {RA.number}, valid till {RA.validTill}.
    </p>
  );
}

export function Header() {
  return (
    <header className="sg-header">
      <Brand />
      <nav className="sg-nav" aria-label="Primary">
        {NAV.map((n) => (
          <a key={n.label} href={n.href}>
            {n.label}
          </a>
        ))}
      </nav>
      <a href={PRICING} className="sg-btn sg-header-cta">
        See pricing
      </a>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="sg-ftr" id="sg-footer">
      <div className="sg-ftr-main">
        <Brand />
        <p className="sg-ftr-p">{RISK_LINE}</p>
        <RaLine className="sg-ftr-p" />
      </div>
      <ul className="sg-ftr-links">
        <li>
          <a href="/">by Charandeep Kapoor</a>
        </li>
        <li>
          <a href="/track-record">My track record</a>
        </li>
        <li>
          <a href={PRICING}>Pricing</a>
        </li>
        {LEGAL_PUBLISHED &&
          LEGAL.map((l) => (
            <li key={l.slug}>
              <a href={`/stocky-signals/legal/${l.slug}`}>{l.label}</a>
            </li>
          ))}
      </ul>
    </footer>
  );
}
