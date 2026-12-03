import { expect, test } from "@playwright/test";

/**
 * Home contract (paper landing):
 * - exactly one h1, the positioning headline
 * - the nav lists the four destinations plus Book a call, and marks the current page
 * - the hero carries the two actions and the ticker
 * - the pipeline scene heading and all eight live domains render (also without JS pinning)
 * - the footer carries the three actions and the full-width name
 */
test("home renders headline, nav, hero actions and footer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("I build AI products that trade, type and ship.");

  const nav = page.getByRole("navigation", { name: "Main" });
  for (const name of ["Work", "Track record", "Writing", "About"]) {
    await expect(nav.getByRole("link", { name })).toBeVisible();
  }
  await expect(nav.getByRole("link", { name: "Book a call" })).toHaveAttribute("href", /topmate/);

  const hero = page.getByRole("region", { name: /^introduction$/i });
  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThan(600);
  await expect(hero.getByRole("link", { name: "See the work" })).toBeVisible();

  await expect(page.getByText("One idea in, a live website out. Eight are live.")).toBeVisible();
  for (const d of [
    "homeloanscalculator.in",
    "homesloancalculator.in",
    "findmyzodiac.com",
    "luckyvehiclenumber.com",
    "theflamesgame.com",
    "getsolulu.com",
    "ipoallotmentcheck.com",
    "kundliscore.com",
  ]) {
    await expect(page.getByRole("link", { name: d })).toHaveCount(1);
  }

  const footer = page.locator("footer");
  await expect(footer.getByRole("link", { name: /Topmate/ })).toBeVisible();
  await expect(footer.getByRole("link", { name: /LinkedIn/ })).toBeVisible();
  await expect(footer.getByRole("link", { name: /on X/ })).toBeVisible();
  await expect(footer.getByRole("link", { name: "Dhan" })).toHaveAttribute("href", "/dhan");
});

test("current page is marked in the nav on an inner route", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work", { waitUntil: "networkidle" });
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Track record" })).not.toHaveAttribute("aria-current", "page");
});

/**
 * Visible-by-default law: this repo bans opacity-gated entrances. Headline, lede and the
 * stats strip must be fully opaque on load, so a reintroduced `gsap.from({opacity: 0})`
 * fails here instead of silently hiding content.
 */
test("no element is gated behind an opacity entrance", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });

  for (const sel of [".ph-h1", ".ph-lede", ".ph-stat"]) {
    const nodes = page.locator(sel);
    const n = await nodes.count();
    expect(n, `${sel} should exist`).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const opacity = await nodes.nth(i).evaluate((el) => getComputedStyle(el).opacity);
      expect(Number(opacity), `${sel}[${i}] must be fully opaque`).toBe(1);
    }
  }
});

/**
 * Pipeline scene: the text list carries all five phases and the key stages (it is the SVG's text
 * alternative), and on wide desktop the toggle swaps the stage view for the agent swimlanes.
 */
test("pipeline lists every phase and stage, and the view toggle works", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  const list = page.locator(".ph-flow-list");
  for (const t of ["Discover", "Design", "Build", "Ship", "Learn"]) await expect(list.locator(".ph-fl-phase", { hasText: t })).toHaveCount(1);
  const names = await list.locator(".ph-fl-steps .ph-fl-name").allTextContents();
  for (const s of ["Opportunity", "Domain", "Gaps", "Design", "SEO", "Front-end analysis", "Product analysis", "Test", "Deploy", "Search appearances", "User behaviour", "Briefs"]) {
    expect(names.some((n) => n.startsWith(s)), s).toBe(true);
  }
  await expect(list).toContainText("Then it loops.");

  const stage = page.locator('svg[data-v="stage"]');
  const agent = page.locator('svg[data-v="agent"]');
  const byStage = page.getByRole("button", { name: "By stage" });
  const byAgent = page.getByRole("button", { name: "By agent" });
  await page.locator(".ph-agents").scrollIntoViewIfNeeded();
  await expect(byStage).toHaveAttribute("aria-pressed", "true");
  await expect(stage).toBeVisible();
  await expect(agent).toBeHidden();
  await byAgent.click();
  await expect(byAgent).toHaveAttribute("aria-pressed", "true");
  await expect(byStage).toHaveAttribute("aria-pressed", "false");
  await expect(agent).toBeVisible();
  await expect(stage).toBeHidden();
  await byStage.focus();
  await page.keyboard.press("Enter");
  await expect(byStage).toHaveAttribute("aria-pressed", "true");
  await expect(stage).toBeVisible();
});
