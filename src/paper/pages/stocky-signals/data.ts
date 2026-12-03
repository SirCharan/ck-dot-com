/** Copy and config for /stocky-signals. Facts come from the copier's own notes; figures live in src/data/stratzy-curves.json. */

/**
 * Set this to the public Telegram link when the waitlist opens. While it is empty the
 * Telegram button renders nothing, so adding the link later is a one-line change.
 */
export const STOCKY_SIGNALS_TELEGRAM_URL = "";

export interface FlowStep {
  label: string;
  line: string;
  /** Node centre in the 1000 x 100 diagram (x sits on the left edge of its text column). */
  x: number;
  y: number;
}

export const FLOW: FlowStep[] = [
  { label: "My account", line: "Third-party strategies run on my own account.", x: 6, y: 62 },
  { label: "The copier", line: "A script reads their trades and sizes them.", x: 206, y: 36 },
  { label: "Risk checks", line: "A daily loss limit, and a stop when it cannot see.", x: 406, y: 68 },
  { label: "Telegram signal", line: "Each trade becomes a short message.", x: 606, y: 38 },
  { label: "You trade", line: "You place it yourself, with your own broker.", x: 806, y: 62 },
];

export interface Plan {
  slug: string;
  name: string;
  trades: string;
  /** Capital the percentages are measured on: the summed maximum allocation of the strategies in the plan. */
  base: string;
}

export const PLANS: Plan[] = [
  { slug: "option-buying", name: "Option buying", trades: "Buys calls and puts.", base: "₹8 lakh" },
  { slug: "option-selling", name: "Option selling", trades: "Sells options, mostly spreads.", base: "₹16 lakh" },
  { slug: "stocks", name: "Stocks", trades: "Buys shares to hold for years.", base: "₹5 crore" },
  { slug: "swing", name: "Swing", trades: "Buys shares for days to weeks.", base: "₹36 lakh" },
];

export const ATTRIBUTION =
  "Published results of the underlying strategies at full allocation, before brokerage and slippage. Not customer returns.";
