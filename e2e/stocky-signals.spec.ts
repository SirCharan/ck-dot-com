import { expect, test } from "@playwright/test";

/**
 * /stocky-signals: a "back soon" page for a paused service, with four plan pages that each
 * carry one combined record. No provider or strategy name may reach the page, and nothing may
 * scroll sideways on a phone.
 */

const SLUGS = ["option-buying", "option-selling", "stocks", "swing"];
const PAGES = ["/stocky-signals", ...SLUGS.map((s) => `/stocky-signals/${s}`)];
const NAMES = [
  "Burst RR", "SkewHunter", "IV-Imbalance", "Zen Credit", "Convex Credit", "Vega-Shift", "Delta-Rotation",
  "Entropy-Managed", "Momentum Shield", "Value Guard", "Quality Leaders", "Earnings Growth Momentum",
  "BTST", "Stratzy Fund", "NIFTY Champions", "Stocks Select", "NIFTY Bellwether",
];
const ATTRIBUTION =
  "Published results of the underlying strategies at full allocation, before brokerage and slippage. Not customer returns.";

test("renders the heading, the back-soon statement and the attribution once", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Stocky Signals" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByText(/back soon/i)).toHaveCount(1);
  await expect(page.getByText(ATTRIBUTION, { exact: true })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /Built and run by Charandeep Kapoor/ })).toHaveAttribute("href", "/track-record");
});

test("the four plan cards link to the four plan pages", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const hrefs = await page.locator("main ul.ss-plans a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual(SLUGS.map((s) => `/stocky-signals/${s}`));
});

for (const slug of SLUGS) {
  test(`${slug} page shows four tiles, range toggles, a monthly grid and a daily log`, async ({ page }) => {
    await page.goto(`/stocky-signals/${slug}`, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    for (const label of ["Return", "Max drawdown", "Win days", "Positive months"]) {
      await expect(page.locator("main .tr-figs dt", { hasText: new RegExp(`^${label}$`) })).toBeVisible();
    }
    await expect(page.locator("main .tr-figs dd.paper-mono").filter({ hasText: /\d+ of \d+/ })).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Show all history" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(ATTRIBUTION, { exact: true })).toHaveCount(1);
    await expect(page.getByRole("region", { name: /Monthly returns in percent/ })).toBeVisible();
    await expect(page.getByRole("region", { name: /Latest daily results/ }).locator("tbody tr")).toHaveCount(30);
    await expect(page.getByRole("link", { name: /Stocky Signals/ }).first()).toHaveAttribute("href", "/stocky-signals");
  });
}

test("a range toggle presses and rebases the curve to 0", async ({ page }) => {
  await page.goto("/stocky-signals/stocks", { waitUntil: "networkidle" });
  const three = page.getByRole("button", { name: "Show 3 months" });
  await three.click();
  await expect(three).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Show all history" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("slider").first()).toHaveAttribute("aria-valuemin", "0");
});

test("the daily log opens to the full history", async ({ page }) => {
  await page.goto("/stocky-signals/swing", { waitUntil: "networkidle" });
  const more = page.locator("details.tr-data");
  await more.locator("summary").click();
  expect(await more.locator("tbody tr").count()).toBeGreaterThan(100);
});

test("/all-three redirects to the main page", async ({ page }) => {
  await page.goto("/stocky-signals/all-three", { waitUntil: "networkidle" });
  expect(new URL(page.url()).pathname).toBe("/stocky-signals");
});

test("no provider or strategy name appears in any of the five pages", async ({ request }) => {
  for (const path of PAGES) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const html = (await res.text()).toLowerCase();
    expect(html, path).not.toContain("stratzy");
    for (const n of NAMES) expect(html, `${path}: ${n}`).not.toContain(n.toLowerCase());
    expect(html, path).not.toMatch(/\b(live|verified)\b[^<]{0,40}(figure|result|return)/);
  }
});

for (const path of PAGES) {
  test(`${path} has no horizontal scroll at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path, { waitUntil: "networkidle" });
    const [scrollW, innerW] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(scrollW).toBeLessThanOrEqual(innerW);
  });
}

test("shows no Telegram button while the link constant is empty", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await expect(page.locator("main a[href*='t.me']")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /telegram/i })).toHaveCount(0);
});

test("is linked from the work index", async ({ page }) => {
  await page.goto("/work", { waitUntil: "networkidle" });
  await expect(page.locator("a[href='/stocky-signals']")).toHaveCount(1);
});

test("the home page links to Stocky Signals once", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("#work a[href='/stocky-signals']")).toHaveCount(1);
});
