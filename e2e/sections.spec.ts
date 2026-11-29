import { expect, test } from "@playwright/test";

/**
 * Paper redesign of /dhan, /delta, /markets and /blog: each renders its heading and key
 * content, /blog uses the shared nav with Writing current, a post renders title and body,
 * and none of them scroll sideways at phone width.
 */
test("/dhan renders heading, figures and the calendar region", async ({ page }) => {
  await page.goto("/dhan", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Daily P&L" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Month by month" })).toBeVisible();
  await expect(page.getByText(/not investment advice/i)).toBeVisible();
});

test("/delta renders its heading, roles and shipped list", async ({ page }) => {
  await page.goto("/delta", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: /Delta Exchange/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Roles" })).toBeVisible();
  await expect(page.getByText("AI Product Manager").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "writing", exact: true })).toHaveAttribute("href", "/blog");
});

test("/markets renders its heading, Stocky figures and builds", async ({ page }) => {
  await page.goto("/markets", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: /Indian markets/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Stocky AI" })).toBeVisible();
  await expect(page.getByText("₹16.57L").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Builds" })).toBeVisible();
});

test("/blog uses the shared nav with Writing current and lists posts", async ({ page }) => {
  await page.goto("/blog", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: "Writing" })).toBeVisible();
  await expect(page.locator(".ph-nav-link[aria-current='page']")).toHaveText("Writing");
  expect(await page.locator("main a[href^='/blog/']").count()).toBeGreaterThan(10);
  await expect(page.locator("link[rel='alternate'][type='application/rss+xml']")).toHaveCount(1);
});

test("a blog post renders its title and body", async ({ page }) => {
  await page.goto("/blog/stocky-ai", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1, name: /Money Printer/ })).toBeVisible();
  await expect(page.getByText("Claude launched its MCP Server")).toBeVisible();
  await expect(page.locator(".ph-nav-link[aria-current='page']")).toHaveText("Writing");
});

test.describe("phone width", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const route of ["/dhan", "/delta", "/markets", "/blog", "/blog/hype-trade", "/blog/stocky-insights"]) {
    test(`${route} has no horizontal scroll`, async ({ page }) => {
      await page.goto(route, { waitUntil: "networkidle" });
      const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(sw).toBeLessThanOrEqual(iw);
    });
  }
});

test("blog feed and markdown endpoints still serve", async ({ request }) => {
  const feed = await request.get("/blog/feed.xml");
  expect(feed.status()).toBe(200);
  expect(await feed.text()).toContain("<rss");
  const md = await request.get("/blog/md/hype-trade");
  expect(md.status()).toBe(200);
});
