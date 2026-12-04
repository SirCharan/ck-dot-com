import { expect, test } from "@playwright/test";
import { BUNDLE, PLANS, TERMS } from "../src/stocky/config";
import { formatINR, priceFor } from "../src/stocky/pricing";

/**
 * /stocky-signals: a standalone product site pre-selling four plans while signups are closed.
 * No provider or strategy name, no "live/verified" figures, no SEBI text, no legal links, no
 * Telegram link and no form inputs may reach the HTML; nothing may scroll sideways on a phone.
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
const SECTIONS = ["plans", "performance", "pricing", "compare", "calculator", "how", "faq", "founder", "reserve"];
const TERM_BUTTON: Record<number, RegExp> = { 1: /^Monthly$/, 3: /^Quarterly/, 12: /^Yearly/ };

test("main page: sections in order, one h1, nav anchors and Opening soon", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const ids = await page.locator("main section[id]").evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(SECTIONS);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  for (const id of ["plans", "performance", "pricing", "faq"]) {
    await expect(page.locator(`header nav a[href='/stocky-signals#${id}']`)).toHaveCount(1);
  }
  await expect(page.getByRole("button", { name: "Opening soon" })).toBeDisabled();
  await expect(page.getByText("Reserve a plan as a founding member; pay nothing until signals start.")).toBeVisible();
  await expect(page.locator("footer a[href='/']")).toHaveText("by Charandeep Kapoor");
  await expect(page.locator("footer a[href='/track-record']")).toHaveCount(1);
});

test("the plan table links to the four plan pages in order", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const hrefs = await page.locator("#plans a.sx-row").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual(SLUGS.map((s) => `/stocky-signals/${s}`));
  await expect(page.locator("#plans a.sx-row").first()).toHaveAttribute("data-cursor", "View");
});

test("pricing matches priceFor for every term, and the toggle updates it", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const pricing = page.locator("#pricing");
  for (const t of TERMS) {
    const btn = pricing.getByRole("button", { name: TERM_BUTTON[t.months] });
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    for (const item of [...PLANS, BUNDLE]) {
      const card = pricing.locator(`[data-plan='${item.slug}']`);
      const p = priceFor(item, t.months);
      await expect(card.locator(".sx-price-num")).toHaveText(formatINR(p.perMonth));
      if (t.months > 1) {
        await expect(card.locator(".sx-price-billed")).toContainText(formatINR(p.total));
        await expect(card.locator(".sx-price-saved")).toHaveText(`You save ${formatINR(p.saved)}`);
      }
    }
  }
});

test("the capital calculator names covered plans and the shortfall", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const input = page.locator("#sx-capital");
  await expect(input).toHaveAttribute("inputmode", "numeric");
  const out = page.locator("#sx-calc-out");
  const covered = () => page.locator("#calculator li[data-covered='yes']").count();

  await input.fill("9999");
  await expect(input).toHaveValue("9,999");
  await expect(out).toContainText("below the minimum for every plan");
  await expect(out).toContainText("Add ₹1 to reach ₹10,000");
  expect(await covered()).toBe(0);

  await page.getByRole("button", { name: "₹10,000" }).click();
  await expect(out).toContainText("₹10,000 covers Option buying, Stocks and Swing.");
  await expect(out).toContainText("Add ₹40,000 to reach ₹50,000");
  expect(await covered()).toBe(3);

  await page.getByRole("button", { name: "₹50,000" }).click();
  await expect(out).toContainText("Add ₹50,000 to reach ₹1,00,000");
  expect(await covered()).toBe(4);

  await page.getByRole("button", { name: "₹1,00,000" }).click();
  await expect(out).toContainText("₹1,00,000 covers every plan, and all four together.");
  expect(await covered()).toBe(5);
});

test("the performance tabs switch plans", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const tab = page.getByRole("tab", { name: "Stocks" });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "sx-tab-stocks");
  await expect(page.locator("#performance .sx-tile").first()).toContainText("since Dec 2020");
});

for (const slug of SLUGS) {
  test(`${slug} page: key facts, four tiles, range toggles, monthly grid and daily log`, async ({ page }) => {
    await page.goto(`/stocky-signals/${slug}`, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    for (const k of ["Trades", "Holding", "Signals", "Minimum capital"]) {
      await expect(page.locator(".sx-facts dt", { hasText: new RegExp(`^${k}$`) })).toBeVisible();
    }
    for (const label of ["Return", "Max drawdown", "Win days", "Positive months"]) {
      await expect(page.locator(".sx-plan-main .sx-tiles dt", { hasText: new RegExp(`^${label}$`) })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: "Show all history" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("region", { name: /Monthly returns in percent/ })).toBeVisible();
    await expect(page.getByRole("region", { name: /Latest daily results/ }).locator("tbody tr")).toHaveCount(30);
    await expect(page.locator(".sx-crumb a")).toHaveAttribute("href", "/stocky-signals#plans");
    const others = await page.locator(".sx-rows a.sx-row").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    expect(others).toEqual(SLUGS.filter((s) => s !== slug).map((s) => `/stocky-signals/${s}`));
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

test("the daily log opens to the full history; stocks keeps its 250-row cap", async ({ page }) => {
  await page.goto("/stocky-signals/swing", { waitUntil: "networkidle" });
  const more = page.locator("details.tr-data");
  await more.locator("summary").click();
  expect(await more.locator("tbody tr").count()).toBeGreaterThan(100);
  await page.goto("/stocky-signals/stocks", { waitUntil: "networkidle" });
  await expect(page.locator("details.tr-data summary")).toHaveText("Show all 250 days");
});

test("plan page side card toggles the term on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/stocky-signals/option-selling", { waitUntil: "networkidle" });
  const card = page.locator(".sx-plan-aside");
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: /^Yearly/ }).click();
  await expect(card.locator(".sx-price-num")).toHaveText(formatINR(priceFor(PLANS[1], 12).perMonth));
  await expect(page.locator(".sx-bar")).toBeHidden();
});

test("phone bottom bar shows, then hides at the footer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/stocky-signals/option-buying", { waitUntil: "networkidle" });
  const bar = page.locator(".sx-bar");
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAttribute("data-hidden", "false");
  await expect(bar).toContainText(formatINR(PLANS[0].priceMonthly));
  await page.locator("#sx-footer").scrollIntoViewIfNeeded();
  await expect(bar).toHaveAttribute("data-hidden", "true");
  await expect(bar).not.toBeInViewport();
});

test("attribution appears exactly once on every page, and no visible copy uses an em dash", async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.getByText(ATTRIBUTION, { exact: true }), path).toHaveCount(1);
    expect(await page.locator(".sx").innerText(), path).not.toContain("—");
  }
});

test("raw HTML of the five pages carries none of the banned content", async ({ request }) => {
  for (const path of PAGES) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const raw = await res.text();
    const html = raw.toLowerCase();
    expect(html, path).not.toContain("stratzy");
    for (const n of NAMES) expect(html, `${path}: ${n}`).not.toContain(n.toLowerCase());
    expect(html, path).not.toMatch(/\b(live|verified)\b[^<]{0,40}(figure|result|return)/);
    expect(raw, path).not.toContain("SEBI");
    expect(html, path).not.toContain("/stocky-signals/legal");
    // The root layout's person JSON-LD lists the owner's personal Telegram profile (also echoed in the RSC payload).
    // That is the only t.me allowed: no product Telegram link while TELEGRAM_URL is empty.
    expect(html.replaceAll("t.me/charandeep_kapoor", ""), path).not.toContain("t.me");
    expect(html, path).not.toMatch(/<input[^>]*name="mobile"/);
  }
});

test("legal drafts 404 and the reserve API is closed", async ({ request }) => {
  expect((await request.get("/stocky-signals/legal/terms")).status()).toBe(404);
  const res = await request.post("/api/stocky-signals/reserve", {
    data: { name: "Test Person", mobile: "9876543210", plan: "swing", term: 1, consent: true, website: "" },
  });
  expect(res.status()).toBe(503);
});

for (const path of PAGES) {
  test(`${path} has no horizontal scroll or clipped content at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path, { waitUntil: "networkidle" });
    const [scrollW, innerW] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(scrollW).toBeLessThanOrEqual(innerW);
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll(".sx-main *")]
        .filter((e) => !e.closest(".sx-cmp, .tr-scroll, .sx-vh, .sx-hp, .sx-row-k"))
        .filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).length,
    );
    expect(wide).toBe(0);
  });
}

test("/all-three redirects to the main page", async ({ page }) => {
  await page.goto("/stocky-signals/all-three", { waitUntil: "networkidle" });
  expect(new URL(page.url()).pathname).toBe("/stocky-signals");
});

test("is linked from the work index once", async ({ page }) => {
  await page.goto("/work", { waitUntil: "networkidle" });
  await expect(page.locator("a[href='/stocky-signals']")).toHaveCount(1);
});

test("the home page links to Stocky Signals once", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("#work a[href='/stocky-signals']")).toHaveCount(1);
});
