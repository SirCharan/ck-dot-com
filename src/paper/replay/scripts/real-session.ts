import type { ReplayScript } from "../types";

// Placeholder. The redacted real session goes here; ck approves it before it ships.
export const realSession: ReplayScript = [
  { kind: "prompt", text: "Placeholder prompt.", duration: 1200 },
  { kind: "tool", label: "Read", text: "src/example.ts", duration: 800 },
  { kind: "result", text: "Placeholder result.", duration: 1000 },
];

export default realSession;
