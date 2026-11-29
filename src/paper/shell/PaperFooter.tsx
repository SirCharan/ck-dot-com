import { PROOF } from "@/press/lib/proof";
import type { DrishtiStats } from "@/press/lib/drishti";

export default function PaperFooter({ drishti }: { drishti: DrishtiStats | null }) {
  const resolved = drishti ? drishti.wins + drishti.losses : 0;
  return (
    <footer className="ph-footer">
      <div className="ph-wrap ph-footer-in">
        <h2 className="paper-display ph-footer-h">Want to build something together?</h2>
        <div className="ph-footer-actions">
          <a className="paper-btn" href={PROOF.socials.topmate} target="_blank" rel="noopener noreferrer">
            Book a call on Topmate
          </a>
          <a className="paper-btn paper-btn-quiet" href={PROOF.socials.linkedin} target="_blank" rel="noopener noreferrer">
            Follow on LinkedIn
          </a>
          <a className="paper-btn paper-btn-quiet" href={PROOF.socials.twitter} target="_blank" rel="noopener noreferrer">
            Follow on X
          </a>
        </div>
        {drishti ? (
          <p className="ph-status paper-mono">
            <span className="ph-pulse" aria-hidden="true" />
            Drishti live: {drishti.winRate.toFixed(1)}% win rate over {resolved.toLocaleString("en-US")} resolved signals
          </p>
        ) : null}
        <ul className="ph-footer-links">
          <li><a className="ph-link" href="/dhan">Dhan</a></li>
          <li><a className="ph-link" href="/resume">Resume</a></li>
          <li><a className="ph-link" href={PROOF.socials.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </div>
      <div className="ph-giant" aria-hidden="true">
        Charandeep Kapoor
      </div>
    </footer>
  );
}
