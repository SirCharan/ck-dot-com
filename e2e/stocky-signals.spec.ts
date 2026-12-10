import { expect, test } from "@playwright/test";
import { PLANS, RA, SHOW_REVIEWS, TIERS } from "../src/stocky/config";
import { formatINR } from "../src/stocky/pricing";

/**
 * /stocky-signals: the dark product home, its pricing page, and the old addresses that point at it.
 * No provider or strategy name, no "live/verified" figures, no SEBI text until RA is set, no legal
 * links until then, no form inputs; nothing may scroll sideways on a phone.
 */

const SLUGS = ["option-buying", "option-selling", "stocks", "swing"];
const PAGES = ["/stocky-signals", "/stocky-signals/pricing"];
const NAMES = [
  "Burst RR", "SkewHunter", "IV-Imbalance", "Zen Credit", "Convex Credit", "Vega-Shift", "Delta-Rotation",
  "Entropy-Managed", "Momentum Shield", "Value Guard", "Quality Leaders", "Earnings Growth Momentum",
  "BTST", "Stratzy Fund", "NIFTY Champions", "Stocks Select", "NIFTY Bellwether",
];
const ATTRIBUTION =
  "Published results of the underlying strategies at full allocation, before brokerage and slippage. Not customer returns.";

test("home: one h1, logos, CTA to pricing, indexable, dark ground", async ({ page }) => {
  const res = await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  expect(res?.status()).toBe(200);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText("Trade smarter.");
  await expect(page.locator(".sg-slot .sg-logo")).toHaveCount(4);
  await expect(page.locator("main a.sg-cta")).toHaveAttribute("href", "/stocky-signals/pricing");
  await expect(page.locator(".sg-lead")).toHaveText(/Every entry, exit and hedge I place on my own account,\s*sent to a private Telegram channel once it fills\./);
  await expect(page.locator("meta[name=robots]")).not.toHaveAttribute("content", /noindex/);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(30, 36, 37)");
});

test("home: sections in order, nav to strategies, pricing page and FAQ", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  expect(await page.locator("main section[id]").evaluateAll((els) => els.map((e) => e.id))).toEqual([...(SHOW_REVIEWS ? ["reviews"] : []), "plans", "compare", "calculator", "how", "faq", "pricing"]);
  for (const href of ["/stocky-signals#plans", "/stocky-signals/pricing", "/stocky-signals#faq"]) {
    await expect(page.locator(`header nav a[href='${href}']`)).toHaveCount(1);
  }
  await expect(page.locator("#pricing a[href='/stocky-signals/pricing']")).toHaveCount(1);
  await expect(page.locator("#pricing .sg-kicker")).toHaveText(`From ${formatINR(299)} a month`);
  await expect(page.locator("footer a[href='/']")).toHaveText("by Charandeep Kapoor");
  await expect(page.locator("footer a[href='/track-record']")).toHaveCount(1);
  // pricing lives on its own page now
  await expect(page.locator("main").getByText(/₹699|₹999/)).toHaveCount(0);
});

test("strategy rows: four, in order, closed by default", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const rows = page.locator("#plans li.sg-st");
  expect(await rows.evaluateAll((els) => els.map((e) => e.id))).toEqual(SLUGS);
  for (const s of SLUGS) {
    await expect(page.locator(`#${s} .sg-st-btn`)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(`#${s}-panel`)).toBeHidden();
  }
  await expect(page.locator("#option-selling .sg-st-tag")).toHaveText("Calls going out");
  await expect(page.locator("#stocks .sg-st-tag")).toHaveText("Starts later");
});

test("a strategy row opens in place with chart, months and past trades, and closes again", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const btn = page.locator("#swing .sg-st-btn");
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  const panel = page.locator("#swing-panel");
  await expect(panel).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#swing");
  for (const label of ["Return", "Max drawdown", "Win days", "Positive months"]) {
    await expect(panel.locator(".sx-tiles dt", { hasText: new RegExp(`^${label}$`) })).toBeVisible();
  }
  await expect(panel.getByRole("button", { name: "Show all history" })).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByRole("region", { name: /Monthly returns in percent/ })).toBeVisible();
  await expect(panel.getByRole("region", { name: /past trades/ }).locator("tbody tr")).toHaveCount(50);
  await expect(panel.getByText("Trade-by-trade history is being added")).toHaveCount(0);
  await panel.getByText("Daily results log").click();
  await expect(panel.getByRole("region", { name: /Latest daily results/ }).locator("tbody tr")).toHaveCount(30);
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
  expect(new URL(page.url()).hash).toBe("");
});

