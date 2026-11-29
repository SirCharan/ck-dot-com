export type ReplayStepKind =
  | "prompt"
  | "thinking"
  | "tool"
  | "output"
  | "diff"
  | "result";

export interface ReplayStep {
  kind: ReplayStepKind;
  text: string;
  label?: string;
  /** How long the step takes to play, in ms. */
  duration?: number;
}

export type ReplayScript = ReplayStep[];
