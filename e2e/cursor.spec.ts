import { expect, test, type Page } from "@playwright/test";

/**
 * Custom cursor (dot + trailing ring). The native cursor is hidden only after the first real
 * pointermove; buttons morph the ring, chart scrubbers swap it for a crosshair, data-cursor
 * elements show a label. Reduced motion and touch keep the native cursor.
 */
const PAGES = ["/", "/stocky-signals", "/track-record", "/claude-browse"];

const native = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).cursor);
const live = (page: Page) => page.locator(".pc-root[data-live='1']");

for (const path of PAGES) {
  test(`desktop ${path}: native cursor stays until the first move, then the custom one takes over`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await expect(page.locator("html")).not.toHaveClass(/paper-cursor-on/);
    expect(await native(page)).not.toBe("none");
    await page.mouse.move(300, 300);
    await page.mouse.move(320, 310);
    await expect(live(page)).toHaveCount(1);
    await expect(page.locator("html")).toHaveClass(/paper-cursor-on/);
    expect(await native(page)).toBe("none");
  });
}

test("a data-cursor element shows its label in the ring", async ({ page }) => {
  await page.goto("/stocky-signals", { waitUntil: "networkidle" });
  const card = page.locator("#plans .sg-st-btn").first();
  await card.scrollIntoViewIfNeeded();
  const b = (await card.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.move(b.x + b.width / 2 + 4, b.y + b.height / 2 + 4);
  await expect(page.locator(".pc-root")).toHaveAttribute("data-s", "label");
  await expect(page.locator(".pc-label")).toHaveText("Open");
});

test("hovering a button morphs the ring to the button state", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const btn = page.locator("a", { hasText: "Book a call" }).first();
  const b = (await btn.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.move(b.x + b.width / 2 + 2, b.y + b.height / 2);
  await expect(page.locator(".pc-root")).toHaveAttribute("data-s", "button");
});

test("hovering a chart scrubber gives the crosshair state", async ({ page }) => {
  await page.goto("/track-record", { waitUntil: "networkidle" });
  const hit = page.locator(".tr-hit").first();
  await hit.scrollIntoViewIfNeeded();
  const b = (await hit.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.move(b.x + b.width / 2 + 5, b.y + b.height / 2);
  await expect(page.locator(".pc-root")).toHaveAttribute("data-s", "chart");
});

test.describe("reduced motion", () => {
  test("keeps the native cursor", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.mouse.move(300, 300);
    await page.mouse.move(320, 310);
    await page.waitForTimeout(300);
    await expect(live(page)).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/paper-cursor-on/);
    expect(await native(page)).not.toBe("none");
  });
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("keeps the native cursor", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    await expect(live(page)).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/paper-cursor-on/);
  });
});
