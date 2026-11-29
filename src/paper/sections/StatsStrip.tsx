import CountUp from "@/paper/motion/CountUp";
import { PROOF } from "@/press/lib/proof";

// Values and links come from proof.ts. The rupee amounts in its sub-lines are left out
// on purpose: the page speaks in percentages.
const COPY = [
  { label: "Stocky return", sub: "Claude traded Indian F&O for a year. Verified on Sensibull." },
  { label: "Stocky Sharpe", sub: "Over the full year." },
  { label: "Timelock volume", sub: "$2M TVL, 1k+ users. Founded end to end." },
];

export default function StatsStrip() {
  return (
    <section className="ph-stats" aria-label="Proof">
      <ul className="ph-wrap ph-stats-in">
        {PROOF.tickets.map((t, i) => (
          <li key={t.label} className="ph-stat">
            <a href={t.href} target="_blank" rel="noopener noreferrer" className="ph-stat-link">
              <CountUp text={t.value} className="ph-stat-val" />
              <span className="ph-stat-label">{COPY[i].label}</span>
              <span className="ph-stat-sub">{COPY[i].sub}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
