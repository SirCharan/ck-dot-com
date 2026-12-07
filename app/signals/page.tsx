import type { Metadata } from "next";
import { sxMono, sxSans } from "@/stocky/fonts";
import Hero from "@/signals/Hero";
import Opening from "@/signals/Opening";
import Reviews from "@/signals/Reviews";
import "@/signals/signals.css";

const title = "Stocky Signals: trade smarter with signals from the best AI agents";
const description = "Trade calls, risk management and expert insight in one place. Sample signal shown, levels are illustrative.";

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
        <Reviews />
        <Opening />
      </Hero>
    </div>
  );
}