test("keyboard opens a row", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await page.locator("#stocks .sg-st-btn").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#stocks .sg-st-btn")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(page.locator("#stocks .sg-st-btn")).toHaveAttribute("aria-expanded", "false");
});

test("a hash deep link opens that row on load and on hash change", async ({ page }) => {
  await page.goto("/stocky-signals#option-buying", { waitUntil: "networkidle" });
  await expect(page.locator("#option-buying .sg-st-btn")).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#option-buying-panel .sx-plan-chart")).toBeVisible();
  await expect(page.locator("#stocks .sg-st-btn")).toHaveAttribute("aria-expanded", "false");
  await page.evaluate(() => (window.location.hash = "stocks"));
  await expect(page.locator("#stocks .sg-st-btn")).toHaveAttribute("aria-expanded", "true");
});

test("a range toggle presses and rebases the curve to 0", async ({ page }) => {
  await page.goto("/stocky-signals#stocks", { waitUntil: "networkidle" });
  const panel = page.locator("#stocks-panel");
  const three = panel.getByRole("button", { name: "Show 3 months" });
  await three.click();
  await expect(three).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByRole("slider").first()).toHaveAttribute("aria-valuemin", "0");
});

test("the daily log under stocks keeps its 250-row cap", async ({ page }) => {
  await page.goto("/stocky-signals#stocks", { waitUntil: "networkidle" });
  await page.locator("#stocks-panel").getByText("Daily results log").click();
  await expect(page.locator("#stocks-panel details.tr-data summary", { hasText: "Show all" })).toHaveText("Show all 250 days");
});

test("old addresses redirect permanently", async ({ request }) => {
  const cases: [string, string][] = [
    ["/signals", "/stocky-signals"],
    ["/signals/anything", "/stocky-signals"],
    ...SLUGS.map((s): [string, string] => [`/stocky-signals/${s}`, `/stocky-signals#${s}`]),
  ];
  for (const [from, to] of cases) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(res.headers()["location"], from).toBe(to);
  }
});

test("an old plan address lands on its open row", async ({ page }) => {
  await page.goto("/stocky-signals/option-selling", { waitUntil: "networkidle" });
  expect(new URL(page.url()).pathname).toBe("/stocky-signals");
  await expect(page.locator("#option-selling .sg-st-btn")).toHaveAttribute("aria-expanded", "true");
});

test("pricing: three tiers with prices, plans and what goes out today", async ({ page }) => {
  await page.goto("/stocky-signals/pricing", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What does it cost?");
  const tiers = page.locator(".sg-tier");
  await expect(tiers).toHaveCount(3);
  for (const t of TIERS) {
    const card = page.locator(`[data-tier='${t.slug}']`);
    await expect(card.getByRole("heading", { level: 2 })).toHaveText(t.name);
    await expect(card.locator(".sg-tier-num")).toHaveText(formatINR(t.priceMonthly));
    await expect(card.locator(".sg-tier-plan")).toHaveText(t.plans.map((s) => PLANS.find((p) => p.slug === s)!.name));
    for (const s of t.plans) {
      const p = PLANS.find((x) => x.slug === s)!;
      const status = card.locator("li", { has: page.locator(`a[href='/stocky-signals#${s}']`) }).locator(".sg-tier-st");
      await expect(status).toHaveText(p.deliveringToday ? "Calls going out today" : "Starts when this strategy is running on my account");
    }
    if (t.topmateUrl) await expect(card.getByRole("link", { name: "Join on Topmate" })).toHaveAttribute("href", t.topmateUrl);
    else {
      await expect(card.getByRole("link", { name: "Join on Topmate" })).toHaveCount(0);
      await expect(card.getByText("Opening soon")).toBeVisible();
    }
  }
  for (const line of ["Topmate bills you once a month.", "There are no refunds."]) await expect(page.getByText(line)).toBeVisible();
  const crypto = page.locator("a.sg-crypto");
  await expect(crypto).toHaveAttribute("href", "https://www.drishtisignals.in/");
  await expect(crypto).toHaveAttribute("rel", /noopener/);
  await expect(page.locator(".sg-tiers a.sg-crypto")).toHaveCount(0);
});

test("reviews: visible-to-AT cards, duplicate hidden under reduced motion; one logo shown", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  if (SHOW_REVIEWS) {
    await expect(page.locator("#reviews .sg-set:not([aria-hidden]) .sg-rname")).toHaveText(["Nikhil", "Anshul", "Jyot Singh", "Nikhil"]);
    await expect(page.locator("#reviews .sg-dup")).toBeHidden();
  } else {
    await expect(page.locator("#reviews")).toHaveCount(0);
  }
  const opacities = await page.locator(".sg-slot .sg-logo").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacities.filter((o) => o === "1")).toHaveLength(1);
  await expect(page.locator(".sg-brokers .sg-set:not(.sg-dup) .sg-bk:visible")).toHaveCount(4);
});

