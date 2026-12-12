import { expect, test } from "@playwright/test";
import { TIERS, yearlyPrice } from "../src/signals/pricing";
import { formatINR } from "../src/stocky/pricing";

/** /signals/pricing: three tiers, monthly by default, yearly switch, noindex, same header as /signals. */

test("three tiers at the asked monthly prices, noindex, one h1", async ({ page }) => {
  const res = await page.goto("/signals/pricing", { waitUntil: "networkidle" });
  expect(res?.status()).toBe(200);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const tiers = page.locator(".sg-tier");
  await expect(tiers).toHaveCount(3);
  await expect(tiers.locator(".sg-tier-name")).toHaveText(["Nifty option buying", "Nifty option selling", "Copy my portfolio"]);
  await expect(tiers.locator(".sg-tier-num")).toHaveText(["₹499", "₹799", "₹1,299"]);
  await expect(page.getByRole("button", { name: "Monthly" })).toHaveAttribute("aria-pressed", "true");
  const full = page.locator("[data-tier='copy-my-portfolio']");
  await expect(full.locator(".sg-tier-inc-name")).toHaveText(["Nifty option buying", "Nifty option selling", "Sensex", "Commodities", "Stock options"]);
  for (const t of await tiers.all()) {
    await expect(t.locator("a.sg-tier-cta")).toHaveText("Reserve your spot");
    await expect(t.locator("a.sg-tier-cta")).toHaveAttribute("href", "/stocky-signals#reserve");
  }
  const text = await page.locator("#pricing").innerText(); // the closing panel's "go live" is existing /signals copy
  expect(text.toLowerCase()).not.toMatch(/\blive\b|verified|refund|trial|guarantee/);
});

test("yearly switch changes the numbers without moving the layout, and the keyboard works", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/signals/pricing", { waitUntil: "networkidle" });
  const tiers = page.locator(".sg-tier");
  const before = await tiers.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  const ctaBefore = await page.locator(".sg-tier-cta").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));

  const yearlyBtn = page.getByRole("button", { name: /^Yearly/ });
  await yearlyBtn.focus();
  await page.keyboard.press("Enter");
  await expect(yearlyBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Monthly" })).toHaveAttribute("aria-pressed", "false");

  for (const [i, t] of TIERS.entries()) {
    const y = yearlyPrice(t.monthly);
    const card = tiers.nth(i);
    await expect(card.locator(".sg-tier-num")).toHaveText(formatINR(y.perMonth));
    await expect(card.locator(".sg-tier-billed")).toHaveText(`Billed ${formatINR(y.total)} once a year`);
    await expect(card.locator(".sg-tier-saved")).toHaveText(`You save ${formatINR(y.saved)} a year`);
  }
  await expect(tiers.locator(".sg-tier-num")).toHaveText(["₹299", "₹479", "₹779"]);

  expect(await tiers.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))).toEqual(before);
  expect(await page.locator(".sg-tier-cta").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top))).toEqual(ctaBefore);

  await page.getByRole("button", { name: "Monthly" }).click();
  await expect(tiers.locator(".sg-tier-num")).toHaveText(["₹499", "₹799", "₹1,299"]);
});

test("nav Pricing on /signals goes to the pricing page; pricing nav links back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const link = page.locator("header nav").getByRole("link", { name: "Pricing" });
  await expect(link).toHaveAttribute("href", "/signals/pricing");
  await link.click();
  await expect(page).toHaveURL(/\/signals\/pricing$/);
  await expect(page.locator("header nav a[href='/signals#plans']")).toHaveCount(1);
  await expect(page.locator("header nav a[href='/signals#performance']")).toHaveCount(1);
  await expect(page.locator("header nav a[aria-current='page']")).toHaveText("Pricing");
  expect(await page.content()).not.toContain("/stocky-signals#pricing");
});

test("390px: nothing scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals/pricing", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Yearly/ }).click();
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(fits).toBe(true);
});

// Guard: /stocky-signals keeps its own prices. Literal values on purpose, so a config change would fail here too.
test("guard: /stocky-signals still shows its own monthly prices", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const pricing = page.locator("#pricing");
  await pricing.getByRole("button", { name: /^Monthly$/ }).click();
  const expected: Record<string, string> = { "option-buying": "₹499", "option-selling": "₹799", stocks: "₹299", swing: "₹299", "all-four": "₹1,499" };
  for (const [slug, price] of Object.entries(expected)) {
    await expect(pricing.locator(`[data-plan='${slug}'] .sx-price-num`)).toHaveText(price);
  }
  await pricing.getByRole("button", { name: /^Yearly/ }).click();
  await expect(pricing.locator("[data-plan='all-four'] .sx-price-num")).toHaveText("₹899");
  await expect(page.locator("header nav a[href='/stocky-signals#pricing']")).toHaveCount(1);
});

test("compare table: on pricing below the tiers, two columns at the pricing prices, not on /signals", async ({ page }) => {
  await page.goto("/signals/pricing", { waitUntil: "networkidle" });
  const sec = page.locator("#compare");
  await expect(sec.getByRole("heading", { level: 2 })).toHaveText("How do the plans differ?");
  expect(await page.locator("main > section[id]").evaluateAll((els) => els.map((e) => e.id)).then((ids) => ids.indexOf("compare") > ids.indexOf("pricing"))).toBe(true);
  await expect(sec.locator("thead th")).toHaveText(["Option buying", "Option selling"]);
  const row = (label: string) => sec.locator("tbody tr").filter({ has: page.getByRole("rowheader", { name: label, exact: true }) }).locator("td");
  await expect(row("Price")).toHaveText(["₹499 a month", "₹799 a month"]);
  await expect(row("Minimum capital")).toHaveText(["₹10,000", "₹50,000"]);
  await expect(row("Return").first()).toContainText("since");
  const text = await sec.innerText();
  expect(text).not.toMatch(/stocks|swing|four plans/i);
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.locator("#compare")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "How do the plans differ?" })).toHaveCount(0);
});

test("390px: compare table fits without its own sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals/pricing", { waitUntil: "networkidle" });
  const box = page.locator("#compare .sx-cmp");
  expect(await box.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
});

test("calculator: on pricing after the table, three rows, grammatical summary, not on /signals", async ({ page }) => {
  await page.goto("/signals/pricing", { waitUntil: "networkidle" });
  const ids = await page.locator("main > section[id]").evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(["pricing", "compare", "calculator", "opening-soon"]);
  const sec = page.locator("#calculator");
  await expect(sec.getByRole("heading", { level: 2 })).toHaveText("Which plans fit your capital?");
  await expect(sec.locator(".sx-calc-name")).toHaveText(["Option buying", "Option selling", "Copy my portfolio"]);
  await expect(sec.locator(".sx-calc-min")).toContainText(["₹10,000", "₹50,000", "₹1,00,000"]);
  const out = sec.locator("#sg-calc-out");
  await expect(out).toContainText("₹10,000 covers Option buying.");
  await sec.getByRole("button", { name: "₹50,000" }).click();
  await expect(out).toContainText("₹50,000 covers Option buying and Option selling.");
  await expect(out).toContainText("the minimum for Copy my portfolio.");
  await sec.getByRole("button", { name: "₹1,00,000" }).click();
  await expect(out).toContainText("₹1,00,000 covers every plan, including Copy my portfolio.");
  await expect(sec.locator("[data-covered='yes']")).toHaveCount(3);
  expect(await sec.innerText()).not.toMatch(/stocks|swing|all four/i);
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.locator("#calculator")).toHaveCount(0);
});
