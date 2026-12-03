/**
 * The website pipeline as data, and the geometry for its two diagrams.
 *
 * Source of truth for every caption and count: the website-creator and website-review skills and
 * the website-build and website-review workflows. Both SVG views and the text fallback are
 * generated from PHASES, LOOPS, LANES and ROLES below; nothing is placed by hand.
 */

export type Stage = {
  id: string;
  label: string;
  /** what the step leaves behind */
  art: string;
  /** agents doing this step; omitted where no agent does the work */
  agents?: string;
  /** shown as the dot passes, and in the text fallback */
  line: string;
  check?: boolean;
};
/** A step is one stage, or several stages that run side by side (a fan-out). */
export type Step = Stage | Stage[];
export type Phase = { id: string; name: string; line: string; steps: Step[] };
export type Loop = { from: string; to: string; label: string; line: string; main: boolean };

export const PHASES: Phase[] = [
  {
    id: "discover",
    name: "Discover",
    line: "Research agents look for search demand that nobody serves well.",
    steps: [
      { id: "opportunity", label: "Opportunity", art: "search demand", agents: "1 agent", line: "A browser agent reads autocomplete and People also ask for an underserved niche." },
      { id: "domain", label: "Domain", art: "DNS records", line: "I own the domain. Agents hand me its DNS records at launch." },
      { id: "gaps", label: "Gaps", art: "SERP teardown", agents: "1 agent", line: "The same agent tears down the top five results to find what they miss." },
    ],
  },
  {
    id: "design",
    name: "Design",
    line: "Four analyses feed one site spec before any code exists.",
    steps: [
      [
        { id: "design", label: "Design", art: "MASTER.md", agents: "1 agent", line: "A design agent writes the design system: tokens, type and one signature element." },
        { id: "seo", label: "SEO", art: "page map", agents: "1 agent", line: "Keywords become page families, slugs and locales." },
        { id: "frontend", label: "Front-end analysis", art: "390px, speed", agents: "2 agents", line: "One agent checks the build at 390px wide. Another measures Lighthouse mobile." },
        { id: "product", label: "Product analysis", art: "action ratios", agents: "1 per site", line: "Review agents read GA4 action ratios and Search Console queries for each site." },
      ],
    ],
  },
  {
    id: "build",
    name: "Build",
    line: "Build agents work in parallel, and a verifier re-runs every phase's check.",
    steps: [
      { id: "scaffold", label: "Scaffold", art: "site.config.ts", agents: "2 agents", line: "Copy the template, fill its config, create the Vercel project." },
      [
        { id: "pages", label: "Pages", art: "page families", agents: "1 per family", line: "One agent per page family writes its rows and copy." },
        { id: "guides", label: "Guides", art: "guide pages", agents: "1 agent", line: "One agent writes the how-to guides." },
        { id: "ui", label: "UI", art: "hero + tool", agents: "1 agent", line: "One agent builds the hero and the main tool, mobile first." },
        { id: "languages", label: "Languages", art: "messages", agents: "1 per locale", line: "One agent per language translates every page." },
        { id: "growth", label: "Growth", art: "GA4 events, OG", agents: "1 agent", line: "One agent wires GA4 events, share links and link preview cards." },
      ],
      { id: "verify", label: "Verify", art: "each phase", agents: "1 per phase", line: "A separate agent re-runs each phase's check before the next one starts.", check: true },
    ],
  },
  {
    id: "ship",
    name: "Ship",
    line: "Nothing ships until the gate passes.",
    steps: [
      { id: "test", label: "Test", art: "Lighthouse 95", agents: "1 agent", line: "Lint, types, tests and build, then Lighthouse mobile at 95, with a fix round if short." },
      { id: "deploy", label: "Deploy", art: "Vercel", agents: "1 agent", line: "One agent deploys to Vercel and sets the env vars." },
      { id: "live", label: "Live check", art: "live URL", agents: "1 agent", line: "One agent checks the live site. The job is done only when it passes." },
    ],
  },
  {
    id: "learn",
    name: "Learn",
    line: "Data from the live site decides the next build.",
    steps: [
      [
        { id: "search", label: "Search appearances", art: "Search Console", agents: "1 per site", line: "A fetch agent pulls Search Console, and one agent per site maps queries to pages." },
        { id: "behaviour", label: "User behaviour", art: "GA4 events", agents: "1 per site", line: "The same agents track shares and main actions per user, week over week." },
      ],
      { id: "briefs", label: "Briefs", art: "numbered", agents: "2 agents", line: "One agent writes numbered briefs. Another checks the note." },
    ],
  },
];

