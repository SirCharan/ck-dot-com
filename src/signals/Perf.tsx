import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { inr } from "@/lib/format";
import { fmtMonth, signedPct } from "@/paper/pages/track-record/chartMath";
import Spark from "@/stocky/components/Spark";
import { sample } from "@/stocky/curves";
import { ATTRIBUTION } from "@/stocky/config";
import { buildPerfPlans } from "./perfPlans";
import type { PortfolioNote } from "./myPortfolio";

const signedInr = (n: number) => `${n < 0 ? "−" : "+"}${inr(Math.abs(n))}`;
// Below 0.05 the figure rounds to 0.0%: shown flat, without a sign or a P&L colour.
const flat = (n: number) => Math.abs(n) < 0.05;
const tone = (n: number) => (flat(n) ? "sg-flat" : n > 0 ? "sg-up" : "sg-down");
const ret = (n: number) => (flat(n) ? "0.0%" : signedPct(n));

/** The note under the My portfolio chart on /signals/performance: what the curve leaves out and the return with and without it. */
export function MyPortfolioNote({ n }: { n: PortfolioNote }) {
  return (
    <p className="sg-mynote" data-testid="myport-note">
      This is my own account, from {n.since}. {n.count} trades are left out; they came to {signedInr(n.totalGross)} before charges.
      {n.allReturnPct != null && <> With every trade counted the return is {signedPct(n.allReturnPct)}, against {signedPct(n.ruleReturnPct)} here.</>}{" "}
      <Link href="/track-record">See the full record</Link>
    </p>
  );
}

/** /signals "How has each plan done?": one calm card per plan, each a link to that plan on /signals/performance. */
export default async function Perf() {
  const { mine, plans } = await buildPerfPlans();
  return (
    <section id="performance" className="sg-sec" aria-labelledby="sx-perf-h">
      <h2 id="sx-perf-h" className="sg-h2">How has each plan done?</h2>
      <ul className="sg-pcards">
        {plans.map((p) => {
          const r = p.stats.totalReturn;
          const note = p.slug === "my-portfolio" && mine ? mine.note : null;
          return (
            <li key={p.slug}>
              <Link href={`/signals/performance?plan=${p.slug}`} className="sg-pcard" data-plan={p.slug}>
                <span className="sg-pcard-top">
                  <span className="sg-pcard-name">{p.name}</span>
                  <ChevronRight className="sg-pcard-go" size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="sg-pcard-ret">
                  <span className={`sg-pcard-num ${tone(r)}`}>{ret(r)}</span>
                  <span className="sg-pcard-since">since {fmtMonth(p.start)}</span>
                </span>
                {note && (
                  <span className="sg-pcard-note" data-testid="myport-cardnote">
                    {note.count} trades left out{note.allReturnPct != null && <> · <span className="sg-nowrap">{signedPct(note.allReturnPct)} with all</span></>}
                  </span>
                )}
                <span className={`sg-spark ${tone(r)}`}>
                  <Spark points={sample(p.full, 64)} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="sg-pcards-basis">Option buying and Option selling: {ATTRIBUTION}</p>
    </section>
  );
}
