import { formatINR } from "@/stocky/pricing";
import { TIERS, type TierSlug } from "./pricing";
import Brokers from "./Brokers";

const price = (slug: TierSlug) => TIERS.find((t) => t.slug === slug)!;

// Order left to right. The copy branch is the widest and carries the second level.
const OPTIONS: { slug: TierSlug; title: string; line: string; branch: "first" | "mid" | "last" }[] = [
  { slug: "nifty-option-buying", title: "Nifty option buying", line: "Intraday NIFTY options", branch: "first" },
  { slug: "nifty-option-selling", title: "Nifty option selling", line: "NIFTY credit spreads", branch: "mid" },
  { slug: "copy-my-portfolio", title: "Copy my portfolio", line: "Every call I take, sent to you", branch: "last" },
];

// Bar segment per branch: the first starts at its centre, the last ends at its centre, so the bar spans centre to centre.
const BAR: Record<"first" | "mid" | "last", string> = { first: "M50 0 H100", mid: "M0 0 H100", last: "M0 0 H50" };

export default function Plans() {
  const inc = price("copy-my-portfolio").includes ?? [];
  return (
    <section id="plans" className="sg-sec" aria-labelledby="sg-plans-h">
      <h2 id="sg-plans-h" className="sg-h2">Which one fits you?</h2>
      <div className="sg-fc">
        <p className="sg-fc-start">What do you want to trade?</p>
        <svg className="sg-fc-stem" width="2" height="28" viewBox="0 0 2 28" aria-hidden="true"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="28" /></svg>
        <ul className="sg-fc-opts">
          {OPTIONS.map((o) => (
            <li key={o.slug} className={o.branch === "last" ? "sg-fc-opt sg-fc-opt-wide" : "sg-fc-opt"} data-option={o.slug}>
              <svg className="sg-fc-wire" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
                <path className="sg-dash sg-dash-out sg-fc-bar" d={BAR[o.branch]} />
                <path className="sg-dash sg-dash-out" d="M50 0 V28" />
              </svg>
              <a href="/signals/pricing" className="sg-fc-node">
                <span className="sg-fc-title">{o.title}</span>
                <span className="sg-fc-line">{o.line}</span>
                <span className="sg-fc-price">From {formatINR(price(o.slug).monthly)} a month</span>
                <span className="sg-fc-go">See pricing</span>
              </a>
              {o.branch === "last" && (
                <>
                  <svg className="sg-fc-drop" width="2" height="24" viewBox="0 0 2 24" aria-hidden="true"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="24" /></svg>
                  <ul className="sg-fc-inc" aria-label="Copy my portfolio includes">
                    {inc.map((i) => (
                      <li key={i.name}><span className="sg-fc-chip">{i.name}</span></li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
      <Brokers />
    </section>
  );
}
