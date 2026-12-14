import { Mark } from "./Mark";
import { PICK_PLAN } from "./pricing";

/** Site header for /signals and /signals/pricing. Off the home page, the section links point back to /signals. */
export default function Header({ page = "home" }: { page?: "home" | "pricing" | "performance" }) {
  const base = page === "home" ? "" : "/signals";
  return (
    <header className="sg-header">
      <a href="/stocky-signals" className="sg-brand">
        <Mark />
        <span>Stocky Signals</span>
      </a>
      <nav className="sg-nav" aria-label="Primary">
        <a href={`${base}#plans`}>Plans</a>
        <a href="/signals/performance" aria-current={page === "performance" ? "page" : undefined}>Performance</a>
        <a href="/signals/pricing" aria-current={page === "pricing" ? "page" : undefined}>Pricing</a>
      </nav>
      <a href={PICK_PLAN.href} className="sg-btn sg-header-cta">{PICK_PLAN.label}</a>
    </header>
  );
}