export const LOOPS: Loop[] = [
  { from: "briefs", to: "scaffold", label: "go N · improve the product", line: "I say go N, and one agent per site builds that brief.", main: true },
  { from: "briefs", to: "gaps", label: "improve the cycle · new gaps, new pages", line: "Queries the sites do not answer yet become the next gaps and pages.", main: false },
];

export type Lane = { id: string; name: string; does: string };
export type Role = { lane: string; phase: string; name: string; per?: "family" | "locale" | "site" | "phase" };

/** ck is a lane too, but not an agent: his steps are listed in CK, not ROLES. */
export const LANES: Lane[] = [
  { id: "ck", name: "Me", does: "Idea, domain, approvals." },
  { id: "research", name: "Research", does: "Search demand, the top results, the keyword-to-page map." },
  { id: "design", name: "Design", does: "The design system for each site." },
  { id: "build", name: "Build", does: "Setup, scaffold, pages, guides, UI, languages, growth, and each approved brief." },
  { id: "verify", name: "Verify", does: "Re-runs checks, the 390px screenshot, Lighthouse, and fix rounds." },
  { id: "ship", name: "Ship", does: "Deploy, the live check, and the project note." },
  { id: "review", name: "Review", does: "Pulls GA4 and Search Console, reads each site, writes the briefs." },
];

export const CK: Record<string, string> = {
  discover: "idea, domain",
  design: "approves page map",
  build: "reviews diffs",
  ship: "DNS, GA4, Console",
  learn: "says go N",
};

/** One entry per agent role in the skills and workflows. The total shown is ROLES.length. */
export const ROLES: Role[] = [
  { lane: "research", phase: "discover", name: "SERP scan" },
  { lane: "research", phase: "design", name: "keyword map" },
  { lane: "design", phase: "design", name: "design system" },
  { lane: "build", phase: "build", name: "site setup" },
  { lane: "build", phase: "build", name: "scaffold" },
  { lane: "build", phase: "build", name: "pages", per: "family" },
  { lane: "build", phase: "build", name: "guides" },
  { lane: "build", phase: "build", name: "UI" },
  { lane: "build", phase: "build", name: "i18n", per: "locale" },
  { lane: "build", phase: "build", name: "growth" },
  { lane: "build", phase: "build", name: "go N", per: "site" },
  { lane: "verify", phase: "build", name: "verifier", per: "phase" },
  { lane: "verify", phase: "build", name: "390px shot" },
  { lane: "verify", phase: "build", name: "i18n fix" },
  { lane: "verify", phase: "ship", name: "Lighthouse" },
  { lane: "verify", phase: "ship", name: "preview fix" },
  { lane: "verify", phase: "ship", name: "perf fix" },
  { lane: "verify", phase: "learn", name: "note check" },
  { lane: "verify", phase: "learn", name: "note fix" },
  { lane: "ship", phase: "ship", name: "deploy" },
  { lane: "ship", phase: "ship", name: "live check" },
  { lane: "ship", phase: "ship", name: "vault note" },
  { lane: "review", phase: "learn", name: "fetch" },
  { lane: "review", phase: "learn", name: "analyze", per: "site" },
  { lane: "review", phase: "learn", name: "synthesize" },
];

/** Handoffs between lanes in the agent view: [lane, phase] to [lane, phase]. */
export const HANDOFFS: [string, string, string, string][] = [
  ["ck", "discover", "research", "discover"],
  ["research", "design", "design", "design"],
  ["design", "design", "build", "build"],
  ["build", "build", "verify", "build"],
  ["verify", "ship", "ship", "ship"],
  ["ship", "ship", "ck", "ship"],
  ["ship", "ship", "review", "learn"],
  ["review", "learn", "ck", "learn"],
  ["review", "learn", "build", "build"],
];

/* ---------------------------------------------------------------- geometry */

/** Text metrics in viewBox units (13px sans labels, 10.5px mono notes). Deliberately generous. */
export const T = { label: 13, note: 10.5, labelCh: 6.9, noteCh: 6.3 } as const;
const R = 5; // node radius
const PITCH = 70; // fan row spacing
const LINE2 = 14; // extra pitch when a fan has a two-line label
const GAP = 13; // between columns
const CURVE = 34; // extra room where a fan splits or merges
const HEAD = 40; // phase header band
export const VBW = 1200;

