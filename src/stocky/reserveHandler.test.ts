import { beforeEach, describe, expect, it } from "vitest";
import { GET, POST } from "../../app/api/stocky-signals/reserve/route";
import { createMemoryStore } from "./reserve";
import { handleReserve, resetRateLimit } from "./reserveHandler";

const good = { name: "Asha Rao", mobile: "9876543210", plan: "swing", term: 1, consent: true };
const req = (body: unknown, ip = "1.1.1.1") =>
  new Request("http://x/api", { method: "POST", headers: { "x-forwarded-for": ip }, body: typeof body === "string" ? body : JSON.stringify(body) });
const deps = () => ({ open: true, store: createMemoryStore(), now: () => 1000 });

beforeEach(resetRateLimit);

describe("reserve route", () => {
  it("returns 503 while closed (flag off, no store)", async () => {
    const res = await POST(req(good));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "Reservations are not open yet." });
    expect((await handleReserve(req(good), { ...deps(), store: null })).status).toBe(503);
    expect((await handleReserve(req(good), { ...deps(), open: false })).status).toBe(503);
  });
  it("returns 405 for other methods", async () => {
    expect((await GET()).status).toBe(405);
  });
  it("201 inserts and echoes nothing personal", async () => {
    const d = deps();
    const res = await handleReserve(req(good), d);
    expect(res.status).toBe(201);
    const text = await res.text();
    expect(text).not.toContain("Asha");
    expect(text).not.toContain("9876543210");
    expect(d.store.records[0].mobile).toBe("+919876543210");
  });
  it("400 on invalid and bad JSON, 413 when oversize, honeypot stores nothing", async () => {
    const d = deps();
    expect((await handleReserve(req({ ...good, mobile: "123" }), d)).status).toBe(400);
    expect((await handleReserve(req("{nope", "2.2.2.2"), d)).status).toBe(400);
    expect((await handleReserve(req({ ...good, name: "x".repeat(3000) }, "3.3.3.3"), d)).status).toBe(413);
    expect((await handleReserve(req({ ...good, website: "spam" }, "4.4.4.4"), d)).status).toBe(201);
    expect(d.store.records).toHaveLength(0);
  });
  it("429 after 5 requests a minute from one IP", async () => {
    const d = deps();
    for (let i = 0; i < 5; i++) expect((await handleReserve(req(good, "9.9.9.9"), d)).status).toBe(201);
    expect((await handleReserve(req(good, "9.9.9.9"), d)).status).toBe(429);
    expect((await handleReserve(req(good, "8.8.8.8"), d)).status).toBe(201);
  });
});
