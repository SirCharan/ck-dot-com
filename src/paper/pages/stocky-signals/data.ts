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
  { label: "My account", line: "Third-party algorithmic option strategies run on my own trading account.", x: 6, y: 62 },
  { label: "The copier", line: "My copier reads their trades, filters them and sizes them.", x: 206, y: 36 },
  { label: "Risk checks", line: "A loss limit, smaller size when margin is short, and a stop when it cannot see.", x: 406, y: 68 },
  { label: "Telegram signal", line: "Each trade it makes becomes a plain signal message.", x: 606, y: 38 },
  { label: "You trade", line: "You place the trade yourself, in your own broker account.", x: 806, y: 62 },
];

export interface Plan {
  slug: string;
  name: string;
  summary: string;
  trades: string;
  holding: string;
  cadence: string;
  need: string;
  risk: string;
}

export const PLANS: Plan[] = [
  {
    slug: "option-buying",
    name: "Option buying",
    summary: "Buying calls and puts.",
    trades: "Buying calls and puts, one position at a time.",
    holding: "Short: from within a day to a few days.",
    cadence: "Irregular. Some weeks are busy and some are quiet.",
    need: "An account enabled for futures and options, and cash for the premium. The most you can lose on a trade is the premium you paid.",
    risk: "You can lose the whole premium, and time decay works against you every day you hold.",
  },
  {
    slug: "option-selling",
    name: "Option selling",
    summary: "Selling options.",
    trades: "Selling options, often as spreads.",
    holding: "From within a day to a few days.",
    cadence: "Frequent. Most trading days can bring something.",
    need: "An account enabled for futures and options, and real margin to hold short options. Brokers can raise margin requirements at short notice.",
    risk: "A loss can be far larger than the premium you collect, and one bad day can undo many good ones.",
  },
  {
    slug: "stocks",
    name: "Stocks",
    summary: "Long-term holdings.",
    trades: "Buying shares to hold for the long term.",
    holding: "Months to years.",
    cadence: "A handful of signals a month. Not daily calls.",
    need: "A demat account and the cash to buy the shares outright. These are delivery holdings, with no leverage.",
    risk: "Share prices can fall and stay down for a long time, and a long-term holding can sit at a loss for years.",
  },
  {
    slug: "all-three",
    name: "All three",
    summary: "The combination.",
    trades: "The three plans above, together.",
    holding: "Each part keeps its own holding period.",
    cadence: "The three cadences added up.",
    need: "Everything above at once: a futures and options account, margin for short options, premium cash and delivery cash.",
    risk: "You carry all three risks at the same time, and the position sizes add up. Check your margin against the whole set, not one plan.",
  },
];

export interface Guard {
  title: string;
  body: string;
}

export const GUARDS: Guard[] = [
  {
    title: "It stops when it is blind",
    body: "If the broker token expires or the account cannot be read, the copier places nothing and sends me an alert. It does not guess.",
  },
  {
    title: "A kill switch",
    body: "If the day's loss reaches its limit, the copier closes every position it copied and blocks new entries until the next day. It depends on live prices being available.",
  },
  {
    title: "Smaller when margin is short",
    body: "If the broker rejects an order for lack of margin, the copier retries at a smaller size instead of forcing the original one through.",
  },
  {
    title: "Protective leg first",
    body: "On a spread, the copier buys the protective long leg before it sells the short. If the protective leg fails, it alerts me that the position is unhedged.",
  },
  {
    title: "A pause button",
    body: "I can pause and resume it from a Telegram console. While it is paused in market hours it keeps raising an alert, so it cannot sit idle unnoticed.",
  },
];

export const LIMITS: string[] = [
  "Signals are general. They are not advice tailored to you, your money or your goals.",
  "Trading derivatives can lose more than you expect, and most retail futures and options traders lose money.",
  "Your results will differ from the signals. Timing, slippage, charges and the size you trade all move them.",
  "The option strategies are third-party. I did not write them, and I cannot promise how they will behave.",
  "The risk layer is a set of guardrails, not a guarantee. It reduces some risks and removes none.",
  "Nothing is on sale. When Stocky Signals returns, I intend it to be through a SEBI‑registered research analyst.",
];
