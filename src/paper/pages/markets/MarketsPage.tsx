import stocky from "@/data/stocky-curve.json";
import pnl from "@/data/stocky-pnl.json";
import { PressShell } from "@/press/components/PressShell";
import { buildGroups } from "@/paper/pages/work/data";
import Curve from "@/paper/pages/track-record/Curve";
import { fmtDay, summarize, type Pt } from "@/paper/pages/track-record/chartMath";
import ToolRows from "@/paper/pages/delta/ToolRows";
import "@/paper/pages/delta/delta.css";
import "@/paper/pages/track-record/track-record.css";
import "./markets.css";

const SH = stocky.headline;
const pts: Pt[] = stocky.series.map((p) => ({ date: p.date, pct: p.pct }));

const asOf = new Date(pnl.asOf).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Fig({ label, value, sub }: { label: string; value: string; sub?: React.ReactNode }) {
  return (
    <div className="tr-fig">
      <dt>{label}</dt>
      <dd className="paper-mono">{value}</dd>
      {sub ? <dd className="tr-fig-sub">{sub}</dd> : null}
    </div>
  );
}

export default function MarketsPage() {
  const tools = buildGroups().flatMap((g) => g.entries).filter((e) => e.tags.includes("Markets"));
  // Stocky's own detail route is this page, so its row goes to the live app instead.
  const rows = tools.map((t) => (t.href === "/markets" ? { ...t, href: "https://stockai-red.vercel.app/", plain: true, external: true } : t));
  return (
    <PressShell bare>
      <main>
        <div className="ph-wrap">
          <header className="dl-head">
            <h1 className="paper-display dl-h1">Trading the Indian markets</h1>
            <p className="dl-lede">
              Stocky traded Indian F&amp;O for a year on real capital, verified. The live Dhan book runs on the <a className="ph-link" href="/track-record">track record</a>. Builds and tools below.
            </p>
          </header>

          <section className="dl-group mk-block" id="stocky" aria-labelledby="mk-stocky">
            <div className="dl-rule" aria-hidden="true" />
            <header className="dl-group-head">
              <h2 id="mk-stocky" className="dl-h2">Stocky AI</h2>
              <p className="dl-sub">Fine-tuned Claude on a Zerodha MCP</p>
            </header>
            <p className="mk-intro">
              Return in percent of {SH.capital}, Zerodha, {fmtDay(stocky.window.start)} to {fmtDay(stocky.window.end)}. Realized P&amp;L, FIFO-matched from the F&amp;O and commodity tradebooks, smoothed over each holding period.
            </p>
            <div className="tr-root tr-quiet">
              <div className="tr-lead tr-lead-quiet">
                <div className="tr-lead-chart">
                  <Curve points={pts} size="quiet" captionId="mk-stocky-cap" label="Stocky, cumulative net return in percent of 15 lakh rupees" />
                  <p id="mk-stocky-cap" className="tr-caption">
                    {summarize("Stocky", pts, "return, net, as a percentage of ₹15L")}
                  </p>
                </div>
                <dl className="tr-figs tr-figs-quiet mk-figs-wrap">
                  <Fig label="Capital to end" value={`${SH.capital} → ${SH.endNet}`} sub={`${SH.roiNetPct} net`} />
                  <Fig label="Gross profit" value={`+${SH.grossProfit}`} />
                  <Fig
                    label="Net profit"
                    value={SH.profit}
                    sub={
                      <a className="ph-link" href={SH.verifiedUrl} target="_blank" rel="noopener noreferrer">
                        net verified on Sensibull
                      </a>
                    }
                  />
                  <Fig label="Win rate" value={SH.winRate} />
                  <Fig label="Sharpe" value={SH.sharpe} />
                </dl>
              </div>
            </div>
            <p className="mk-verified">
              Sensibull verified, updated {asOf}: total return +{pnl.totalReturnPct.toFixed(1)}%, Sharpe {pnl.sharpe.toFixed(2)}, win rate {pnl.winRatePct}%, ₹15L capital, {pnl.tenureMonths} months.{" "}
              <a className="ph-link" href={pnl.verifiedUrl} target="_blank" rel="noopener noreferrer">
                Sensibull verified
              </a>
            </p>
          </section>

          <section className="dl-group" aria-labelledby="mk-builds">
            <div className="dl-rule" aria-hidden="true" />
            <header className="dl-group-head">
              <h2 id="mk-builds" className="dl-h2">Builds</h2>
              <p className="dl-sub">Tools and experiments built around Indian-market trading.</p>
            </header>
            <ToolRows rows={rows} empty="Nothing shipped here yet." />
          </section>
          <div className="mk-end" />
        </div>
      </main>
    </PressShell>
  );
}
