import { describe, expect, it } from "vitest";
import { privacy, refunds, risk, terms, type LegalDoc } from ".";

const flat = (d: LegalDoc) => [d.title, ...d.sections.flatMap((s) => [s.heading, ...s.paragraphs])].join(" ");

const RA = { name: "Test Analyst", number: "INH000000000", validTill: "31 December 2030" };

describe("legal pages", () => {
  for (const [slug, build] of Object.entries({ terms, privacy, refunds, risk })) {
    it(`${slug}: names the RA, leaves no placeholder, no reservation or 7-day refund`, () => {
      const text = flat(build(RA));
      expect(text).toContain("INH000000000");
      expect(text).toContain("Test Analyst");
      expect(text).not.toMatch(/\[|\]|DRAFT|reserv|7-day|seven days/i);
    });
  }
  it("terms cover tiers, Topmate, Telegram, no refunds, after the fill, no stop or target", () => {
    const text = flat(terms(RA));
    for (const s of ["Equity at ₹299", "Option buying and selling at ₹699", "Full portfolio at ₹999", "Topmate", "Telegram", "not refunded", "after that order fills", "No stop loss or target", "strategy provider's published results"]) {
      expect(text).toContain(s);
    }
  });
});
