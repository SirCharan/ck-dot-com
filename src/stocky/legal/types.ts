export interface LegalDoc {
  title: string;
  updated: "DRAFT";
  sections: { heading: string; paragraphs: string[] }[];
}