test("flow diagram: six titles, local source logos, Claude hub", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const flow = page.locator(".sg-flow");
  await expect(flow.locator(".sg-tile-label")).toHaveText(["News", "Research", "Option data", "Quant analysis", "Fundamental analysis", "Chart technical analysis"]);
  for (const img of await flow.locator(".sg-tile img").all()) expect(await img.getAttribute("src")).toMatch(/^\/images\/signals\/sources\//);
  await expect(flow.locator(".sg-hub img")).toHaveAttribute("src", "/images/signals/claude-color.svg");
});

test("brokers: strip shows the four brokers by name", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const strip = page.locator(".sg-brokers");
  for (const name of ["Dhan", "Zerodha", "Groww", "Delta Exchange"]) await expect(strip.getByRole("img", { name, exact: true })).toHaveCount(1);
});

test("the capital calculator names covered strategies and the shortfall", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const input = page.locator("#sx-capital");
  const out = page.locator("#sx-calc-out");
  await input.fill("9999");
  await expect(out).toContainText("below the minimum for every strategy");
  await page.getByRole("button", { name: "₹10,000" }).click();
  await expect(out).toContainText("₹10,000 covers Option buying, Stocks and Swing.");
  await page.getByRole("button", { name: "₹50,000" }).click();
  await expect(out).toContainText("₹50,000 covers all four strategies.");
  expect(await page.locator("#calculator li[data-covered='yes']").count()).toBe(4);
});

test("attribution once on the home page; no em dash, no stop or target promise", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await expect(page.getByText(ATTRIBUTION, { exact: true })).toHaveCount(1);
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: "networkidle" });
    const text = await page.locator(".sg").innerText();
    expect(text, path).not.toContain("—");
    expect(text, path).not.toMatch(/stop loss[^.?]*work|target:|real-time|guarantee/i);
    expect(text, path).not.toMatch(/five plans|four plans/i);
  }
});

test("raw HTML carries none of the banned content", async ({ request }) => {
  for (const path of PAGES) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const raw = await res.text();
    const html = raw.toLowerCase();
    expect(html, path).not.toContain("stratzy");
    for (const n of NAMES) expect(html, `${path}: ${n}`).not.toContain(n.toLowerCase());
    expect(html, path).not.toMatch(/\b(live|verified)\b[^<]{0,40}(figure|result|return|performance)/);
    if (!RA) {
      expect(raw, path).not.toContain("SEBI");
      expect(html, path).not.toContain("/stocky-signals/legal");
    }
    expect(html, path).not.toMatch(/\[(registered|sebi|grievance)/);
    expect(html, path).not.toMatch(/<input[^>]*name="mobile"/);
  }
});

test("legal pages publish only with RA; the reserve API is gone", async ({ request }) => {
  expect((await request.get("/stocky-signals/legal/terms")).status()).toBe(RA ? 200 : 404);
  const res = await request.post("/api/stocky-signals/reserve", { data: {} });
  expect(res.status()).toBe(404);
});

for (const path of PAGES) {
  test(`${path} has no horizontal scroll at 390px, with a row open`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${path}#option-selling`, { waitUntil: "networkidle" });
    const [scrollW, innerW] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(scrollW).toBeLessThanOrEqual(innerW);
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

test("past trades: real only by default, backtest switch adds tagged rows, show more works", async ({ page }) => {
  await page.goto("/stocky-signals#stocks", { waitUntil: "networkidle" });
  const panel = page.locator("#stocks-panel");
  const rows = panel.getByRole("region", { name: /past trades/ }).locator("tbody tr");
  await expect(rows).toHaveCount(50);
  await expect(panel.getByText("Backtest", { exact: true })).toHaveCount(0);
  await panel.getByRole("button", { name: /Show 50 more/ }).click();
  await expect(rows).toHaveCount(100);
  await panel.getByRole("switch", { name: /Include backtest trades/ }).click();
  await expect(rows).toHaveCount(50);
  for (let i = 0; i < 3; i++) await panel.getByRole("button", { name: /Show 50 more/ }).click();
  await expect(panel.getByText("Backtest", { exact: true }).first()).toBeVisible();
  await page.locator("#option-selling .sg-st-btn").click();
  const sell = page.locator("#option-selling-panel");
  await expect(sell.getByRole("region", { name: /past trades/ }).getByRole("cell", { name: /^SELL NIFTY.* \/ BUY NIFTY/ }).first()).toBeVisible();
  await expect(sell.getByText("Spread", { exact: true }).first()).toBeVisible();
});
