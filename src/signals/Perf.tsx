import Link from "next/link";
import { PLANS, type PlanSlug } from "@/stocky/config";
import { getCurve, thin } from "@/stocky/curves";
import Performance from "@/stocky/components/Performance";
import crypto from "@/data/drishti-curve.json";
import { getTrackRecord } from "@/lib/trackRecord";
import { inr } from "@/lib/format";
import { signedPct } from "@/paper/pages/track-record/chartMath";
import { buildMyPortfolio } from "./myPortfolio";

// /signals shows the two NIFTY option plans; stocks and swing stay on /stocky-signals only.
const SHOWN: PlanSlug[] = ["option-buying", "option-selling"];
const signedInr = (n: number) => `${n < 0 ? "−" : "+"}${inr(Math.abs(n))}`;

/** The /stocky-signals performance block, reused as is. The `sx` wrapper is re-themed dark in signals.css. */
export default async function Perf() {
  const mine = buildMyPortfolio(await getTrackRecord());
  const perf = [
    ...(mine ? [mine.plan] : []),
    ...PLANS.filter((p) => SHOWN.includes(p.slug)).map((p) => {
      const c = getCurve(p.slug);
      return { slug: p.slug, name: p.name, start: c.window.start, series: thin(c.series), stats: c.stats };
    }),
    { slug: "crypto", name: "Crypto", start: crypto.window.start, series: thin(crypto.series), stats: crypto.stats },
  ];
  const n = mine?.note;
  const notes = n && {
    [mine.plan.slug]: (
      <p className="sg-mynote" data-testid="myport-note">
        This is my own account, from {n.since}. {n.count} trades are left out; they came to {signedInr(n.totalGross)} before charges.
        {n.allReturnPct != null && <> With every trade counted the return is {signedPct(n.allReturnPct)}, against {signedPct(n.ruleReturnPct)} here.</>}{" "}
        <Link href="/track-record">See the full record</Link>
      </p>
    ),
  };
  return (
    <section id="performance" className="sg-sec" aria-labelledby="sx-perf-h">
      <h2 id="sx-perf-h" className="sg-h2">How has each plan done?</h2>
      <div className="sx tr-root sg-perf">
        <Performance plans={perf} captionId="sx-perf-h" notes={notes || undefined} />
      </div>
    </section>
  );
}
