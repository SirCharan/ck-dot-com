"use client";

import { useEffect, useRef } from "react";
import { Menu as MenuIcon, X } from "lucide-react";

/** Phone-only header menu: the same three links as the desktop nav, behind one button. Closes on a link, outside tap or Escape. */
export default function Menu({ links }: { links: { href: string; label: string; current?: boolean }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const d = ref.current!;
    const out = (e: Event) => { if (d.open && !d.contains(e.target as Node)) d.open = false; };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && d.open) { d.open = false; d.querySelector("summary")?.focus(); } };
    document.addEventListener("click", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", out); document.removeEventListener("keydown", esc); };
  }, []);

  return (
    <details ref={ref} className="sg-menu">
      <summary className="sg-menu-btn" aria-label="Menu">
        <MenuIcon className="sg-menu-open" size={20} strokeWidth={1.75} aria-hidden="true" />
        <X className="sg-menu-close" size={20} strokeWidth={1.75} aria-hidden="true" />
      </summary>
      <nav className="sg-menu-pop" aria-label="Menu">
        {links.map((l) => (
          <a key={l.href} href={l.href} aria-current={l.current ? "page" : undefined} onClick={() => { ref.current!.open = false; }}>
            {l.label}
          </a>
        ))}
      </nav>
    </details>
  );
}
