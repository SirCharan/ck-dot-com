import type { Metadata } from "next";
import { sxMono, sxSans } from "@/stocky/fonts";
import Hero from "@/signals/Hero";
import Perf from "@/signals/Perf";
import Plans from "@/signals/Plans";
import Opening from "@/signals/Opening";
import Reviews from "@/signals/Reviews";
import Calculator from "@/stocky/components/Calculator";
import Compare from "@/stocky/components/Compare";
import Faq from "@/stocky/components/Faq";
import HowItWorks from "@/stocky/components/HowItWorks";
import "@/paper/pages/track-record/track-record.css";
import "@/stocky/tokens.css";
import "@/stocky/sx.css";
import "@/signals/signals.css";

const title = "Stocky Signals: trade smarter with signals from the best AI agents";
const description = "News, research, option data and analysis flow into Claude, which sends you a buy or sell signal.";

export const metadata: Metadata = {
  alternates: { canonical: "/signals" },
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
};

/** A reused stocky block under a signals heading; the `sx` wrapper is re-themed dark in signals.css. */
function Sec({ id, hid, title, sub, split, children }: { id: string; hid: string; title: string; sub?: string; split?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={split ? "sg-sec sg-split" : "sg-sec"} aria-labelledby={hid}>
      <h2 id={hid} className="sg-h2">{title}</h2>
      {sub && <p className="sg-sub">{sub}</p>}
      <div className="sx tr-root sg-sx">{children}</div>
    </section>
  );
}

export default function SignalsPage() {
  return (
    <div className={`sg ${sxSans.variable} ${sxMono.variable}`} data-pc="">
      <Hero>
        <Reviews />
        <Plans />
        <Perf />
        <Sec id="compare" hid="sx-compare-h" title="How do the plans differ?" sub="The four plans side by side. Returns and drawdowns are percentages of each plan's capital base."><Compare /></Sec>
        <Sec id="calculator" hid="sx-calc-h" title="Which plans fit your capital?" sub="Enter what you would trade with."><Calculator /></Sec>
        <Sec id="how" hid="sx-how-h" title="How does it work?"><HowItWorks /></Sec>
        <Sec id="faq" hid="sx-faq-h" title="Other questions" split><Faq /></Sec>
        <Opening />
      </Hero>
    </div>
  );
}
