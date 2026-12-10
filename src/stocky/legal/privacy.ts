import { CONTACT, UPDATED, who, type LegalBuilder } from "./types";

export const privacy: LegalBuilder = (ra) => ({
  title: "Privacy Policy",
  updated: UPDATED,
  sections: [
    { heading: "Who is responsible", paragraphs: [`${who(ra)} ${ra.name} is responsible for your data.`] },
    {
      heading: "What we collect",
      paragraphs: [
        "Topmate handles sign-up and payment. We receive what Topmate shares with us about your membership, such as your name, contact details and which tier you joined. Telegram shows us your Telegram name as a member of the channel. We do not see your card or bank details.",
      ],
    },
    { heading: "Why we collect it", paragraphs: ["We use these details to give you access to your tier's channel and to send service messages. We do not use them for anything else."] },
    {
      heading: "Sharing and selling",
      paragraphs: ["We do not sell your data. We share it only with the providers that run the service for us, such as Topmate and Telegram, and where the law requires it."],
    },
    {
      heading: "How long we keep it, and deleting it",
      paragraphs: ["We keep your details while your membership is active and as long as the law requires after that. Ask us to delete them at any time.", CONTACT],
    },
  ],
});
