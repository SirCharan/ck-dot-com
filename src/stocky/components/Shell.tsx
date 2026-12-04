import Link from "next/link";
import { LEGAL_PUBLISHED, RA } from "../config";

export const RISK_LINE = "Option selling can lose far more than the premium collected. Signals are general, not personal advice.";

const NAV = [
  { href: "/stocky-signals#plans", label: "Plans" },
  { href: "/stocky-signals#performance", label: "Performance" },
  { href: "/stocky-signals#pricing", label: "Pricing" },
  { href: "/stocky-signals#faq", label: "FAQ" },
];

const LEGAL = [
  { slug: "terms", label: "Terms" },
  { slug: "privacy", label: "Privacy" },
  { slug: "refunds", label: "Refunds" },
  { slug: "risk", label: "Risk disclosure" },
];

export function Wordmark() {
  return (
    <Link href="/stocky-signals" className="sx-word" aria-label="Stocky Signals, home">
      <svg className="sx-word-mark" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <path d="M2 14.5 L7 9.5 L10.5 12.5 L17.5 4.5" />
        <circle cx="17.5" cy="4.5" r="2" />
      </svg>
      <span>
        Stocky <span className="sx-word-2">Signals</span>
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="sx-hdr">
      <div className="sx-wrap sx-hdr-in">
        <Wordmark />
        <nav className="sx-nav" aria-label="Stocky Signals">
          {NAV.map((n) => (
            <Link key={n.label} href={n.href} className="sx-nav-a">
              {n.label}
            </Link>
          ))}
        </nav>
        {RA && (
          <p className="sx-hdr-ra">
            SEBI RA {RA.number}
          </p>
        )}
        <Link href="#reserve" className="sx-btn sx-btn-sm">
          Reserve
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="sx-ftr" id="sx-footer">
      <div className="sx-wrap sx-ftr-in">
        <div className="sx-ftr-main">
          <Wordmark />
          <p className="sx-ftr-risk">{RISK_LINE}</p>
          {RA && (
            <p className="sx-ftr-ra">
              {RA.name}, SEBI Research Analyst, registration {RA.number}, valid till {RA.validTill}.
            </p>
          )}
        </div>
        <ul className="sx-ftr-links">
          <li>
            <Link href="/" className="sx-a">
              by Charandeep Kapoor
            </Link>
          </li>
          <li>
            <Link href="/track-record" className="sx-a">
              My track record
            </Link>
          </li>
          {LEGAL_PUBLISHED &&
            LEGAL.map((l) => (
              <li key={l.slug}>
                <Link href={`/stocky-signals/legal/${l.slug}`} className="sx-a">
                  {l.label}
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </footer>
  );
}
