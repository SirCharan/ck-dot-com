import { describe, expect, it } from "vitest";
import { createMemoryStore, getStore, validateReservation } from "./reserve";

const good = { name: "Asha Rao", mobile: "9876543210", plan: "stocks", term: 3, consent: true };

describe("validateReservation", () => {
  it("accepts a valid input and normalises the mobile", () => {
    for (const mobile of ["9876543210", "+91 98765 43210", "919876543210", "09876543210", "98765-43210"]) {
      const r = validateReservation({ ...good, mobile });
      expect(r.ok && r.value.mobile).toBe("+919876543210");
    }
  });
  it("accepts Indian scripts, apostrophes and all-four", () => {
    expect(validateReservation({ ...good, name: "आशा राव", plan: "all-four", term: 12 }).ok).toBe(true);
    expect(validateReservation({ ...good, name: "  D'Souza-Mary  Jr. " })).toMatchObject({ ok: true, value: { name: "D'Souza-Mary Jr." } });
  });
  it("rejects bad fields", () => {
    const bad = (patch: object) => {
      const r = validateReservation({ ...good, ...patch });
      return r.ok ? {} : r.errors;
    };
    expect(bad({ name: "A" })).toHaveProperty("name");
    expect(bad({ name: "x".repeat(81) })).toHaveProperty("name");
    expect(bad({ name: "Bob 123" })).toHaveProperty("name");
    expect(bad({ mobile: "5876543210" })).toHaveProperty("mobile");
    expect(bad({ mobile: "987654321" })).toHaveProperty("mobile");
    expect(bad({ plan: "gold" })).toHaveProperty("plan");
    expect(bad({ term: 6 })).toHaveProperty("term");
    expect(bad({ consent: "yes" })).toHaveProperty("consent");
    expect(validateReservation(null).ok).toBe(false);
  });
  it("rejects a filled honeypot", () => {
    const r = validateReservation({ ...good, website: "http://spam.example" });
    expect(!r.ok && r.errors.website).toBeTruthy();
    expect(validateReservation({ ...good, website: "" }).ok).toBe(true);
  });
});

describe("stores", () => {
  it("has no real store configured", () => expect(getStore()).toBeNull());
  it("memory stub records inserts", async () => {
    const s = createMemoryStore();
    await s.insert({ ...(validateReservation(good) as { value: never }).value, createdAt: "t" });
    expect(s.records).toHaveLength(1);
  });
});
