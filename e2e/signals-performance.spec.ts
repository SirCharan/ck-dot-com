import { expect, test } from "@playwright/test";

const TABS = ["My portfolio", "Option buying", "Option selling", "Crypto"];

test("each tab renders from its URL; default is My portfolio; noindex; one h1", async ({ page }) => {
  await page.goto("/signals/performance", { waitUntil: "networkidle" });
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /charandeepkapoor\.com\/signals\/performance$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator(".sg-ptab")).toHaveText(TABS);
  await expect(page.locator(".sg-ptab[aria-current=page]")).toHaveText("My portfolio");
  await expect(page.locator("header .sg-nav a[aria-current=page]")).toHaveText("Performance");
  for (const [slug, name] of [["my-portfolio", "My portfolio"], ["option-buying", "Option buying"], ["option-selling", "Option selling"], ["crypto", "Crypto"]]) {
    await page.goto(`/signals/performance?plan=${slug}`, { waitUntil: "networkidle" });
    await expect(page.locator(".sg-ptab[aria-current=page]")).toHaveText(name);
    await expect(page.locator(".sx-tiles dt")).toHaveText(["Return", "Max drawdown", "Win days", "Positive months"]);
    await expect(page.locator("[data-testid=more-stats] dt")).toContainText(["Start date", "Current drawdown", "Best month", "Worst month", "Average month", "Longest winning streak", "Longest losing streak"]);
    await expect(page.locator(".sx-grid table")).toHaveCount(1);
  }
  await page.goto("/signals/performance?plan=nonsense", { waitUntil: "networkidle" });
  await expect(page.locator(".sg-ptab[aria-current=page]")).toHaveText("My portfolio");
});

test("option buying: basis line, trade stats, trade table with paging and sorting", async ({ page }) => {
  await page.goto("/signals/performance?plan=option-buying", { waitUntil: "networkidle" });
  await expect(page.locator(".sg-basis")).toHaveText("Published results of the underlying strategies at full allocation, before brokerage and slippage. Not customer returns.");
  await expect(page.locator("[data-testid=trade-stats] dt")).toContainText(["Trades", "Win rate", "Average win", "Average loss", "Profit factor"]);
  await expect(page.locator("[data-testid=trade-basis]")).toContainText("No rows flagged as backtest");
  const rows = page.locator(".sg-log tbody tr");
  await expect(rows).toHaveCount(25);
  await expect(page.locator(".sg-log thead th")).toHaveText(["Date", "Instrument", "Side", "Entry", "Exit", "Result"]);
  const first = await rows.first().locator("td").first().innerText();
  const last = await rows.last().locator("td").first().innerText();
  expect(first >= last).toBe(true);
  await page.getByRole("button", { name: /^Show 25 more/ }).click();
  await expect(rows).toHaveCount(50);
  await expect(page.getByText("Showing 50 of 967")).toBeVisible();
  await page.getByRole("button", { name: /^Sorted by date/ }).click();
  await expect(rows).toHaveCount(25);
  const a = await rows.first().locator("td").first().innerText();
  const b = await rows.last().locator("td").first().innerText();
  expect(a <= b).toBe(true);
  expect(await page.locator("main").innerText()).not.toMatch(/\blive\b|verified|guarantee/i);
  await expect(page.locator(".sg-risk")).toHaveText("Past results do not predict future results. Options can lose the full premium.");
});

test("option selling: simulated rows are excluded and the count is stated", async ({ page }) => {
  await page.goto("/signals/performance?plan=option-selling", { waitUntil: "networkidle" });
  await expect(page.locator("[data-testid=trade-basis]")).toContainText("26 rows the provider flags as backtest");
  await expect(page.locator(".sg-log tbody tr").first()).toContainText("SPREAD");
});

test("my portfolio: left-out trades are listed and marked, the with and without note stays under the chart", async ({ page }) => {
  await page.goto("/signals/performance?plan=my-portfolio", { waitUntil: "networkidle" });
  const note = page.getByTestId("myport-note");
  await expect(note).toContainText("3 trades are left out");
  await expect(note).toContainText("With every trade counted the return is");
  expect(await note.evaluate((n) => n.closest(".sg-perf-chart") !== null)).toBe(true);
  await expect(page.getByTestId("trade-basis")).toContainText("not in the curve above");
  // page through until the marked rows show up
  const flagged = page.locator(".sg-log-tag");
  for (let i = 0; i < 4 && (await flagged.count()) === 0; i++) await page.getByRole("button", { name: /^Show \d+ more/ }).click();
  await expect(flagged.first()).toHaveText("Not in the curve above");
  expect(await page.locator(".sg-log-tag").count()).toBeGreaterThanOrEqual(1);
  expect(await page.locator("main").innerText()).not.toMatch(/\blive\b|verified|guarantee/i);
});

test("crypto: stats only, trade log points to drishtisignals.in", async ({ page }) => {
  await page.goto("/signals/performance?plan=crypto", { waitUntil: "networkidle" });
  await expect(page.locator(".sg-log")).toHaveCount(0);
  await expect(page.locator("[data-testid=trade-stats]")).toHaveCount(0);
  await expect(page.getByTestId("trade-basis")).toHaveText("Trade log for crypto is on drishtisignals.in.");
  await expect(page.getByTestId("trade-basis").locator("a")).toHaveAttribute("href", "https://drishtisignals.in");
});

test("390px: no sideways scroll on any tab, trade rows become cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const slug of ["my-portfolio", "option-buying", "option-selling", "crypto"]) {
    await page.goto(`/signals/performance?plan=${slug}`, { waitUntil: "networkidle" });
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    expect(fits, slug).toBe(true);
  }
  await page.goto("/signals/performance?plan=option-buying", { waitUntil: "networkidle" });
  expect(await page.locator(".sg-log tbody tr").first().evaluate((e) => getComputedStyle(e).display)).toBe("grid"); // a compact card: date and result, instrument, then side, entry, exit
});

test("home: four plan cards open their tab; the chart and tabs live here, not on /signals", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  await page.locator("#performance a.sg-pcard", { hasText: "Option selling" }).click();
  await expect(page).toHaveURL(/\/signals\/performance\?plan=option-selling$/);
  await expect(page.locator(".sg-ptab[aria-current=page]")).toHaveText("Option selling");
  await expect(page.locator(".sg-perfpage svg").first()).toBeVisible();
  await page.goto("/signals/performance", { waitUntil: "networkidle" });
  await expect(page.getByTestId("myport-note")).toBeVisible();
});