export const isFan = (s: Step): s is Stage[] => Array.isArray(s);
export const stagesOf = (p: Phase) => p.steps.flatMap((s) => (isFan(s) ? s : [s]));
export const ALL_STAGES = PHASES.flatMap(stagesOf);
/** Long labels break onto two lines at the space nearest the middle. */
export function labelLines(label: string): string[] {
  if (label.length <= 12 || !label.includes(" ")) return [label];
  let best = -1;
  for (let i = 0; i < label.length; i++) if (label[i] === " " && (best < 0 || Math.abs(i - label.length / 2) < Math.abs(best - label.length / 2))) best = i;
  return [label.slice(0, best), label.slice(best + 1)];
}
const textW = (s: Stage) =>
  Math.max(...labelLines(s.label).map((l) => l.length * T.labelCh), s.art.length * T.noteCh, (s.agents?.length ?? 0) * T.noteCh);

export type PNode = Stage & { x: number; y: number; phase: string; col: number; row: number; fan: number; w: number };
export type PEdge = { id: string; from: string; to: string; d: string; kind: "main" | "loop" | "loop2"; i: number };
export type Box = { x: number; y: number; w: number; h: number; tag: string };

export function stageLayout() {
  type Col = { phase: string; stages: Stage[]; fan: boolean; w: number; x: number };
  const cols: Col[] = [];
  PHASES.forEach((p) =>
    p.steps.forEach((s) => {
      const st = isFan(s) ? s : [s];
      cols.push({ phase: p.id, stages: st, fan: isFan(s), w: Math.max(...st.map(textW)), x: 0 });
    }),
  );
  const gaps = cols.slice(1).map((c, i) => GAP + (c.fan || cols[i].fan ? CURVE : 0));
  const loopRoom = 34; // right of the last column, for the loop verticals
  const need = cols.reduce((a, c) => a + c.w, 0) + gaps.reduce((a, g) => a + g, 0) + loopRoom;
  const spare = Math.max(0, (VBW - 8 - need) / gaps.length);
  let x = 4 + cols[0].w / 2;
  cols.forEach((c, i) => {
    if (i) x += cols[i - 1].w / 2 + gaps[i - 1] + spare + c.w / 2;
    c.x = x;
  });

  const pitch = (c: Col) => PITCH + (c.stages.some((s) => labelLines(s.label).length > 1) ? LINE2 : 0);
  const half = (c: Col) => ((c.stages.length - 1) / 2) * pitch(c);
  const maxHalf = Math.max(...cols.map(half));
  const top = Math.max(...cols.map((c) => half(c) + (labelLines(c.stages[0].label).length - 1) * LINE2));
  const SY = HEAD + 26 + top; // spine
  const nodes: PNode[] = [];
  cols.forEach((c, ci) =>
    c.stages.forEach((s, r) =>
      nodes.push({ ...s, x: c.x, y: SY + (r - (c.stages.length - 1) / 2) * pitch(c), phase: c.phase, col: ci, row: r, fan: c.stages.length, w: c.w }),
    ),
  );
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  // edges between consecutive columns; curves live only in the gap between two text columns
  const edges: PEdge[] = [];
  const f = (v: number) => Math.round(v * 10) / 10;
  cols.slice(1).forEach((c, k) => {
    const prev = cols[k];
    prev.stages.forEach((a) =>
      c.stages.forEach((b, bi) => {
        if (prev.stages.length > 1 && c.stages.length > 1) return; // fan to fan is not used
        const A = byId[a.id];
        const B = byId[b.id];
        const sx = A.x + (A.y === SY && A.fan === 1 ? R : prev.w / 2 + 3);
        const ex = B.x - (B.y === SY && B.fan === 1 ? R : c.w / 2 + 3);
        const lead = A.fan === 1 ? A.x + prev.w / 2 + 3 : sx; // keep the line straight past the label
        const tail = B.fan === 1 ? B.x - c.w / 2 - 3 : ex;
        let d: string;
        if (A.y === B.y) d = `M${f(A.x + R)} ${f(A.y)} H${f(B.x - R)}`;
        else {
          const m = (lead + tail) / 2;
          d = `M${f(A.x + R)} ${f(A.y)} H${f(lead)} C${f(m)} ${f(A.y)} ${f(m)} ${f(B.y)} ${f(tail)} ${f(B.y)} H${f(B.x - R)}`;
        }
        edges.push({ id: `${a.id}-${b.id}`, from: a.id, to: b.id, d, kind: "main", i: c.stages.length > 1 ? bi : 0 });
      }),
    );
  });

  // loops: out of the last node to the right, down under every fan, back left, up into the target
  const fanBottom = SY + maxHalf + 36;
  const last = cols[cols.length - 1];
  const loopY = [fanBottom + 20, fanBottom + 44];
  const loopX = [last.x + last.w / 2 + 10, last.x + last.w / 2 + 26];
  const loopTips: { x: number; y: number; main: boolean }[] = [];
  const loopLabels: { x: number; y: number; text: string; anchor: "start" | "middle"; main: boolean }[] = [];
  LOOPS.forEach((l, i) => {
    const a = byId[l.from];
    const b = byId[l.to];
    const rx = loopX[i];
    const y = loopY[i];
    const tip = b.y + 40;
    const q = 10;
    const d = `M${f(a.x + R)} ${f(a.y)} H${f(rx - q)} Q${f(rx)} ${f(a.y)} ${f(rx)} ${f(a.y + q)} V${f(y - q)} Q${f(rx)} ${f(y)} ${f(rx - q)} ${f(y)} H${f(b.x + q)} Q${f(b.x)} ${f(y)} ${f(b.x)} ${f(y - q)} V${f(tip)}`;
    edges.push({ id: `loop-${i}`, from: l.from, to: l.to, d, kind: l.main ? "loop" : "loop2", i: 0 });
    loopTips.push({ x: b.x, y: tip, main: l.main });
    const shipBand = cols.filter((c) => c.phase === "ship");
    loopLabels.push(
      l.main
        ? { x: (shipBand[0].x + shipBand[shipBand.length - 1].x) / 2, y: y - 7, text: l.label, anchor: "middle", main: true }
        : { x: b.x + 10, y: y - 7, text: l.label, anchor: "start", main: false },
    );
  });

  // phase bands meet halfway between the last column of one phase and the first of the next
  const edgesX = PHASES.map((p) => {
    const cs = cols.filter((c) => c.phase === p.id);
    return [cs[0].x - cs[0].w / 2, cs[cs.length - 1].x + cs[cs.length - 1].w / 2];
  });
  const bands = PHASES.map((p, i) => ({
    id: p.id,
    name: p.name,
    x0: i ? (edgesX[i - 1][1] + edgesX[i][0]) / 2 + 6 : edgesX[0][0],
    x1: i < PHASES.length - 1 ? (edgesX[i][1] + edgesX[i + 1][0]) / 2 - 6 : edgesX[i][1],
  }));
  const H = Math.ceil(loopY[1] + 10);
  return { nodes, edges, bands, loopTips, loopLabels, SY, H, W: Math.ceil(Math.max(VBW, loopX[1] + 6)) };
}

