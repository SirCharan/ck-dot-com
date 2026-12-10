import { TIERS, tierPlans } from "../config";
import { formatINR } from "../pricing";
import { CONTACT, UPDATED, who, type LegalBuilder } from "./types";

const tiers = TIERS.map((t) => `${t.name} at ${formatINR(t.priceMonthly)} a month (${tierPlans(t).map((p) => p.name.toLowerCase()).join(", ")})`).join("; ");

export const terms: LegalBuilder = (ra) => ({
  title: "Terms of Service",
  updated: UPDATED,
  sections: [
    { heading: "Who we are", paragraphs: [who(ra), "Registration with SEBI does not guarantee returns or the performance of any call."] },
    {
      heading: "What the service is",
      paragraphs: [
        "Stocky Signals sends trade calls as messages in a private Telegram channel. Each call reflects a trade placed on the founder's own account and is sent after that order fills, so it can arrive after the price has moved.",
        "A call gives the instrument, the side, the price and the time, for entries, exits and hedges. No stop loss or target is given.",
        "The calls are general. They are not personalised advice and do not take your goals, income or risk tolerance into account. You place any trade yourself, in your own broker account. We do not trade for you, hold your money or have access to your broker account.",
      ],
    },
    {
      heading: "Tiers and billing",
      paragraphs: [
        `There are three tiers: ${tiers}.`,
        "Some strategies in a tier may not be running on the founder's account yet. The pricing page shows which ones are sending calls today. Calls for the others start when they run on the account.",
        "Memberships are billed monthly through Topmate, which handles payment and gives you access to the tier's Telegram channel.",
      ],
    },
    {
      heading: "Cancelling and refunds",
      paragraphs: ["You can cancel anytime on Topmate. Access runs to the end of the month you paid for. Payments are not refunded. See the Refund Policy."],
    },
    {
      heading: "Results shown on the site",
      paragraphs: [
        "Performance figures on the site are the strategy provider's published results at full allocation, before brokerage and slippage. They are not the founder's results or customer returns. Past performance does not predict future results.",
      ],
    },
    {
      heading: "Your responsibilities",
      paragraphs: ["You decide whether to act on a call, and how much to risk. Only trade with money you can afford to lose. Do not share or resell the calls."],
    },
    {
      heading: "Limits on our liability",
      paragraphs: [
        "Trading in derivatives and shares can lose money, sometimes more than you expect. To the extent the law allows, we are not liable for trading losses, delayed or missed messages, or outages of Telegram, Topmate or your broker.",
      ],
    },
    {
      heading: "Changes, complaints and law",
      paragraphs: [
        "We may update these terms and will post the new version here before it applies to a new billing month.",
        CONTACT,
        "These terms are governed by the laws of India.",
      ],
    },
  ],
});
