import { CONTACT, UPDATED, who, type LegalBuilder } from "./types";

export const refunds: LegalBuilder = (ra) => ({
  title: "Refund Policy",
  updated: UPDATED,
  sections: [
    { heading: "No refunds", paragraphs: ["Memberships are billed monthly through Topmate. Payments are not refunded, in full or in part."] },
    {
      heading: "Cancel anytime",
      paragraphs: ["Cancel on Topmate whenever you like. Your membership will not renew, and you keep access to the tier's Telegram channel until the end of the month you paid for."],
    },
    { heading: "Questions", paragraphs: [CONTACT, who(ra)] },
  ],
});
