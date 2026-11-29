// Seeded graph builder for GraphFieldPaper. Pure data, no DOM.

export type Tone = "ink" | "mute" | "faint";

export type GNode = {
  id: number;
  comm: number;
  deg: number;
  tone: Tone;
  hollow: boolean;
  r: number;
  cx: number;
  cy: number;
  cs: number;
  born?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
};
export type GLink = { source: GNode | number; target: GNode | number; _on?: boolean };

// Clusters told apart by tone and filled vs outlined, not hue.
// Anchors sit in the right half; the left-centre is left for the headline.
export const COMMUNITIES: { tone: Tone; hollow: boolean; cx: number; cy: number }[] = [
  { tone: "ink", hollow: false, cx: 0.76, cy: 0.56 },
  { tone: "mute", hollow: false, cx: 0.63, cy: 0.42 },
  { tone: "faint", hollow: false, cx: 0.86, cy: 0.3 },
  { tone: "ink", hollow: true, cx: 0.68, cy: 0.68 },
  { tone: "mute", hollow: true, cx: 0.8, cy: 0.18 }, // fan
  { tone: "faint", hollow: true, cx: 0.7, cy: 0.5 }, // orphans
];

export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const nid = (x: GNode | number) => (typeof x === "object" ? x.id : x);

export function buildGraph(seed: number, scale: number) {
  const rnd = mulberry32(seed);
  const nodes: GNode[] = [];
  const links: GLink[] = [];
  let id = 0;

  const addNode = (comm: number, cs = 0.05) => {
    const c = COMMUNITIES[comm];
    const n: GNode = {
      id: id++,
      comm,
      deg: 0,
      tone: c.tone,
      hollow: c.hollow,
      r: 3,
      cx: c.cx,
      cy: c.cy,
      cs,
    };
    nodes.push(n);
    return n;
  };
  const addLink = (a: number, b: number) => {
    if (a === b) return;
    links.push({ source: a, target: b });
    nodes[a].deg++;
    nodes[b].deg++;
  };

  const S = scale;
  const sized = [
    { comm: 0, n: Math.round(92 * S) },
    { comm: 1, n: Math.round(64 * S) },
    { comm: 2, n: Math.round(34 * S) },
    { comm: 3, n: Math.round(40 * S) },
  ];
  const hubIds: number[] = [];
  const HUBS_PER: Record<number, number> = { 0: 3, 1: 2, 2: 1, 3: 2 };
  for (const grp of sized) {
    const start = id;
    const gHubs: number[] = [];
    const nh = HUBS_PER[grp.comm] ?? 1;
    for (let hI = 0; hI < nh; hI++) {
      const hub = addNode(grp.comm, 0.09);
      gHubs.push(hub.id);
      hubIds.push(hub.id);
    }
    for (let i = gHubs.length; i < grp.n; i++) {
      const nd = addNode(grp.comm);
      addLink(nd.id, gHubs[(rnd() * gHubs.length) | 0]);
      if (nh > 1 && rnd() < 0.35) addLink(nd.id, gHubs[(rnd() * gHubs.length) | 0]);
      const extra = 2 + ((rnd() * 4) | 0);
      for (let k = 0; k < extra; k++) {
        const other = start + ((rnd() * (id - start)) | 0);
        if (rnd() < 0.6) addLink(nd.id, other);
      }
    }
  }

  const fanHub = addNode(4, 0.12);
  const fanLeaves = Math.round(74 * S);
  for (let i = 0; i < fanLeaves; i++) addLink(addNode(4, 0.02).id, fanHub.id);

  const orphanSpots = [
    [0.52, 0.12],
    [0.94, 0.44],
    [0.56, 0.78],
    [0.72, 0.08],
    [0.96, 0.74],
    [0.6, 0.9],
  ];
  for (let i = 0; i < orphanSpots.length; i++) {
    const a = addNode(5, 0.16);
    a.cx = orphanSpots[i][0];
    a.cy = orphanSpots[i][1];
    if (rnd() < 0.6) {
      const b = addNode(5, 0.16);
      b.cx = a.cx + (rnd() - 0.5) * 0.05;
      b.cy = a.cy + (rnd() - 0.5) * 0.08;
      addLink(a.id, b.id);
    }
  }

  for (let i = 0; i < hubIds.length; i++) addLink(hubIds[i], hubIds[(i + 1) % hubIds.length]);
  addLink(hubIds[1], fanHub.id);
  for (let i = 0; i < 22; i++) {
    const a = (rnd() * nodes.length) | 0;
    const b = (rnd() * nodes.length) | 0;
    if (nodes[a].comm !== nodes[b].comm && nodes[a].comm !== 5 && nodes[b].comm !== 5)
      addLink(a, b);
  }

  for (const n of nodes) n.r = 2.3 + Math.min(n.deg, 40) * 0.32;
  return { nodes, links };
}
