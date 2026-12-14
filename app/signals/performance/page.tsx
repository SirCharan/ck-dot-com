import type { Metadata } from "next";
import Link from "next/link";
import { sxMono, sxSans } from "@/stocky/fonts";
import Header from "@/signals/Header";
import PerfDetail from "@/signals/PerfDetail";
import { buildPerfPlans } from "@/signals/perfPlans";
import "@/paper/pages/track-record/track-record.css";
import "@/stocky/tokens.css";
import "@/stocky/sx.css";
import "@/signals/signals.css";

const title = "Performance · Stocky Signals";
const description = "Full stats and every past trade for each plan: My portfolio, Nifty option buying, Nifty option selling and Crypto. Past results do not predict future results.";

export const metadata: Metadata = {
  alternates: { canonical: "/signals/performance" },
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
};

export default async function SignalsPerformancePage({ searchParams }: { searchParams: Promise<{ plan?: string | string[] }> }) {
  const { plan: raw } = await searchParams;
  const want = Array.isArray(raw) ? raw[0] : raw;
  const { data, mine, plans } = await buildPerfPlans();
  const plan = plans.find((p) => p.slug === want) ?? plans[0];

  return (
    <div className={`sg ${sxSans.variable} ${sxMono.variable}`}>
      <Header page="performance" />
      <main>
        <section id="performance" className="sg-sec sg-pricing sg-perfsec" aria-labelledby="perf-h">
          <h1 id="perf-h" className="sg-pricing-h">How has each plan done?</h1>
          <nav className="sg-ptabs" aria-label="Plan">
            {plans.map((p) => (
              <Link
                key={p.slug}
                id={`perf-tab-${p.slug}`}
                href={`/signals/performance?plan=${p.slug}`}
                className="sg-ptab"
                aria-current={p.slug === plan.slug ? "page" : undefined}
                scroll={false}
              >
                {p.name}
              </Link>
            ))}
          </nav>
          <PerfDetail plan={plan} note={plan.slug === "my-portfolio" ? (mine?.note ?? null) : null} data={data} />
          <p className="sg-risk">Past results do not predict future results. Options can lose the full premium.</p>
        </section>
      </main>
    </div>
  );
}
