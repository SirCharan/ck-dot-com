import type { Metadata } from "next";
import { sxMono, sxSans } from "@/stocky/fonts";
import Header from "@/signals/Header";
import Opening from "@/signals/Opening";
import PricingTiers from "@/signals/PricingTiers";
import { YEARLY_PCT } from "@/signals/pricing";
import "@/stocky/tokens.css";
import "@/signals/signals.css";

const title = "Pricing · Stocky Signals";
const description = "Three plans: Nifty option buying, Nifty option selling, or the full portfolio. Pay yearly and save.";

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
        <section id="pricing" className="sg-sec sg-pricing" aria-labelledby="sg-pricing-h">
          <h1 id="sg-pricing-h" className="sg-pricing-h">What does it cost?</h1>
          <p className="sg-sub">
            Pick one NIFTY strategy, or take every call we send. Calls arrive on Telegram and you place each trade yourself, with your own broker. Pay
            yearly and it costs {YEARLY_PCT}% less.
          </p>
          <PricingTiers />
        </section>
        <Opening />
      </main>
    </div>
  );
}
