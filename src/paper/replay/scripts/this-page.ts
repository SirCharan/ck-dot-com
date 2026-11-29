import type { ReplayScript } from "../types";

// Placeholder. The session that built this page goes here; ck approves it before it ships.
export const thisPage: ReplayScript = [
  { kind: "prompt", text: "Placeholder prompt.", duration: 1200 },
  { kind: "diff", label: "paper.css", text: "+ --paper: placeholder;", duration: 900 },
  { kind: "result", text: "Placeholder result.", duration: 1000 },
];

export default thisPage;
