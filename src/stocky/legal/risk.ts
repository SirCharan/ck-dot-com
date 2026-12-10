import { CONTACT, UPDATED, who, type LegalBuilder } from "./types";

export const risk: LegalBuilder = (ra) => ({
  title: "Risk Disclosure",
  updated: UPDATED,
  sections: [
    {
      heading: "Read this before you trade",
      paragraphs: [
        "Trading in derivatives and shares involves a high risk of loss. Derivatives can lose more than you expect, in a short time, and you can lose more than the money you first put in.",
        `${who(ra)} Registration does not guarantee returns.`,
      ],
    },
    {
      heading: "Calls are general",
      paragraphs: [
        "Calls are general and are not personalised advice. They arrive in a private Telegram channel. You place trades yourself, in your own broker account, and you are responsible for each order and its size.",
        "No stop loss or target is given. Deciding when to cut a loss is up to you.",
      ],
    },
    {
      heading: "Calls come after the fill",
      paragraphs: ["Each call reflects a trade on the founder's own account and is sent after that order fills. By the time you see it, the price may be different."],
    },
    {
      heading: "Results are not your results",
      paragraphs: [
        "Performance figures on the site are the strategy provider's published results at full allocation, before brokerage and slippage. They are not customer returns. Your results will differ because of costs, timing, order size and the prices you actually get.",
        "Past performance does not predict future results.",
      ],
    },
    {
      heading: "Practical risks",
      paragraphs: [
        "Messages can arrive late or not at all. Markets can gap. A strategy that worked for years can stop working. Trade only with money you can afford to lose, and speak to a registered adviser if you are unsure.",
        CONTACT,
      ],
    },
  ],
});
