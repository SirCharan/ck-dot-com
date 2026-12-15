import { expect, test } from "@playwright/test";
import { formatINR } from "../src/stocky/pricing";
import { TIERS } from "../src/signals/pricing";

/** /signals: hero-only page. One h1, four rotating logos, noindex, no sideways scroll on a phone. */

test("hero: one h1, four logos, CTA, noindex", async ({ page }) => {
  const res = await page.goto("/signals", { waitUntil: "networkidle" });
  expect(res?.status()).toBe(200);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText("Trade smarter.");
  await expect(h1).toContainText("the best");
  await expect(h1).toContainText("AI Agents.");
  await expect(page.locator(".sg-slot .sg-logo")).toHaveCount(4);
  await expect(page.locator("main a.sg-cta")).toHaveAttribute("href", "/signals/pricing");
  await expect(page.locator("main a.sg-cta")).toHaveText("Pick your plan");
  await expect(page.locator("header a.sg-header-cta")).toHaveText("Pick your plan");
  await expect(page.locator("header a.sg-header-cta")).toHaveAttribute("href", "/signals/pricing");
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
  await expect(page.locator("#reviews .sg-set:not([aria-hidden]) .sg-review")).toHaveCount(5);
  await expect(page.locator("#reviews .sg-set:not([aria-hidden]) .sg-rname")).toHaveText(["Nikhil", "Anshul", "Aman", "Jyot Singh", "Nikhil"]);
  const open = page.locator("#opening-soon");
  await expect(open.getByRole("heading", { level: 2 })).toHaveText("Reserve your spot before we go live");
  await expect(open.locator("a[href='/signals/pricing']")).toHaveText("Pick your plan");
  await expect(open.locator(".sg-note")).toContainText("No payment until we launch");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(await page.content()).not.toContain("tryjuice");
});

test("subtitle row, six titles, source logos, Claude hub, no company names", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator(".sg-h1 .sg-line").nth(1)).toHaveText(/With signals from the best\s*Claude, ChatGPT, Grok, Gemini\s*AI Agents\./);
  const flow = page.locator(".sg-flow");
  await expect(flow).toHaveAttribute("aria-label", /from sources such as Moneycontrol, ET Now, LiveMint, Tijori, Tickertape, Sensibull, Opstra, Trendlyne, Screener, StockEdge, TradingView and Chartink flow into Claude/);
  await expect(flow.locator(".sg-tile-label")).toHaveText(["News", "Research", "Option data", "Quant analysis", "Fundamental analysis", "Chart technical analysis"]);
  const imgs = flow.locator(".sg-tile img");
  expect(await imgs.count()).toBeGreaterThanOrEqual(12);
  for (const img of await imgs.all()) {
    await img.scrollIntoViewIfNeeded();
    expect(await img.getAttribute("src")).toMatch(/^\/images\/signals\/sources\//);
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  }
  const hub = flow.locator(".sg-hub img");
  await expect(hub).toHaveAttribute("src", "/images/signals/claude-color.svg");
  await expect.poll(() => hub.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  const text = await flow.innerText();
  for (const name of ["Tijori", "Sensibull", "TradingView", "Moneycontrol"]) expect(text).not.toContain(name);
  const html = await page.content();
  expect(html).not.toContain("google.com/s2");
  expect(html).not.toContain("tryjuice");
  const hero = await page.locator("section.sg-hero").innerText();
  expect(hero).not.toContain("RELIANCE");
  expect(hero.toUpperCase()).not.toContain("SAMPLE");
});

test("reviews marquee: five visible-to-AT cards in order, duplicate hidden under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.locator("#reviews .sg-set:not([aria-hidden]) .sg-review")).toHaveCount(5);
  await expect(page.locator("#reviews .sg-set:not([aria-hidden]) .sg-rname")).toHaveText(["Nikhil", "Anshul", "Aman", "Jyot Singh", "Nikhil"]);
  for (const dup of await page.locator("#reviews .sg-dup").all()) await expect(dup).toBeHidden();
  await expect(page.locator("#reviews .sg-strip-b")).toBeHidden(); // the phone-only second row
});

const REVIEW_NAMES = ["Nikhil", "Anshul", "Aman", "Jyot Singh", "Nikhil"];
const REVIEW_QUOTES = [
  "Best trading signals I've followed. Clear entries, clear exits.",
  "Actually made money this month for the first time in years.",
  "The risk management is what sets this apart. Stop losses actually work.",
  "I placed every trade myself, on my own broker. Just followed the signals.",
  "Clear entries, clear exits. No noise, no reels, no hype.",
];

