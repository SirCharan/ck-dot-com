import { Mark } from "./Mark";
import Menu from "./Menu";
import { PICK_PLAN } from "./pricing";

/** Site header for /signals and /signals/pricing. Off the home page, the section links point back to /signals. */
export default function Header({ page = "home" }: { page?: "home" | "pricing" | "performance" }) {
  const base = page === "home" ? "" : "/signals";
  const links = [
    { href: `${base}#plans`, label: "Plans" },
    { href: "/signals/performance", label: "Performance", current: page === "performance" },
    { href: "/signals/pricing", label: "Pricing", current: page === "pricing" },
  ];
  return (
    <header className="sg-header">
      <a href="/stocky-signals" className="sg-brand">
        <Mark />
        <span>Stocky Signals</span>
      </a>
      <nav className="sg-nav" aria-label="Primary">
        {links.map((l) => (
          <a key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>{l.label}</a>
        ))}
      </nav>
      <a href={PICK_PLAN.href} className="sg-btn sg-header-cta">{PICK_PLAN.label}</a>
      <Menu links={links} />
    </header>
  );
}
