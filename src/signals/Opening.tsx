import { FROM_PRICE } from "@/stocky/MainPage";
import { Mark } from "./Hero";

export default function Opening() {
  return (
    <section id="opening-soon" className="sg-open" aria-labelledby="sg-open-h">
      <div className="sg-panel">
        <Mark className="sg-panel-mark" />
        <p className="sg-kicker">Opening soon</p>
        <h2 id="sg-open-h" className="sg-open-h">Reserve your spot before we go live</h2>
        <a href="/stocky-signals#reserve" className="sg-btn sg-open-cta">Become a founding member</a>
        <p className="sg-note">From {FROM_PRICE} a month · No payment until we launch</p>
      </div>
    </section>
  );
}
