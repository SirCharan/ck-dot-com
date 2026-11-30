import { expect, test } from "@playwright/test";

/**
 * /stocky-signals guards: a "back soon" page for a paused service. Plan pages carry
 * Stratzy's published curve (not the stocks plan). It shows no Telegram button while
 * STOCKY_SIGNALS_TELEGRAM_URL is empty, and must not scroll sideways on a phone.
 */

test("renders the heading and the back-soon statement", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Stocky Signals" })).toBeVisible();
  await expect(page.getByText(/back soon/i).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /Built and run by Charandeep Kapoor/ })).toHaveAttribute("href", "/track-record");
});

test("the four plan cards link to the four plan pages", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const hrefs = await page.locator("main ul.ss-plans a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual([
    "/stocky-signals/option-buying",
    "/stocky-signals/option-selling",
    "/stocky-signals/stocks",
    "/stocky-signals/all-three",
  ]);
});

test("option buying page shows the five rows and a figure", async ({ page }) => {
  await page.goto("/stocky-signals/option-buying", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  for (const label of ["Trades", "Holding", "Signals", "You need", "Main risk"]) {
    await expect(page.locator("main dt", { hasText: new RegExp(`^${label}$`) })).toBeVisible();
  }
  await expect(page.locator("main figure").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Stocky Signals/ }).first()).toHaveAttribute("href", "/stocky-signals");
});

test("stocks page shows no figure", async ({ page }) => {
  await page.goto("/stocky-signals/stocks", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Stocks" })).toBeVisible();
  await expect(page.locator("main figure")).toHaveCount(0);
});

test("a plan page has no horizontal scroll at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/stocky-signals/option-buying", { waitUntil: "networkidle" });
  const [scrollW, innerW] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(scrollW).toBeLessThanOrEqual(innerW);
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
