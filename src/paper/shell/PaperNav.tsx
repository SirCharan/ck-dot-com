"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PROOF } from "@/press/lib/proof";

const LINKS = [
  { href: "/work", label: "Work" },
  { href: "/track-record", label: "Track record" },
  { href: "/blog", label: "Writing" },
  { href: "/resume", label: "About" },
];

/** Plain bar with a hairline rule. The mobile menu is a native <details>, so it needs no JS. */
export default function PaperNav({ homeHref = "/" }: { homeHref?: string }) {
  const pathname = usePathname();
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);
  return (
    <header className="ph-nav">
      <nav className="ph-wrap ph-nav-in" aria-label="Main">
        <Link href={homeHref} className="ph-name" aria-current={pathname === "/" ? "page" : undefined}>
          Charandeep Kapoor
        </Link>
        <ul className="ph-nav-links">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="ph-nav-link" aria-current={current(l.href)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <a className="paper-btn paper-btn-quiet ph-nav-call" href={PROOF.socials.topmate} target="_blank" rel="noopener noreferrer">
          Book a call
        </a>
        <details className="ph-menu" key={pathname}>
          <summary className="ph-menu-btn">
            Menu
          </summary>
          <ul className="ph-menu-list">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="ph-menu-link" aria-current={current(l.href)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </nav>
    </header>
  );
}
