import { formatINR } from "@/stocky/pricing";
import { Mark } from "./Mark";
import { FROM_MONTHLY } from "./pricing";

export default function Opening() {
  return (
    <section id="opening-soon" className="sg-open" aria-labelledby="sg-open-h">
      <div className="sg-panel">
        <Mark className="sg-panel-mark" />
        <p className="sg-kicker">Opening soon</p>
        <h2 id="sg-open-h" className="sg-open-h">Reserve your spot before we go live</h2>
        <a href="/stocky-signals#reserve" className="sg-btn sg-open-cta">Become a founding member</a>
        <p className="sg-note">From {formatINR(FROM_MONTHLY)} a month · No payment until we launch</p>
      </div>
    </section>
  );
}
