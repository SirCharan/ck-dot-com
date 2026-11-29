"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { FILTERS, type WorkEntry, type WorkGroup } from "./data";

const PEEK_W = 352;
const PEEK_H = 235;
// Same placement as the home page: the panel sits in the empty right half of the row.
const peekX = (x: number) => Math.min(Math.max(x + 36, window.innerWidth * 0.56), window.innerWidth - PEEK_W - 72);

export default function WorkIndex({ groups }: { groups: WorkGroup[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const peekRef = useRef<HTMLDivElement>(null);
  const move = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null);
  const fine = useRef(false);

  useEffect(() => {
    setReady(true);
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

  const show = (e: WorkEntry) => filter === "All" || e.tags.includes(filter);
  const total = groups.reduce((n, g) => n + g.entries.length, 0);
  const shown = groups.reduce((n, g) => n + g.entries.filter(show).length, 0);
  const covers = groups.flatMap((g) => g.entries.filter((e) => e.cover));

  return (
    <div onPointerMove={(e) => fine.current && follow(e.clientX, e.clientY)} onPointerLeave={() => setActive(null)}>
      {/* Plain text filters. Hidden until hydrated, so with JavaScript off the page is the full list. */}
      <div className="wk-filter" hidden={!ready}>
        <div role="group" aria-label="Filter by kind" className="wk-filter-set">
          {FILTERS.map((f) => (
            <button key={f} type="button" className="wk-filter-btn" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <p className="wk-count paper-mono" role="status">
          {filter === "All" ? `${total} projects` : `${shown} of ${total} projects`}
        </p>
      </div>

      {groups.map((g) => {
        const rows = g.entries.filter(show);
        if (rows.length === 0) return null;
        const big = g.id === "main";
        return (
          <section key={g.id} className="wk-group" aria-labelledby={`wk-${g.id}`}>
            <div className="wk-rule" aria-hidden="true" />
            <header className="wk-group-head">
              <h2 id={`wk-${g.id}`} className="wk-group-h">
                {g.title}
              </h2>
              {g.sub ? <p className="wk-group-sub">{g.sub}</p> : null}
            </header>
            <ul className="wk-rows">
              {rows.map((r, ri) => {
                const Tag = r.plain ? "a" : Link;
                return (
                  <li key={r.id} className="wk-li">
                    <Tag
                      href={r.href}
                      className={big ? "wk-row wk-row-big" : "wk-row"}
                      data-cursor="Open"
                      data-active={active === r.id ? "1" : undefined}
                      onPointerEnter={(e: React.PointerEvent) => {
                        if (!fine.current || !r.cover) return;
                        if (active === null && peekRef.current) {
                          gsap.set(peekRef.current, { x: peekX(e.clientX), y: Math.max(e.clientY - PEEK_H / 2, 72) });
                        }
                        setActive(r.id);
                      }}
                      onPointerLeave={() => setActive((a) => (a === r.id ? null : a))}
                      onFocus={(e: React.FocusEvent<HTMLElement>) => {
                        if (!fine.current || !r.cover) return;
                        const b = e.currentTarget.getBoundingClientRect();
                        follow(0, b.top + b.height / 2);
                        setActive(r.id);
                      }}
                      onBlur={() => setActive(null)}
                      {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      <span className="wk-name">{r.title}</span>
                      <span className="wk-desc">
                        {r.line}
                        {r.note ? <span className="wk-note paper-mono">{r.note}</span> : null}
                      </span>
                      <span className="wk-year paper-mono">{r.year ?? ""}</span>
                      <ArrowUpRight className="wk-arrow" size={big ? 28 : 22} strokeWidth={1.5} aria-hidden />
                      {big && r.cover ? (
                        <span className="wk-media">
                          <Image src={r.cover} alt={r.alt ?? ""} fill sizes="(min-width: 640px) 14rem, 60vw" priority={g.id === "main" && ri === 0} />
                        </span>
                      ) : null}
                    </Tag>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <div ref={peekRef} className="wk-peek" data-on={active !== null ? "1" : "0"} aria-hidden="true">
        {covers.map((r) => (
          <div key={r.id} className="wk-peek-img" data-on={active === r.id ? "1" : "0"}>
            <Image src={r.cover!} alt="" fill sizes="352px" />
          </div>
        ))}
      </div>
    </div>
  );
}
