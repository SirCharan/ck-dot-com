import type { Metadata } from "next";
import { sxMono, sxSans } from "@/stocky/fonts";
import Hero from "@/signals/Hero";
import How from "@/signals/How";
import Perf from "@/signals/Perf";
import Plans from "@/signals/Plans";
import Opening from "@/signals/Opening";
import Reviews from "@/signals/Reviews";
import Against from "@/signals/Against";
import Phone from "@/signals/Phone";
import Sec from "@/signals/Sec";
import { SIGNALS_FAQ } from "@/signals/faq";
import Faq from "@/stocky/components/Faq";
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

export default function SignalsPage() {
  return (
    <div className={`sg ${sxSans.variable} ${sxMono.variable}`} data-pc="">
      <Hero>
        {/* Phones only: the chat mock from "What won't you find here?" moves up to sit just before the reviews. Hidden from 600px. */}
        <div className="sg-mphone">
          <p className="sg-how-cap"><strong>Illustrative example.</strong> Not a real trade or a recommendation.</p>
          <Phone />
        </div>
        <Reviews />
        <Against />
        <Plans />
        <Perf />
        <How />
        <Sec id="faq" hid="sx-faq-h" title="Other questions" split><Faq items={SIGNALS_FAQ} /></Sec>
        <Opening />
      </Hero>
    </div>
  );
}
