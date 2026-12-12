import { PLANS, type PlanSlug } from "@/stocky/config";
import { getCurve, thin } from "@/stocky/curves";
import Performance from "@/stocky/components/Performance";
import crypto from "@/data/drishti-curve.json";

// /signals shows the two NIFTY option plans; stocks and swing stay on /stocky-signals only.
const SHOWN: PlanSlug[] = ["option-buying", "option-selling"];

/** The /stocky-signals performance block, reused as is. The `sx` wrapper is re-themed dark in signals.css. */
export default function Perf() {
  const perf = [
    ...PLANS.filter((p) => SHOWN.includes(p.slug)).map((p) => {
      const c = getCurve(p.slug);
      return { slug: p.slug, name: p.name, start: c.window.start, series: thin(c.series), stats: c.stats };
    }),
    { slug: "crypto", name: "Crypto", start: crypto.window.start, series: thin(crypto.series), stats: crypto.stats },
  ];
  return (
    <section id="performance" className="sg-sec" aria-labelledby="sx-perf-h">
      <h2 id="sx-perf-h" className="sg-h2">How has each plan done?</h2>
      <div className="sx tr-root sg-perf">
        <Performance plans={perf} captionId="sx-perf-h" />
      </div>
    </section>
  );
}
