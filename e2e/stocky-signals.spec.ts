import { expect, test } from "@playwright/test";

/**
 * /stocky-signals guards: a "back soon" page for a paused service. It must stay free of any
 * performance figure, show no Telegram button while STOCKY_SIGNALS_TELEGRAM_URL is empty,
 * and not scroll sideways on a phone.
 */

test("renders the heading and the back-soon statement", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Stocky Signals" })).toBeVisible();
  await expect(page.getByText(/back soon/i).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /Built and run by Charandeep Kapoor/ })).toHaveAttribute("href", "/track-record");
});

test("has no results chart and no percentage figure in the main content", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const main = page.locator("main");
  await expect(main.locator("canvas, [role='img'], figure, table")).toHaveCount(0);
  await expect(main.locator("[class*='chart' i], [data-chart]")).toHaveCount(0);
  const text = (await main.innerText()) ?? "";
  expect(text).not.toMatch(/%/);
  expect(text).not.toMatch(/[₹$]/);
  expect(text).not.toMatch(/\d/);
});

test("shows no Telegram button while the link constant is empty", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await expect(page.locator("main a[href*='t.me']")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /telegram/i })).toHaveCount(0);
  await expect(page.locator("main").getByRole("button")).toHaveCount(0);
});

test("has no horizontal scroll at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const [scrollW, innerW] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(scrollW).toBeLessThanOrEqual(innerW);
});

test("is linked from the work index", async ({ page }) => {
  await page.goto("/work", { waitUntil: "networkidle" });
  await expect(page.locator("a[href='/stocky-signals']")).toHaveCount(1);
});
