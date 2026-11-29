import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { WorkEntry } from "@/paper/pages/work/data";
import "@/paper/pages/work/work.css";

/** The /work row family (serif title, one plain line, mono year, arrow) for the tool lists on /delta and /markets. */
export default function ToolRows({ rows, empty }: { rows: WorkEntry[]; empty: string }) {
  if (rows.length === 0) return <p className="dl-empty">{empty}</p>;
  return (
    <ul className="wk-rows">
      {rows.map((r) => {
        const inner = (
          <>
            <span className="wk-name">{r.title}</span>
            <span className="wk-desc">
              {r.line}
              {r.note ? <span className="wk-note paper-mono">{r.note}</span> : null}
            </span>
            <span className="wk-year paper-mono">{r.year ?? ""}</span>
            {r.href !== "#" ? <ArrowUpRight className="wk-arrow" size={22} strokeWidth={1.5} aria-hidden /> : null}
          </>
        );
        if (r.href === "#") {
          return (
            <li key={r.id} className="wk-li">
              <div className="wk-row dl-static">{inner}</div>
            </li>
          );
        }
        const external = r.href.startsWith("http");
        return (
          <li key={r.id} className="wk-li">
            {r.plain ? (
              <a href={r.href} className="wk-row" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {inner}
              </a>
            ) : (
              <Link href={r.href} className="wk-row">
                {inner}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