test("reviews cards: one list to assistive tech, text unchanged, keyboard reachable, no overflow at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const strip = page.getByRole("group", { name: "Trader reviews" });
  await expect(page.locator("#sg-reviews-h")).toBeVisible();
  const lists = strip.getByRole("list");
  await expect(lists).toHaveCount(1);
  await expect(lists.getByRole("listitem")).toHaveCount(5);
  await expect(strip.locator("ul:not([aria-hidden]) .sg-rname")).toHaveText(REVIEW_NAMES);
  await expect(strip.locator("ul:not([aria-hidden]) blockquote")).toHaveText(REVIEW_QUOTES.map((q) => `“${q}”`));
  await expect(strip.locator("ul:not([aria-hidden]) .sg-plan")).toHaveText(["Option Selling", "Stocks", "Option Buying", "Option Selling", "Option Buying"]);
  await strip.focus();
  await expect(strip).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("reviews photos: four avatars load, roles visible, Anshul keeps initials, no overflow at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const set = page.locator("#reviews .sg-set:not([aria-hidden])");
  const imgs = set.locator("img.sg-rphoto");
  await expect(imgs).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    const img = imgs.nth(i);
    await img.evaluate((el) => (el as HTMLImageElement).scrollIntoView({ inline: "center", block: "center" }));
    await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await expect(set.locator(".sg-role")).toHaveText(["Sr Analyst, HSBC", "Business Analyst, Accenture", "Analyst, Goldman Sachs", "AVP, Google"]);
  await expect(set.locator(".sg-review").nth(1).locator(".sg-initials")).toHaveText("A");
  await expect(set.locator(".sg-review").nth(1).locator("img")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("against: heading, at least six statements in a list, the phone, no overflow at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const sec = page.locator("section#against");
  await expect(sec.getByRole("heading", { level: 2 })).toHaveText("What won’t you find here?");
  const items = sec.getByRole("list").getByRole("listitem");
  expect(await items.count()).toBeGreaterThanOrEqual(6);
  for (const t of await items.allInnerTexts()) expect(t.trim()).toMatch(/^No /);
  // on phones the section's chat mock moves up to sit just before the reviews; it is shown once, not twice
  await expect(sec.locator(".sg-phone-wrap")).toBeHidden();
  const moved = page.locator(".sg-mphone .sg-phone-wrap");
  await expect(moved).toBeVisible();
  const reviewsTop = (await page.locator("#reviews").boundingBox())!.y;
  expect((await moved.boundingBox())!.y).toBeLessThan(reviewsTop);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

const FLOW_OPTIONS = [
  ["Nifty option buying", "nifty-option-buying"],
  ["Nifty option selling", "nifty-option-selling"],
  ["Copy my portfolio", "copy-my-portfolio"],
] as const;

test("sections in order, flowchart options link to pricing, dark ground", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  expect(await page.locator("main section[id]").evaluateAll((els) => els.map((e) => e.id))).toEqual(["reviews", "against", "plans", "performance", "how", "faq", "opening-soon"]);
  await expect(page.locator("header .sg-nav a[href='#plans']")).toHaveCount(1);
  await expect(page.locator("header .sg-nav a[href='/signals/performance']")).toHaveCount(1);
  await expect(page.locator("#sg-plans-h")).toHaveText("Which one fits you?");
  await expect(page.locator("#plans .sg-fc-start")).toHaveText("What do you want to trade?");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(30, 36, 37)");
});

test("flowchart: three options with prices from pricing.ts, five inclusions, every node links to /signals/pricing", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  const opts = page.locator("#plans .sg-fc-opts > li");
  await expect(opts).toHaveCount(3);
  for (const [i, [title, slug]] of FLOW_OPTIONS.entries()) {
    const o = opts.nth(i);
    await expect(o).toHaveAttribute("data-option", slug);
    await expect(o.locator(".sg-fc-title")).toHaveText(title);
    const list = TIERS.find((t) => t.slug === slug)!.listPrice;
    await expect(o.locator(".sg-fc-price s")).toHaveText(formatINR(list));
    await expect(o.locator(".sg-fc-price")).toContainText(formatINR(TIERS.find((t) => t.slug === slug)!.launchPrice));
    await expect(o.locator("a.sg-fc-node")).toHaveAttribute("href", "/signals/pricing");
    await expect(o.locator(".sg-fc-go")).toHaveText("Get this plan");
  }
  await expect(opts.nth(2).locator(".sg-fc-line")).toHaveText("You copy every trade that happens on my own account.");
  await expect(page.locator("#plans .sg-fc-inc > li")).toHaveText(["Nifty option buying", "Nifty option selling", "Sensex", "Commodities", "Stock options"]);
  await expect(opts.nth(2).locator("a.sg-fc-node ul.sg-fc-inc")).toHaveCount(1); // chips sit inside the card
  await expect(page.locator("#plans .sg-fc-drop")).toHaveCount(0);
  await expect(page.locator("#plans [data-plan='stocks'], #plans [data-plan='swing'], #plans a[href*='drishtisignals']")).toHaveCount(0);
});

test("flowchart: chips between the line and the price, price lines aligned, no overflow at 1280, 820, 390", async ({ page }) => {
  for (const [w, h] of [[1280, 900], [820, 1180], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/signals", { waitUntil: "networkidle" });
    const card = page.locator("#plans .sg-fc-opts > li").nth(2).locator("a.sg-fc-node");
    const line = (await card.locator(".sg-fc-line").boundingBox())!;
    const inc = (await card.locator(".sg-fc-inc").boundingBox())!;
    const price = (await card.locator(".sg-fc-price").boundingBox())!;
    const box = (await card.boundingBox())!;
    expect(inc.y).toBeGreaterThan(line.y + line.height - 1);
    expect(price.y).toBeGreaterThan(inc.y + inc.height - 1);
    expect(inc.x + inc.width).toBeLessThanOrEqual(box.x + box.width);
    if (w === 1280) {
      const ys = await page.locator("#plans .sg-fc-price").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(new Set(ys).size, String(ys)).toBe(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), String(w)).toBe(true);
  }
});

test("flowchart: keyboard focusable, whole node opens pricing, no overflow at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const node = page.locator("#plans a.sg-fc-node").first();
  await node.focus();
  await expect(node).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const box = (await node.boundingBox())!;
  await node.click({ position: { x: box.width - 8, y: 8 } });
  await expect(page).toHaveURL(/\/signals\/pricing$/);
});

test("imported sections: headings visible", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  for (const [id, h] of [["how", "How does it work?"], ["faq", "Other questions"]]) {
    await expect(page.locator(`#${id}`).getByRole("heading", { level: 2, name: h })).toBeVisible();
  }
});

test("performance: heading, four plan cards linking to their tab, no chart or tabs on the landing page", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  const sec = page.locator("#performance");
  await expect(sec.getByRole("heading", { level: 2 })).toHaveText("How has each plan done?");
  const cards = sec.locator("a.sg-pcard");
  await expect(cards.locator(".sg-pcard-name")).toHaveText(["My portfolio", "Option buying", "Option selling", "Crypto"]);
  const hrefs = await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual(["my-portfolio", "option-buying", "option-selling", "crypto"].map((s) => `/signals/performance?plan=${s}`));
  for (const c of await cards.all()) {
    await expect(c.locator(".sg-pcard-num")).toHaveText(/^([+−]\d+\.\d%|0\.0%)$/);
    await expect(c.locator(".sg-pcard-since")).toHaveText(/^since [A-Z][a-z]{2} \d{4}$/);
    await expect(c.locator(".sg-spark svg path")).toHaveCount(1);
  }
  await expect(sec.getByRole("tab")).toHaveCount(0);
  await expect(sec.locator(".sx-perf, .sx-tiles, .sx-rangecurve")).toHaveCount(0);
  await expect(sec).toContainText("Option buying and Option selling: Published results of the underlying strategies at full allocation, before brokerage and slippage. Not customer returns.");
  expect(await sec.innerText()).not.toMatch(/\b(live|verified)\b/i);
});
test("subtitle stays on one line at 801px and up", async ({ page }) => {
  for (const w of [801, 900, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/signals", { waitUntil: "networkidle" });
    const { h, fs } = await page.evaluate(() => {
      const el = document.querySelectorAll(".sg-line")[1].firstElementChild as HTMLElement;
      return { h: el.getBoundingClientRect().height, fs: parseFloat(getComputedStyle(el).fontSize) };
    });
    expect(h, `width ${w}`).toBeLessThan(fs * 1.25 * 1.5);
  }
});

// brokers strip: logos only, named by alt text
test("brokers: strip shows the five brokers by name, Angel One included", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  const strip = page.locator(".sg-brokers");
  await expect(strip).toHaveAttribute("aria-label", "Brokers");
  for (const name of ["Dhan", "Zerodha", "Groww", "Angel One", "Delta Exchange"]) {
    await expect(strip.getByRole("img", { name, exact: true })).toHaveCount(1);
  }
});

