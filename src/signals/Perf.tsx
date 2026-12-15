import Link from "next/link";
import Performance from "@/stocky/components/Performance";
import { inr } from "@/lib/format";
import { signedPct } from "@/paper/pages/track-record/chartMath";
import { buildPerfPlans } from "./perfPlans";
import type { PortfolioNote } from "./myPortfolio";

const signedInr = (n: number) => `${n < 0 ? "−" : "+"}${inr(Math.abs(n))}`;

/** The note under the My portfolio chart: what the curve leaves out and the return with and without it. */
export function MyPortfolioNote({ n }: { n: PortfolioNote }) {
  return (
    <p className="sg-mynote" data-testid="myport-note">
      This is my own account, from {n.since}. {n.count} trades are left out; they came to {signedInr(n.totalGross)} before charges.
      {n.allReturnPct != null && <> With every trade counted the return is {signedPct(n.allReturnPct)}, against {signedPct(n.ruleReturnPct)} here.</>}{" "}
      <Link href="/track-record">See the full record</Link>
    </p>
  );
}

/** The /stocky-signals performance block, reused as is: a compact summary with a link to the full page. The `sx` wrapper is re-themed dark in signals.css. */
export default async function Perf() {
  const { mine, plans } = await buildPerfPlans();
  const perf = plans.map((p) => ({ slug: p.slug, name: p.name, start: p.start, series: p.series, stats: p.stats }));
  const notes = mine && { [mine.plan.slug]: <MyPortfolioNote n={mine.note} /> };
  return (
    <section id="performance" className="sg-sec" aria-labelledby="sx-perf-h">
      <h2 id="sx-perf-h" className="sg-h2">How has each plan done?</h2>
      <div className="sx tr-root sg-perf">
        <Performance plans={perf} captionId="sx-perf-h" notes={notes || undefined} moreHref="/signals/performance?plan=" compact />
      </div>
    </section>
  );
}
