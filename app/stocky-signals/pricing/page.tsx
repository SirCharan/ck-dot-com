import type { Metadata } from "next";
import { FROM_PRICE } from "@/signals/Opening";
import { RaLine } from "@/signals/Shell";
import Tiers from "@/signals/Tiers";
import { TIERS } from "@/stocky/config";
import { formatINR } from "@/stocky/pricing";

const title = "Pricing | Stocky Signals";
const description = `Three monthly tiers from ${FROM_PRICE}: Equity, Option buying and selling, and Full portfolio. Billed on Topmate, cancel anytime. Not investment advice.`;

export const metadata: Metadata = {
  alternates: { canonical: "/stocky-signals/pricing" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/stocky-signals/pricing", siteName: "Stocky Signals", type: "website" },
};

const CRYPTO = { href: "https://www.drishtisignals.in/", price: 499 };

export default function PricingPage() {
  return (
    <>
      <section className="sg-sec sg-first" aria-labelledby="sg-price-h">
        <h1 id="sg-price-h" className="sg-h2 sg-page-h">What does it cost?</h1>
        <p className="sg-sub">Pick the strategies you want. Each tier is a monthly membership with its own private Telegram channel.</p>
        <Tiers tiers={TIERS} />
      </section>

      <section className="sg-sec" aria-labelledby="sg-bill-h">
        <h2 id="sg-bill-h" className="sg-h2">How does billing work?</h2>
        <ul className="sg-terms">
          <li>Topmate bills you once a month.</li>
          <li>Cancel anytime. You keep access to the end of the month you paid for.</li>
          <li>There are no refunds.</li>
          <li>Calls arrive in the tier&apos;s private Telegram channel after my order fills.</li>
        </ul>
        <RaLine className="sg-note" />
      </section>

      <section className="sg-sec sg-last" aria-labelledby="sg-crypto-h">
        <a href={CRYPTO.href} className="sg-crypto" rel="noopener">
          <div>
            <h2 id="sg-crypto-h" className="sg-crypto-h">Trading crypto?</h2>
            <span className="sg-crypto-p">Crypto perpetuals on Delta Exchange are a separate service, Drishti Signals.</span>
          </div>
          <span className="sg-crypto-price">{formatINR(CRYPTO.price)} a month on drishtisignals.in</span>
        </a>
      </section>
    </>
  );
}
