import { expect, test } from "@playwright/test";

/** /signals: hero-only page. One h1, four rotating logos, noindex, no sideways scroll on a phone. */

test("hero: one h1, four logos, CTA, noindex", async ({ page }) => {
  const res = await page.goto("/signals", { waitUntil: "networkidle" });
  expect(res?.status()).toBe(200);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText("Trade smarter.");
  await expect(h1).toContainText("best AI agents.");
  await expect(page.locator(".sg-slot .sg-logo")).toHaveCount(4);
  await expect(page.locator("main a.sg-cta")).toHaveAttribute("href", "/stocky-signals#reserve");
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
});

test("375px: nothing scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(fits).toBe(true);
});

test("reduced motion: one logo visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const opacities = await page.locator(".sg-slot .sg-logo").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacities.filter((o) => o === "1")).toHaveLength(1);
});

test("reviews: five cards in order, opening-soon block, no tryjuice", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.locator("#reviews .sg-review")).toHaveCount(5);
  await expect(page.locator("#reviews .sg-rname")).toHaveText(["Nikhil", "Anshul", "Aman", "Jyot Singh", "Nikhil"]);
  const open = page.locator("#opening-soon");
  await expect(open.getByRole("heading", { level: 2 })).toHaveText("Reserve your spot before we go live");
  await expect(open.locator("a[href='/stocky-signals#reserve']")).toHaveCount(1);
  await expect(open.locator(".sg-note")).toContainText("No payment until we launch");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(await page.content()).not.toContain("tryjuice");
});

test("flow diagram: six labels in order, aria-label, no old card in the hero", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  const flow = page.locator(".sg-flow");
  await expect(flow).toHaveAttribute("aria-label", "News, research, option data, quant analysis, fundamental analysis and chart technical analysis flow into Claude, which sends a buy or sell signal to you");
  await expect(flow.locator(".sg-tile-label")).toHaveText(["News", "Research", "Option data", "Quant analysis", "Fundamental analysis", "Chart technical analysis", "You"]);
  const hero = await page.locator("section.sg-hero").innerText();
  expect(hero).not.toContain("RELIANCE");
  expect(hero.toUpperCase()).not.toContain("SAMPLE");
});
