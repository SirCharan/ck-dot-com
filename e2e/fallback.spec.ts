import { expect, test } from "@playwright/test";

/**
 * Reduced-motion + mobile fallback contract: on a 375px phone viewport with
 * prefers-reduced-motion the landing renders its real content statically.
 * No Lenis, no custom cursor, no pinned scenes; the hero backdrop is one canvas
 * drawn as a still frame.
 */
test.use({
  viewport: { width: 375, height: 812 },
  reducedMotion: "reduce",
});

test("mobile + reduced-motion renders static content, native scroll and cursor", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.locator("h1")).toContainText("I build AI products");
  const lede = page.locator(".ph-lede");
  await expect(lede).toBeVisible();
  expect(Number(await lede.evaluate((el) => getComputedStyle(el).opacity))).toBe(1);

  await page.waitForTimeout(1500);
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/lenis/);
  await expect(html).not.toHaveClass(/paper-cursor-on/);

  // the no-JS / reduced-motion pipeline list is visible and complete
  await expect(page.getByRole("link", { name: "kundliscore.com" })).toBeVisible();
  // both text views of the pipeline are readable
  await expect(page.locator(".ph-fl-phase", { hasText: "Learn" })).toBeVisible();
  await expect(page.getByText("By agent: 25 roles")).toBeVisible();
});

test("no horizontal scroll at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(sw).toBeLessThanOrEqual(iw);
});
