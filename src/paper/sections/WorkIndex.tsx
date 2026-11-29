import Link from "next/link";
import { PROOF } from "@/press/lib/proof";
import { isRewritten } from "@/press/lib/links";
import type { DrishtiStats } from "@/press/lib/drishti";
import ProjectIndex, { type IndexRow } from "./ProjectIndex";

const ORDER = ["Drishti", "OpenWispr", "Claude Browse", "Second Brain"];

export default function WorkIndex({ drishti }: { drishti: DrishtiStats | null }) {
  const rows: IndexRow[] = ORDER.map((title) => {
    const s = PROOF.ships.find((x) => x.title === title)!;
    const live =
      title === "Drishti" && drishti
        ? `Live now: ${drishti.winRate.toFixed(1)}% win rate over ${(drishti.wins + drishti.losses).toLocaleString("en-US")} resolved signals`
        : undefined;
    return {
      title: s.title,
      // proof.ts joins clauses with a middle dot; a comma reads plainer.
      line: s.line.replace(/ · /g, ", "),
      href: s.href,
      cover: s.cover,
      alt: s.alt,
      plain: s.href.startsWith("http") || isRewritten(s.href),
      live,
    };
  });
  return (
    <section id="work" className="ph-section ph-index" aria-labelledby="work-h">
      <div className="ph-wrap">
        <h2 id="work-h" className="paper-h2 ph-index-h">
          Four things I have shipped
        </h2>
        <ProjectIndex rows={rows} />
        <p className="ph-index-all">
          <Link href="/work" className="ph-link">
            All work
          </Link>
        </p>
      </div>
    </section>
  );
}
