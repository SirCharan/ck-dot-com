import type { RegistrationInfo } from "../config";

export interface LegalDoc {
  title: string;
  updated: string;
  sections: { heading: string; paragraphs: string[] }[];
}

/** Every legal page names the registered analyst, so each one is built from the RA details. */
export type LegalBuilder = (ra: RegistrationInfo) => LegalDoc;

export const UPDATED = "10 December 2026";

export const who = (ra: RegistrationInfo) =>
  `Stocky Signals is run by ${ra.name}, a SEBI-registered Research Analyst, registration number ${ra.number}, valid till ${ra.validTill}.`;

export const CONTACT =
  "Message us through Topmate, where you joined. If you are not satisfied with our reply, you can complain to SEBI on its SCORES portal at scores.sebi.gov.in.";
