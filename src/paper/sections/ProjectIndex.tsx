"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";

export interface IndexRow {
  title: string;
  line: string;
  href: string;
  cover: string;
  alt: string;
  /** Plain anchor instead of next/link (rewritten or external). */
  plain: boolean;
  live?: string;
  /** Quiet status text beside the name, e.g. "deprecated". Real text, read by screen readers. */
  note?: string;
}

const PEEK_W = 352;
const PEEK_H = 235;
// The panel lives in the empty right half of each row, so it never covers the name or the line.
const peekX = (x: number) => Math.min(Math.max(x + 36, window.innerWidth * 0.56), window.innerWidth - PEEK_W - 72);

export default function ProjectIndex({ rows }: { rows: IndexRow[] }) {
  const [active, setActive] = useState<number | null>(null);
  const peekRef = useRef<HTMLDivElement>(null);
  const move = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null);
  const fine = useRef(false);

  useEffect(() => {
    fine.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const el = peekRef.current;
    if (!el || !fine.current) return;
    gsap.set(el, { x: -PEEK_W, y: 0 });
    move.current = {
      x: gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" }),
    };
    return () => {
      move.current = null;
    };
  }, []);

  const follow = (x: number, y: number) => {
    const m = move.current;
    if (!m) return;
    m.x(peekX(x));
    m.y(Math.min(Math.max(y - PEEK_H / 2, 72), window.innerHeight - PEEK_H - 16));
  };

  return (
    <>
      <ul
        className="ph-rows"
        onPointerMove={(e) => fine.current && follow(e.clientX, e.clientY)}
        onPointerLeave={() => setActive(null)}
      >
        {rows.map((r, i) => {
          const Tag = r.plain ? "a" : Link;
          const external = r.href.startsWith("http");
          return (
            <li key={r.title} className="ph-row-li">
              <Tag
                href={r.href}
                className="ph-row"
                data-cursor="Open"
                data-active={active === i ? "1" : undefined}
                onPointerEnter={(e: React.PointerEvent) => {
                  if (!fine.current) return;
                  // First entry snaps the panel next to the pointer instead of flying in.
                  if (active === null && peekRef.current) {
                    gsap.set(peekRef.current, {
                      x: peekX(e.clientX),
                      y: Math.max(e.clientY - PEEK_H / 2, 72),
                    });
                  }
                  setActive(i);
                }}
                onFocus={(e: React.FocusEvent<HTMLElement>) => {
                  if (!fine.current) return;
                  const b = e.currentTarget.getBoundingClientRect();
                  follow(0, b.top + b.height / 2);
                  setActive(i);
                }}
                onBlur={() => setActive(null)}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="ph-row-name">
                  {r.title}
                  {r.note ? <span className="ph-row-note">{r.note}</span> : null}
                </span>
                <span className="ph-row-desc">
                  <span>{r.line}</span>
                  {r.live ? <span className="ph-row-live paper-mono">{r.live}</span> : null}
                </span>
                <ArrowUpRight className="ph-row-arrow" size={28} strokeWidth={1.5} aria-hidden />
                <span className="ph-row-media">
                  <Image src={r.cover} alt={r.alt} fill sizes="(min-width: 640px) 22rem, 60vw" />
                </span>
              </Tag>
            </li>
          );
        })}
      </ul>

      <div ref={peekRef} className="ph-peek" data-on={active !== null ? "1" : "0"} aria-hidden="true">
        {rows.map((r, i) => (
          <div key={r.title} className="ph-peek-img" data-on={active === i ? "1" : "0"}>
            <Image src={r.cover} alt="" fill sizes="352px" />
          </div>
        ))}
      </div>
    </>
  );
}