/** Text boxes of the stage view, for the overlap test. */
export function stageBoxes() {
  const L = stageLayout();
  const boxes: Box[] = [];
  L.nodes.forEach((n) => {
    const ls = labelLines(n.label);
    ls.forEach((l, i) => {
      const lw = l.length * T.labelCh;
      boxes.push({ x: n.x - lw / 2, y: n.y - 14 - 10 - (ls.length - 1 - i) * LINE2, w: lw, h: 12, tag: `${n.id}:label${i}` });
    });
    boxes.push({ x: n.x - (n.art.length * T.noteCh) / 2, y: n.y + 20 - 8, w: n.art.length * T.noteCh, h: 10, tag: `${n.id}:art` });
    if (n.agents) boxes.push({ x: n.x - (n.agents.length * T.noteCh) / 2, y: n.y + 32 - 8, w: n.agents.length * T.noteCh, h: 10, tag: `${n.id}:agents` });
  });
  L.loopLabels.forEach((l, i) => {
    const w = l.text.length * T.noteCh;
    boxes.push({ x: l.anchor === "middle" ? l.x - w / 2 : l.x, y: l.y - 8, w, h: 10, tag: `loop${i}` });
  });
  L.bands.forEach((b) => boxes.push({ x: b.x0, y: 6, w: b.name.length * 8.6, h: 10, tag: `band:${b.id}` }));
  return { boxes, W: L.W, H: L.H };
}

/* ---------------------------------------------------------- agent lanes */

const LANE_LABEL = 92;
const ROW = 17;
const LANE_PAD = 16;
export const ROLE_CH = 6.3; // 11px sans
export const roleText = (r: Role) => (r.per ? `${r.name} ×${r.per}` : r.name);

