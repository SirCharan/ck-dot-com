import { expect, test } from "@playwright/test";

/**
 * Track-record guards.
 *
 * /dhan (where the ratios and the P&L calendar moved in a92c0d8):
 * 1. Ratios are un-gated: the "building / ratios unlock" placeholder is gone and the
 *    risk-adjusted ratio labels render.
 * 2. Clicking a trades-day cell opens that day's per-trade table below the calendar
 *    (the track-trades endpoint is mocked for determinism).
 *
 * /track-record (paper redesign): heading and as-of date, the curve is a keyboard slider
 * with a live readout, the monthly table and text alternative exist, no horizontal scroll
 * at phone width, and the exclusion note appears exactly when the all-trades figure does.
 */

const TRADES_FIXTURE = {
  ok: true,
  date: "MOCK",
  net: 1234.5,
  gross: 1256.25,
  charges: 21.75,
  trades: [
    { time: "2026-07-09 09:20:11", sym: "NIFTY 25000 CE", side: "BUY", qty: 75, price: 120.5, realized: 0, charges: 8.2 },
    { time: "2026-07-09 14:05:41", sym: "NIFTY 25000 CE", side: "SELL", qty: 75, price: 137.25, realized: 1256.25, charges: 13.55 },
  ],
};

test("ratios are un-gated on /dhan (no building placeholder)", async ({ page }) => {
  await page.goto("/dhan", { waitUntil: "networkidle" });
  await expect(page.getByText(/ratios unlock at/i)).toHaveCount(0);
  await expect(page.getByText(/Sharpe \(building\)/i)).toHaveCount(0);
  await expect(page.getByText("Sortino", { exact: true })).toBeVisible();
  await expect(page.getByText("Recovery factor", { exact: true })).toBeVisible();
});

test("clicking a trades-day on /dhan opens the per-trade table", async ({ page }) => {
  // Mock the per-day trades endpoint (backend not required for this UI test).
  await page.route("**/api/dhan/track-trades?*", async (route) => {
    await route.fulfill({ json: TRADES_FIXTURE });
  });

  await page.goto("/dhan", { waitUntil: "networkidle" });

  // The calendar is a month grid; trade-days are real buttons labelled with date and net P&L.
  const calendar = page.getByRole("table", { name: /\w+ \d{4}/ });
  await expect(calendar).toBeVisible();
  const cell = calendar.getByRole("button", { name: /net .*\. (Show|Hide) trades/ }).first();
  await expect(cell).toBeVisible();
  await cell.click();
  await expect(cell).toHaveAttribute("aria-pressed", "true");

  // The drill-down opens under the calendar with the mocked rows.
  await expect(page.getByRole("heading", { name: /Trades on/i })).toBeVisible();
  await expect(page.getByText("NIFTY 25000 CE").first()).toBeVisible();
  await expect(page.getByText(/Day total/i)).toBeVisible();
});

test("/track-record shows the record, a steppable curve and its text alternatives", async ({ page }) => {
  await page.goto("/track-record", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Real capital, in the open" })).toBeVisible();
  await expect(page.getByText(/The live record is as of \d{1,2} \w{3} \d{4}/)).toBeVisible();

  // Ratios and the calendar live on /dhan; this page links there.
  await expect(page.getByText("Sortino", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Day by day/i }).first()).toHaveAttribute("href", "/dhan");

  const slider = page.getByRole("slider").first();
  await slider.focus();
  const before = await slider.getAttribute("aria-valuetext");
  await slider.press("Home");
  await slider.press("ArrowRight");
  const after = await slider.getAttribute("aria-valuetext");
  expect(after).not.toEqual(before);
  await expect(page.locator(".tr-readout").first()).toContainText(/[+−]\d+\.\d%/);

  await expect(page.getByRole("heading", { name: "Month by month" })).toBeVisible();
  await expect(page.getByText("Daily values as a table")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Stocky, the AI run" })).toBeVisible();
  await expect(page.getByText(/not a SEBI-registered|not indicative of future results/i).first()).toBeVisible();
});

test("/track-record exclusion note appears together with the all-trades figure", async ({ page }) => {
  await page.goto("/track-record", { waitUntil: "networkidle" });
  const allTrades = await page.getByText("All trades, before charges", { exact: true }).count();
  const note = await page.getByText(/excludes .* discretionary/i).count();
  expect(note > 0).toBe(allTrades > 0);
});

test("/track-record has no horizontal scroll at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/track-record", { waitUntil: "networkidle" });
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(w).toBeLessThanOrEqual(390);
});
