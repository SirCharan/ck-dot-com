import type { Metadata } from "next";
import Hero from "@/signals/Hero";
import Opening, { FROM_PRICE } from "@/signals/Opening";
import Reviews from "@/signals/Reviews";
import Strategies from "@/signals/Strategies";
import Calculator from "@/stocky/components/Calculator";
import Compare from "@/stocky/components/Compare";
import Faq from "@/stocky/components/Faq";
import HowItWorks from "@/stocky/components/HowItWorks";
import { SHOW_REVIEWS } from "@/stocky/config";

const title = "Stocky Signals: the trades I place, sent to Telegram";
const description = `Calls for every entry, exit and hedge I place on my own account, in a private Telegram channel. Option buying, option selling, stocks and swing. From ${FROM_PRICE} a month. Not investment advice.`;

export const metadata: Metadata = {
  alternates: { canonical: "/stocky-signals" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/stocky-signals", siteName: "Stocky Signals", type: "website" },
  twitter: { card: "summary_large_image", title, description },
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

export default function StockySignalsPage() {
  return (
    <>
      <Hero />
      {SHOW_REVIEWS && <Reviews />}
      <Strategies />
      <Sec id="compare" hid="sx-compare-h" title="How do the strategies differ?" sub="Returns and drawdowns are percentages of each strategy's capital base."><Compare /></Sec>
      <Sec id="calculator" hid="sx-calc-h" title="Which strategies fit your capital?" sub="Enter what you would trade with."><Calculator /></Sec>
      <Sec id="how" hid="sx-how-h" title="How does it work?"><HowItWorks /></Sec>
      <Sec id="faq" hid="sx-faq-h" title="Other questions" split><Faq /></Sec>
      <Opening />
    </>
  );
}
