import { CASE_STUDIES, ERAS, RESEARCH, TOOLS, TOOL_TAGS, type Tool } from "@/data/site";
import { PROOF } from "@/press/lib/proof";
import { isRewritten } from "@/press/lib/links";

export type GroupId = "main" | "sites" | "other" | "research";

export interface WorkEntry {
  id: string;
  title: string;
  line: string;
  href: string;
  /** Plain anchor (external or rewritten to another Vercel project) instead of next/link. */
  plain: boolean;
  external: boolean;
  year?: string;
  cover?: string;
  alt?: string;
  tags: string[];
  note?: string;
  group: GroupId;
}

export interface WorkGroup {
  id: GroupId;
  title: string;
  sub?: string;
  entries: WorkEntry[];
}

export const FILTERS = ["All", ...TOOL_TAGS] as const;

/** No em-dashes in rendered copy (site rule): use a colon. */
const stripEm = (s: string) => s.replace(/\s*—\s*/g, ": ");

const firstSentence = (s: string) => {
  const m = s.match(/^(.*?[.!?])(\s|$)/);
  return (m ? m[1] : s).replace(/ · /g, ", ");
};

// Home-page one-liners are hand-tightened; reuse them where they exist.
const HOME_LINE: Record<string, string> = {
  Drishti: "Drishti",
  "Stocky AI": "Stocky",
  Timelock: "Timelock",
  "Second Brain": "Second Brain",
  "Claude Browse": "Claude Browse",
  OpenWispr: "OpenWispr",
};

const MAIN_ORDER = [
  "Drishti",
  "Stocky AI",
  "Timelock",
  "Second Brain",
  "Claude Browse",
  "OpenWispr",
  "Lakshay",
  "Delta Support Audit",
  "Andrea's World",
  "SQL with Pookie",
];

const SITES = new Set([
  "Find My Zodiac",
  "Solulu",
  "The Flames Game",
  "Lucky Vehicle Number",
  "Home Loans Calculator",
  "Homes Loan Calculator",
  "IPO Allotment Check",
  "Option Premium Calculator",
]);

const NOTE: Partial<Record<Tool["status"], string>> = {
  verified: "Verified",
  archived: "Archived",
  building: "In progress",
};

function yearOf(t: Tool): string | undefined {
  const slug = t.detail?.startsWith("/work/") ? t.detail.slice(6) : null;
  const cs = slug ? CASE_STUDIES.find((c) => c.slug === slug) : undefined;
  const fromPeriod = cs?.period.match(/\d{4}/)?.[0];
  if (fromPeriod) return fromPeriod;
  const era = ERAS.find((e) => e.key === t.era);
  return era?.dates.match(/\d{4}/)?.[0];
}

function toEntry(t: Tool, group: GroupId): WorkEntry {
  const href = t.detail ?? t.live ?? t.github ?? "#";
  const homeKey = HOME_LINE[t.title];
  const home = homeKey ? PROOF.ships.find((s) => s.title === homeKey) : undefined;
  return {
    id: t.title,
    title: t.title,
    line: stripEm(home ? home.line.replace(/ · /g, ", ") : firstSentence(t.one)),
    href,
    plain: href.startsWith("http") || isRewritten(href),
    external: href.startsWith("http"),
    year: yearOf(t),
    cover: t.cover,
    alt: home?.alt ?? `${t.title} preview`,
    tags: t.tags ?? [],
    note: NOTE[t.status],
    group,
  };
}

export function buildGroups(): WorkGroup[] {
  const byTitle = (n: string) => TOOLS.find((t) => t.title === n)!;
  const main = MAIN_ORDER.map((n) => toEntry(byTitle(n), "main"));
  // Stocky Signals is a page of its own, not a TOOLS entry: it sits right under Stocky AI.
  const signals: WorkEntry = {
    id: "Stocky Signals",
    title: "Stocky Signals",
    line: "Trade calls on Telegram from my own account: option buying, option selling, stocks and swing.",
    href: "/stocky-signals",
    plain: false,
    external: false,
    year: "2026",
    tags: ["Markets"],
    note: "Opening soon",
    cover: "/images/stocky-signals/plan-cards.png",
    alt: "Stocky Signals plan table with returns, drawdowns, prices and trend lines",
    group: "main",
  };
  main.splice(main.findIndex((e) => e.id === "Stocky AI") + 1, 0, signals);
  const sites = TOOLS.filter((t) => SITES.has(t.title)).map((t) => toEntry(t, "sites"));
  const used = new Set([...MAIN_ORDER, ...SITES, "Calculator sites"]);
  const other = TOOLS.filter((t) => !used.has(t.title)).map((t) => toEntry(t, "other"));
  const research: WorkEntry[] = RESEARCH.map((r) => ({
    id: r.title,
    title: stripEm(r.title),
    line: stripEm(r.one),
    href: r.href,
    plain: true,
    external: true,
    tags: [],
    note: r.venue,
    group: "research",
  }));
  return [
    { id: "main", title: "Main projects", entries: main },
    { id: "sites", title: "Small sites and calculators", sub: "Free to use, mostly in English and Hindi.", entries: sites },
    { id: "other", title: "In progress and archived", entries: other },
    { id: "research", title: "Research", entries: research },
  ];
}
