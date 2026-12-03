import { ALL_STAGES, PHASES, ROLE_CH, ROLES, agentLayout, stageBoxes, stageLayout } from "./agentsFlow";

const hit = (a: { x: number; y: number; w: number; h: number }, b: typeof a) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("pipeline diagram layout", () => {
  it("lists the five phases and every required stage", () => {
    expect(PHASES.map((p) => p.name)).toEqual(["Discover", "Design", "Build", "Ship", "Learn"]);
    const labels = ALL_STAGES.map((s) => s.label);
    for (const l of ["Opportunity", "Domain", "Gaps", "Design", "SEO", "Front-end analysis", "Product analysis", "Test", "Deploy", "Search appearances", "User behaviour", "Briefs"]) {
      expect(labels).toContain(l);
    }
    expect(ALL_STAGES.find((s) => s.id === "domain")!.agents).toBeUndefined();
  });

  it("places no stage-view text on top of other text, inside the viewBox", () => {
    const { boxes, W, H } = stageBoxes();
    for (const b of boxes) {
      expect(b.x, b.tag).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w, b.tag).toBeLessThanOrEqual(W);
      expect(b.y + b.h, b.tag).toBeLessThanOrEqual(H);
    }
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) expect(hit(boxes[i], boxes[j]), `${boxes[i].tag} x ${boxes[j].tag}`).toBe(false);
  });

  it("keeps every role label inside its own cell, clear of the handoff lines", () => {
    const S = stageLayout();
    const A = agentLayout(S.W, S.H);
    expect(A.marks).toHaveLength(ROLES.length);
    for (const m of A.marks) {
      const col = A.cols.find((c) => c.id === m.phase)!;
      const lane = A.lanes.find((l) => l.id === m.lane)!;
      expect(m.tx + m.text.length * ROLE_CH, m.text).toBeLessThan(col.x + col.w - 14);
      expect(m.cy - 8, m.text).toBeGreaterThan(lane.top);
      expect(m.cy + 8, m.text).toBeLessThan(lane.top + lane.h);
    }
    // two marks in one cell never share a spot
    const spots = A.marks.map((m) => `${Math.round(m.cx)}:${Math.round(m.cy)}`);
    expect(new Set(spots).size).toBe(spots.length);
  });
});
