import { ArrowRight } from "lucide-react";
import { OFFER, formatPrice, offer, type Tier } from "./pricing";

type Priced = Pick<Tier, "listPrice" | "launchPrice">;

/** Struck list price, then the launch price: "₹999 ₹499" with a real <s>. With the offer off it is the list price alone. */
export function PriceNow({ tier, className }: { tier: Priced; className?: string }) {
  const o = offer(tier);
  if (!o.launch) return <span className={className}>{formatPrice(o.list)}</span>;
  return (
    <span className={className}>
      <span className="sg-vh">List price </span>
      <s className="sg-was">{formatPrice(o.list)}</s> <span className="sg-vh">Launch price </span>
      {formatPrice(o.now)}
    </span>
  );
}

/** "From ₹999 ₹499 a month" (list price struck). Plain "From ₹999 a month" with the offer off. */
export function FromLine({ tier, className }: { tier: Priced; className?: string }) {
  return (
    <span className={className}>
      From <PriceNow tier={tier} /> a month
    </span>
  );
}

/** Plain-text version for metadata, where markup cannot strike anything. */
export function offerText(tier: Priced): string {
  const o = offer(tier);
  return o.launch ? `${formatPrice(o.list)} a month, or ${formatPrice(o.now)} at the ${OFFER.name} launch price` : `${formatPrice(o.list)} a month`;
}

/** Slim line at the top of the page content. A plain statement: no timer, no deadline. Phones get the same facts as one compact strip. */
export function LaunchBanner({ seePricing = false }: { seePricing?: boolean }) {
  if (!OFFER.active) return null;
  return (
    <>
      <p className="sg-offer-line">
        {OFFER.name} launch offer: 50% off every plan, already applied.
        {seePricing && <> <a href="/signals/pricing">See pricing</a></>}
      </p>
      <p className="sg-offer-strip">
        <span className="sg-offer-code">{OFFER.name}</span>
        <span className="sg-offer-txt">50% off, already applied</span>
        {seePricing && (
          <a href="/signals/pricing" className="sg-offer-go" aria-label="See pricing">
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </a>
        )}
      </p>
    </>
  );
}
