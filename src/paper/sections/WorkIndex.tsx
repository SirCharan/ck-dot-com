import Link from "next/link";
import { PROOF } from "@/press/lib/proof";
import { isRewritten } from "@/press/lib/links";
import type { DrishtiStats } from "@/press/lib/drishti";
import ProjectIndex, { type IndexRow } from "./ProjectIndex";

const ORDER = ["Drishti", "OpenWispr", "Claude Browse", "Second Brain"];

// Stocky is retired; its row is shown as "Stocky Terminal" and goes to the live terminal.
const STOCKY_TERMINAL = "https://stocky-terminal-six.vercel.app/";

// The home Drishti row goes straight to the live app; the case page stays reachable from /work.
const DRISHTI_APP = "https://drishtisignals.in/app";

export default function WorkIndex({ drishti }: { drishti: DrishtiStats | null }) {
  const rows: IndexRow[] = ORDER.map((title) => {
    const s = PROOF.ships.find((x) => x.title === title)!;
    const live =
      title === "Drishti" && drishti
        ? `Live now: ${drishti.winRate.toFixed(1)}% win rate over ${(drishti.wins + drishti.losses).toLocaleString("en-US")} resolved signals`
        : undefined;
    const href = title === "Drishti" ? DRISHTI_APP : s.href;
    return {
      title: s.title,
      // proof.ts joins clauses with a middle dot; a comma reads plainer.
      line: s.line.replace(/ · /g, ", "),
      href,
      cover: s.cover,
      alt: s.alt,
      plain: href.startsWith("http") || isRewritten(href),
      live,
    };
  });
  const stocky = PROOF.ships.find((x) => x.title === "Stocky")!;
  rows.push({
    title: "Stocky Terminal",
    line: stocky.line.replace(/ · /g, ", "),
    href: STOCKY_TERMINAL,
    cover: stocky.cover,
    alt: stocky.alt,
    plain: true,
    note: "deprecated",
  });
  // Stocky Signals is its own Telegram signals service, opening soon; distinct from the retired Stocky run.
  rows.push({
    title: "Stocky Signals",
    line: "Trade calls on Telegram from my own account: option buying, option selling, stocks and swing.",
    href: "/stocky-signals",
    cover: "/images/stocky-signals/plan-cards.png",
    alt: "Stocky Signals plan table with returns, drawdowns, prices and trend lines",
    plain: false,
    note: "opening soon",
  });
  return (
    <section id="work" className="ph-section ph-index" aria-labelledby="work-h">
      <div className="ph-wrap">
        <h2 id="work-h" className="paper-h2 ph-index-h">
          Six things I have shipped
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
