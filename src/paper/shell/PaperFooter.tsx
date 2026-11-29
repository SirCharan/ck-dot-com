import Link from "next/link";
import { PROOF } from "@/press/lib/proof";

export default function PaperFooter() {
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
        <ul className="ph-footer-links">
          <li><Link className="ph-link" href="/dhan">Dhan</Link></li>
          <li><Link className="ph-link" href="/resume">Resume</Link></li>
          <li><a className="ph-link" href={PROOF.socials.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </div>
      <div className="ph-wrap ph-giant-box">
        <p className="ph-giant" aria-hidden="true">Charandeep Kapoor</p>
      </div>
    </footer>
  );
}