test("brokers: duplicate set is hidden under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.locator(".sg-brokers .sg-dup")).toBeHidden();
  await expect(page.locator(".sg-brokers .sg-set:not(.sg-dup) .sg-bk:visible")).toHaveCount(5);
  const ao = page.locator(".sg-brokers img[alt='Angel One']");
  await expect(ao).toHaveAttribute("src", "/images/signals/brokers/angel-one.svg");
  await expect.poll(() => ao.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
});

test("hero has no phone: one centred column at 1440 and 390", async ({ page }) => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/signals", { waitUntil: "networkidle" });
    await expect(page.locator("section.sg-hero .sg-phone-wrap")).toHaveCount(0);
    const hero = (await page.locator("section.sg-hero").boundingBox())!;
    const h1 = (await page.locator("section.sg-hero h1").boundingBox())!;
    expect(Math.abs(h1.x + h1.width / 2 - (hero.x + hero.width / 2))).toBeLessThan(4);
  }
});

test("stocks and swing are gone from the plans flowchart, performance tabs and FAQ", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  for (const sel of ["#performance", "#faq"]) {
    expect(await page.locator(sel).innerText(), sel).not.toMatch(/stocks?\b|swing/i);
  }
  await expect(page.locator("#plans [data-plan='stocks'], #plans [data-plan='swing']")).toHaveCount(0);
  expect(await page.locator("main").innerText()).not.toMatch(/five strategies|four plans|all four/i);
});

