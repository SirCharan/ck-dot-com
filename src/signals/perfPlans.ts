import { PLANS, type PlanSlug } from "@/stocky/config";
import { getCurve, thin } from "@/stocky/curves";
import crypto from "@/data/drishti-curve.json";
import { getTrackRecord } from "@/lib/trackRecord";
import type { PerfPlan } from "@/stocky/components/Performance";
import type { Pt } from "@/paper/pages/track-record/chartMath";
import { buildMyPortfolio } from "./myPortfolio";

// /signals shows the two NIFTY option plans; stocks and swing stay on /stocky-signals only.
const SHOWN: PlanSlug[] = ["option-buying", "option-selling"];

export type SignalsPlan = PerfPlan & { full: Pt[] };

/** The four tabs, in order: My portfolio (only when the feed carries it), the two option plans, Crypto. `series` is thinned for the chart, `full` is not. */
export async function buildPerfPlans() {
  const data = await getTrackRecord();
  const mine = buildMyPortfolio(data);
  const plans: SignalsPlan[] = [
    ...(mine ? [{ ...mine.plan, full: mine.plan.series }] : []),
    ...PLANS.filter((p) => SHOWN.includes(p.slug)).map((p) => {
      const c = getCurve(p.slug);
      return { slug: p.slug, name: p.name, start: c.window.start, series: thin(c.series), full: c.series, stats: c.stats };
    }),
    { slug: "crypto", name: "Crypto", start: crypto.window.start, series: thin(crypto.series), full: crypto.series, stats: crypto.stats },
  ];
  return { data, mine, plans };
}
