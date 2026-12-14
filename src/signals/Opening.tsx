import { formatINR } from "@/stocky/pricing";
import { Mark } from "./Mark";
import { FROM_MONTHLY, PICK_PLAN, TOPMATE_LIVE } from "./pricing";

/** Closing panel. Before Topmate opens it invites early sign-ups; once it opens it just points to the plans. */
export default function Opening({ live = TOPMATE_LIVE }: { live?: boolean }) {
  return (
    <section id="opening-soon" className="sg-open" aria-labelledby="sg-open-h">
      <div className="sg-panel">
        <Mark className="sg-panel-mark" />
        {!live && <p className="sg-kicker">Opening soon</p>}
        <h2 id="sg-open-h" className="sg-open-h">{live ? "Ready to get the calls?" : "Reserve your spot before we go live"}</h2>
        <a href={PICK_PLAN.href} className="sg-btn sg-open-cta">{PICK_PLAN.label}</a>
        <p className="sg-note">From {formatINR(FROM_MONTHLY)} a month · {live ? "Cancel anytime" : "No payment until we launch"}</p>
      </div>
    </section>
  );
}