test("how it works: the four Topmate steps beside the animated phone, each scene lights its step", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const how = page.locator("#how");
  await how.scrollIntoViewIfNeeded();
  await expect(how.locator(".sg-step-h")).toHaveText([
    "Pick a plan and pay on Topmate.",
    "Link your Telegram once.",
    "Get every trade as one message.",
    "Place it yourself, with any broker.",
  ]);
  const text = await how.innerText();
  expect(text).not.toMatch(/stop loss|target|ask the bot|show reason|one-tap/i);
  await expect(how.locator(".sg-how-cap")).toHaveCount(0);
  await expect(how.locator(".sg-chat-head .sg-ex-tag")).toHaveText("Example");
  const phone = how.locator("figure.sg-phone-wrap");
  await expect(phone).toBeVisible();
  await expect(phone).toHaveAttribute("aria-label", /Stocky Bot/);
  await expect(phone).not.toHaveAttribute("aria-label", /Claude|stop loss|target/i);
  await expect(how.locator(".sg-step[data-active]")).toHaveCount(1);
  for (const n of [1, 2, 3]) {
    await expect(phone).toHaveAttribute("data-scene", String(n), { timeout: 15_000 });
    await expect(how.locator(".sg-step").nth(n)).toHaveAttribute("data-active", "true");
    if (n === 2) {
      await expect(phone.locator(".sg-hp-from")).toHaveText("Stocky Bot");
      await expect(phone.locator(".sg-hp-sig")).toContainText("NIFTY 15 Dec 26000 CE");
    }
  }
  const p = (await phone.boundingBox())!;
  const steps = (await how.locator(".sg-steps").boundingBox())!;
  expect(p.x).toBeGreaterThan(steps.x + steps.width);
});
test("two phones keep their own state; only the one in view plays", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const how = page.locator("#how figure.sg-phone-wrap");
  const against = page.locator("#against figure.sg-phone-wrap");
  await expect(page.locator("figure.sg-phone-wrap:visible")).toHaveCount(2); // the phone-only copy above the reviews is hidden here
  await expect(page.locator(".sg-mphone")).toBeHidden();
  await expect(how).toHaveAttribute("data-step", "0"); // off-screen: waiting at the start
  await how.scrollIntoViewIfNeeded();
  await expect.poll(async () => Number(await how.getAttribute("data-step")), { timeout: 15_000 }).toBeGreaterThan(3);
  const agStep = await against.getAttribute("data-step"); // against is off-screen now, so it must hold still
  await page.waitForTimeout(3000);
  expect(await against.getAttribute("data-step")).toBe(agStep);
});

