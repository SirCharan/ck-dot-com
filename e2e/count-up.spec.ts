import { expect, test } from "@playwright/test";

/**
 * Count-up figures must never show a false zero. Right after load, before any scrolling,
 * every figure's text equals the value the server rendered, on both pages that count up.
 */
const FIGURES = ".tr-fig dd.paper-mono, .ph-stat-val, [data-fig]";

for (const path of ["/track-record", "/"]) {
  test(`figures equal their server-rendered value right after load on ${path}`, async ({ page }) => {
    const html = await (await page.request.get(path)).text();
    await page.goto(path, { waitUntil: "load" });
    await page.waitForTimeout(300); // hydration and effects have run; no scroll yet
    const texts = await page.locator(FIGURES).evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
    expect(texts.length).toBeGreaterThan(0);
    for (const t of texts) {
      expect(t, "figure must not read as zero").not.toMatch(/^[^0-9]*0(\.0+)?[^0-9.]*$/);
      expect(html, `server HTML should contain "${t}"`).toContain(t);
    }
  });
}
