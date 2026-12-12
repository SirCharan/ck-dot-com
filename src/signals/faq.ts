import { FAQ_ITEMS } from "@/stocky/components/Faq";

const LOSS_Q = "Can I lose more than I put in?";

/** The /stocky-signals questions, with the loss answer limited to the option plans /signals sells. */
export const SIGNALS_FAQ = FAQ_ITEMS.map((it) =>
  it.q === LOSS_Q ? { ...it, a: "Yes, with option selling. A sold option can lose far more than the premium collected. A bought option can go to zero." } : it,
);