test("how it works at 390: steps only (the mock already plays above the reviews), nothing scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.locator("#how .sg-steps")).toBeVisible();
  await expect(page.locator("#how figure.sg-phone-wrap")).toBeHidden();
  await expect(page.locator("figure.sg-phone-wrap:visible")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("390px: /signals and /signals/pricing do not scroll sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/signals", "/signals/pricing"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), path).toBe(true);
  }
});

test("home: launch banner at the top links to pricing; closing note shows the struck price", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  await expect(page.locator("main > .sg-offer-line")).toContainText("EARLY50 launch offer: 50% off every plan.");
  await expect(page.locator("main > .sg-offer-line a")).toHaveAttribute("href", "/signals/pricing");
  await expect(page.locator(".sg-note s")).toHaveText("₹999");
  await expect(page.locator(".sg-note")).toContainText("₹499 a month");
});

// Guard: /stocky-signals keeps all four plans in its table, calculator, FAQ and how-it-works card.
test("guard: /stocky-signals still renders Stocks and Swing and its old sections", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  await expect(page.locator("#compare thead th")).toHaveText(["Option buying", "Option selling", "Stocks", "Swing"]);
  await expect(page.locator("#compare tbody tr").last().locator("td")).toHaveText(["₹499 a month", "₹799 a month", "₹299 a month", "₹299 a month"]);
  await expect(page.locator("#calculator .sx-calc-name")).toHaveText(["Option buying", "Option selling", "Stocks", "Swing", "All four plans"]);
  await expect(page.locator("#calculator #sx-calc-out")).toContainText("₹10,000 covers Option buying, Stocks and Swing.");
  await expect(page.locator(".sx-tg")).toContainText("Illustrative example.");
  await expect(page.locator(".sx-faq")).toContainText("Bought options can go to zero, and stocks can fall.");
  await expect(page.locator("figure.sg-phone-wrap")).toHaveCount(0);
});

test("performance: My portfolio card first, with the left-out trades line from the data", async ({ page }) => {
  await page.goto("/signals", { waitUntil: "networkidle" });
  const first = page.locator("#performance a.sg-pcard").first();
  await expect(first.locator(".sg-pcard-name")).toHaveText("My portfolio");
  const note = first.getByTestId("myport-cardnote");
  await expect(note).toHaveText(/^3 trades left out( · [+−]\d+\.\d% with all)?$/);
  await expect(page.getByTestId("myport-cardnote")).toHaveCount(1);
  await expect(page.getByTestId("myport-note")).toHaveCount(0); // the full note lives on /signals/performance
});
test("reviews: role line is fully visible at 1440", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const role = page.locator("#reviews .sg-set:not([aria-hidden]) .sg-role", { hasText: "Business Analyst, Accenture" });
  await expect(role).toHaveCount(1);
  expect(await role.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  const clipped = await page.locator("#reviews .sg-role").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).length);
  expect(clipped).toBe(0);
});

// Phone layout (390 unless stated): hero in one screen, compact reviews, struck prices, menu, no sideways scroll.
test("phone: the whole hero, primary button included, fits the first screen at 390x844 and 360x740", async ({ page }) => {
  for (const [w, h, limit] of [[390, 844, 640], [360, 740, 660]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/signals", { waitUntil: "networkidle" });
    const cta = (await page.locator("main a.sg-cta").boundingBox())!;
    expect(cta.y + cta.height, `${w}x${h}`).toBeLessThanOrEqual(limit);
    // the phone diagram shows six sources, Claude, the signal and you, all above the button and inside the screen
    const fm = page.locator(".sg-fm");
    await expect(fm.locator(".sg-fm-label")).toHaveText(["News", "Fundamentals", "Options", "Quant", "Research", "Charts"]);
    await expect(page.locator(".sg-flow-in")).toBeHidden();
    const box = (await fm.boundingBox())!;
    expect(box.y + box.height).toBeLessThan(cta.y);
    const sticks = await fm.locator(".sg-fm-label").evaluateAll((els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }).length);
    expect(sticks, `${w}`).toBe(0);
    await expect(page.locator(".sg-lead")).toHaveCSS("position", "absolute"); // paragraph kept for screen readers only
    await expect(page.locator(".sg-offer-strip")).toBeVisible();
    await expect(page.locator("main > .sg-offer-line")).toBeHidden();
    const strip = (await page.locator(".sg-offer-strip").boundingBox())!;
    expect(strip.height).toBeLessThanOrEqual(48); // one line
  }
});

