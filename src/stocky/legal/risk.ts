// DRAFT — not legal advice, not reviewed by a lawyer, must not be published until ck approves.
import type { LegalDoc } from "./types";

export const risk: LegalDoc = {
  title: "Risk Disclosure",
  updated: "DRAFT",
  sections: [
    {
      heading: "Read this before you trade",
      paragraphs: [
        "Trading in derivatives and shares involves a high risk of loss. Derivatives can lose more than you expect, in a short time, and you can lose more than the money you first put in.",
        "SEBI RA registration number: [SEBI RA registration number]. Registration does not guarantee returns.",
      ],
    },
    {
      heading: "Signals are general",
      paragraphs: [
        "Our signals are general and are not personalised advice. They are sent on Telegram. You place trades yourself, in your own broker account, and you are responsible for each order, its size and its stop.",
      ],
    },
    {
      heading: "Results are not your results",
      paragraphs: [
        "Results shown are the published results of the underlying strategies at full allocation, before brokerage and slippage. They are not customer returns. Your results will differ because of costs, timing, order size and the prices you actually get.",
        "Past performance does not predict future results.",
      ],
    },
    {
      heading: "Practical risks",
      paragraphs: [
        "Messages can arrive late or not at all. Markets can gap past a stop. A strategy that worked for years can stop working. Trade only with money you can afford to lose, and speak to a registered adviser if you are unsure.",
      ],
    },
  ],
};
