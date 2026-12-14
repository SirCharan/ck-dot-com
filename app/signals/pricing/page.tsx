import type { Metadata } from "next";
import { sxMono, sxSans } from "@/stocky/fonts";
import Calculator from "@/signals/Calculator";
import Compare from "@/signals/Compare";
import Header from "@/signals/Header";
import Opening from "@/signals/Opening";
import PricingTiers from "@/signals/PricingTiers";
import Sec from "@/signals/Sec";
import { LaunchBanner, offerText } from "@/signals/Offer";
import { FROM_TIER, YEARLY_ENABLED, YEARLY_PCT } from "@/signals/pricing";
import { ATTRIBUTION } from "@/stocky/config";
import "@/paper/pages/track-record/track-record.css";
import "@/stocky/tokens.css";
import "@/stocky/sx.css";
import "@/signals/signals.css";

const title = "Pricing · Stocky Signals";
const description = `Three plans: Nifty option buying, Nifty option selling, or Copy my portfolio. Plans start from ${offerText(FROM_TIER)}.`;

export const metadata: Metadata = {
  alternates: { canonical: "/signals/pricing" },
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
};

export default function SignalsPricingPage() {
  return (
    <div className={`sg ${sxSans.variable} ${sxMono.variable}`}>
      <Header page="pricing" />
      <main>
        <LaunchBanner />
        <section id="pricing" className="sg-sec sg-pricing" aria-labelledby="sg-pricing-h">
          <h1 id="sg-pricing-h" className="sg-pricing-h">What does it cost?</h1>
          <p className="sg-sub">
            Pick one NIFTY strategy, or take every call we send. Calls arrive on Telegram and you place each trade yourself, with your own broker.{YEARLY_ENABLED && ` Pay yearly and it costs ${YEARLY_PCT}% less.`}
          </p>
          <PricingTiers />
        </section>
        <Sec id="compare" hid="sg-compare-h" title="How do the plans differ?" sub="Returns and drawdowns are percentages of each plan's capital base.">
          <Compare />
          <p className="sg-cmp-note">{ATTRIBUTION}</p>
        </Sec>
        <Sec id="calculator" hid="sg-calc-h" title="Which plans fit your capital?" sub="Enter what you would trade with.">
          <Calculator />
        </Sec>
        <Opening />
      </main>
    </div>
  );
}
