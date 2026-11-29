import AttractorField from "@/paper/backdrops/AttractorField";
import { PROOF } from "@/press/lib/proof";
import AgentTicker from "./AgentTicker";

export default function Hero() {
  return (
    <section className="ph-hero" aria-label="Introduction" data-thread-zone>
      <AttractorField />
      <div className="ph-wrap ph-hero-in">
        <div className="ph-hero-copy" data-thread-avoid>
          <h1 className="paper-display ph-h1">I build AI products that trade, type and ship.</h1>
          <p className="ph-lede">
            AI Product Manager at Delta Exchange. 2x founder. I ship with Claude, and the results
            run on real money.
          </p>
          <div className="ph-actions">
            <a className="paper-btn" href="#work">
              See the work
            </a>
            <a className="ph-link" href={PROOF.socials.topmate} target="_blank" rel="noopener noreferrer">
              Book a call
            </a>
          </div>
          <AgentTicker />
        </div>
      </div>
    </section>
  );
}