test("phone: reviews are a two-row auto-scrolling carousel; two or more cards fully in view at once", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  await page.locator("#sg-reviews-h").evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 16, behavior: "instant" }));
  await page.waitForTimeout(300);
  const cards = page.locator("#reviews .sg-set:not([aria-hidden]) .sg-rcard");
  await expect(cards).toHaveCount(5);
  const inView = await cards.evaluateAll((els) =>
    els.filter((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }).length,
  );
  expect(inView).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < 5; i++) await expect(cards.nth(i)).toBeAttached();
  // it moves by itself, and both rows are horizontal scrollers a finger can drag
  const strip = page.getByRole("group", { name: "Trader reviews" });
  await expect(page.locator("#reviews .sg-strip-b")).toBeVisible();
  const x0 = await strip.evaluate((e) => e.scrollLeft);
  await expect.poll(() => strip.evaluate((e) => e.scrollLeft), { timeout: 5000 }).not.toBe(x0);
  expect(await strip.evaluate((e) => getComputedStyle(e).overflowX)).toBe("auto");
});

test("phone mock: an Example tag in the chat header of every instance, no boxed caption anywhere", async ({ page }) => {
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/signals", { waitUntil: "networkidle" });
    const phones = page.locator("figure.sg-phone-wrap");
    const n = await phones.count();
    expect(n).toBe(3);
    await expect(phones.locator(".sg-chat-head .sg-ex-tag")).toHaveCount(3);
    await expect(page.locator(".sg-how-cap")).toHaveCount(0);
    await expect(page.getByText("Illustrative example.")).toHaveCount(0);
    for (const ph of await phones.all()) if (await ph.isVisible()) await expect(ph.locator(".sg-ex-tag")).toBeVisible();
  }
});

test("phone: plans show the struck list price and the launch price", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals", { waitUntil: "networkidle" });
  const was = page.locator("#plans .sg-fc-price s.sg-was");
  await expect(was).toHaveText(["₹999", "₹1,499", "₹2,499"]);
  for (let i = 0; i < 3; i++) await expect(was.nth(i)).toBeVisible();
  await expect(page.locator("#plans .sg-fc-price")).toContainText(["₹499 a month", "₹749 a month", "₹1,249 a month"]);
});

test("phone: header menu opens with the three links and closes on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signals/pricing", { waitUntil: "networkidle" });
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
  const btn = page.locator("summary.sg-menu-btn");
  await btn.click();
  const menu = page.getByRole("navigation", { name: "Menu" });
  await expect(menu.getByRole("link")).toHaveText(["Plans", "Performance", "Pricing"]);
  await expect(menu.getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("phone: no sideways scroll on the three signals pages at 360, 390 and 430", async ({ page }) => {
  for (const w of [360, 390, 430]) {
    await page.setViewportSize({ width: w, height: 844 });
    for (const path of ["/signals", "/signals/pricing", "/signals/performance"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${path} at ${w}`).toBe(true);
      // nothing in the page sticks out past the right edge, apart from the clipped marquees and the closing panel's mark
      const out = await page.evaluate(() =>
        [...document.querySelectorAll(".sg main *")].filter((e) => {
          if (e.closest(".sg-strip, .sg-brokers, .sg-panel, .tr-scroll, .sx-chips, .sg-ptabs")) return false; // sideways scrollers and clipped marquees
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.right > innerWidth + 1;
        }).length,
      );
      expect(out, `${path} at ${w}`).toBe(0);
    }
  }
});

test("share metadata: each signals page has its own card, not the personal site's", async ({ page, request }) => {
  for (const path of ["/signals", "/signals/pricing", "/signals/performance"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const og = (p: string) => page.locator(`meta[property="${p}"]`).getAttribute("content");
    expect(await og("og:title"), path).toContain("Stocky Signals");
    expect(await og("og:site_name"), path).toBe("Stocky Signals");
    expect(await og("og:url"), path).toMatch(new RegExp(`${path}$`));
    const img = (await og("og:image"))!;
    expect(new URL(img).pathname, path).toMatch(/^\/(images\/)?signals\//);
    expect(await page.locator('meta[name="twitter:card"]').getAttribute("content")).toBe("summary_large_image");
    const desc = (await og("og:description"))!;
    expect(desc, path).not.toMatch(/verified|\blive\b|Charandeep/i);
    const res = await request.get(new URL(img).pathname);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
});