export function agentLayout(W: number, Hmin: number) {
  const phaseIds = PHASES.map((p) => p.id);
  const cellRoles = (lane: string, phase: string) => ROLES.filter((r) => r.lane === lane && r.phase === phase);
  // each phase column is as wide as its fullest cell needs (two sub-columns of marks), then spare is shared
  const sub = (p: string) => Math.max(...LANES.map((l) => Math.max(0, ...cellRoles(l.id, p).map((r) => roleText(r).length * ROLE_CH + (r.per ? 16 : 10))))) + 12;
  const need = phaseIds.map((p) => Math.max(2 * sub(p), CK[p].length * ROLE_CH + 22) + 16);
  const spare = Math.max(0, (W - LANE_LABEL - 4 - need.reduce((a, b) => a + b, 0)) / phaseIds.length);
  const widths = need.map((n) => n + spare);
  const xs = widths.map((_, i) => LANE_LABEL + widths.slice(0, i).reduce((a, b) => a + b, 0));
  const colX = (p: string) => xs[phaseIds.indexOf(p)];
  const colW = (p: string) => widths[phaseIds.indexOf(p)];
  const rowsOf = (lane: string) =>
    lane === "ck" ? 1 : Math.max(1, ...phaseIds.map((p) => Math.ceil(cellRoles(lane, p).length / 2)));
  const base = LANES.reduce((a, l) => a + rowsOf(l.id) * ROW + LANE_PAD, 0);
  const foot = 44; // return line + total
  const extra = Math.max(0, (Hmin - HEAD - foot - base) / LANES.length);
  let y = HEAD;
  const lanes = LANES.map((l) => {
    const h = rowsOf(l.id) * ROW + LANE_PAD + extra;
    const top = y;
    y += h;
    return { ...l, top, h, mid: top + h / 2, count: ROLES.filter((r) => r.lane === l.id).length };
  });
  const laneById = Object.fromEntries(lanes.map((l) => [l.id, l]));
  const marks = ROLES.map((r) => {
    const lane = laneById[r.lane];
    const list = cellRoles(r.lane, r.phase);
    const k = list.indexOf(r);
    const rows = Math.ceil(list.length / 2);
    const cx = colX(r.phase) + 22 + (k % 2) * ((colW(r.phase) - 30) / 2);
    const cy = lane.mid + (Math.floor(k / 2) - (rows - 1) / 2) * ROW;
    return { ...r, cx, cy, tx: cx + (r.per ? 16 : 10), text: roleText(r) };
  });
  const ck = Object.entries(CK).map(([phase, text]) => ({ phase, text, x: colX(phase) + 22, y: laneById.ck.mid }));
  const f = (v: number) => Math.round(v * 10) / 10;
  const bottom = y;
  const handoffs = HANDOFFS.map(([la, pa, lb, pb], i) => {
    const A = laneById[la];
    const B = laneById[lb];
    const ia = phaseIds.indexOf(pa);
    const ib = phaseIds.indexOf(pb);
    const dir = B.mid > A.mid ? 1 : -1;
    // tips: "v" points along the vertical (dir), "r" points right into the target cell
    let d: string;
    let tip: { x: number; y: number; dir: number; r?: boolean };
    if (ia === ib) {
      // downward handoffs on the outer edge of the cell, upward ones just inside it
      const x = colX(pa) + colW(pa) - (dir > 0 ? 6 : 12);
      const yb = B.mid - dir * 7;
      d = `M${f(x)} ${f(A.mid)} V${f(yb)}`;
      tip = { x, y: yb, dir };
    } else if (ib > ia) {
      const x = colX(pb) + 6;
      d = `M${f(colX(pa) + colW(pa) - 6)} ${f(A.mid)} H${f(x)} V${f(B.mid)} H${f(x + 7)}`;
      tip = { x: x + 7, y: B.mid, dir, r: true };
    } else {
      // back edge: down from the source cell, under the lanes, up the left edge of the target
      const xa = colX(pa) + colW(pa) - 6;
      const xb = colX(pb) + 6;
      const yl = bottom + 12;
      d = `M${f(xa)} ${f(A.mid)} V${f(yl)} H${f(xb)} V${f(B.mid)} H${f(xb + 7)}`;
      tip = { x: xb + 7, y: B.mid, dir: -1, r: true };
    }
    return { id: `h${i}`, phase: pa, d, tip, back: ib < ia };
  });
  const backLabel = { x: colX("build") + 16, y: bottom + 27 };
  return {
    lanes,
    marks,
    ck,
    handoffs,
    backLabel,
    total: { x: W - 4, y: bottom + 27 },
    cols: phaseIds.map((p) => ({ id: p, x: colX(p), w: colW(p), name: PHASES.find((q) => q.id === p)!.name })),
    H: Math.max(Hmin, Math.ceil(bottom + foot)),
  };
}
