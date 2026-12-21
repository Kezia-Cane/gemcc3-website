import {test, expect, offline} from "./preview"; import type {Page} from "@playwright/test";

/** Records every animation frame: curtain presence, inert state and hero styles. */
async function recordFrames(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __frames: unknown[] };
    w.__frames = [];
    const tick = () => {
      const html = document.documentElement;
      const h1 = document.querySelector<HTMLElement>("#home-title");
      const img = document.querySelector<HTMLElement>('[data-hero="image"]');
      const curtain = document.querySelector<HTMLElement>(".curtain");
      const shell = document.getElementById("shell");
      w.__frames.push({
        t: performance.now(),
        intro: html.getAttribute("data-intro"),
        curtain: !!curtain && getComputedStyle(curtain).display !== "none",
        curtainTransform: curtain ? getComputedStyle(curtain).transform : null,
        inert: shell ? shell.inert : null,
        heading: h1 ? Number(getComputedStyle(h1).opacity) : null,
        image: img ? getComputedStyle(img).transform : null,
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

type Frame = {
  t: number;
  intro: string | null;
  curtain: boolean;
  curtainTransform: string | null;
  inert: boolean | null;
  heading: number | null;
  image: string | null;
};

const scaleOf = (m: string | null) => (m && m.startsWith("matrix(") ? Number(m.slice(7).split(",")[0]) : 1);

test.describe("homepage curtain", () => {
  test("plays once on first direct entry and hands off to the hero with no gap", async ({ page }) => {
    await recordFrames(page);
    await page.goto("/");
    await expect(page.locator(".curtain")).toBeVisible();
    await expect(page.locator(".curtain__promise")).toHaveText("Your Property Investment Is Our Commitment");
    await expect(page.locator(".curtain")).toBeHidden({ timeout: 4000 });
    await page.waitForTimeout(900);
    const { frames, t0 } = await page.evaluate(() => ({
      frames: (window as unknown as { __frames: Frame[] }).__frames,
      t0: (window as unknown as { __introT0: number }).__introT0,
    }));

    const during = frames.filter((f) => f.intro === "play" && f.inert !== null);
    expect(during.length).toBeGreaterThan(20);
    // Background is inert and the heading stays hidden while the curtain is up.
    expect(during.every((f) => f.inert === true)).toBe(true);
    expect(during.every((f) => (f.heading ?? 0) < 0.01)).toBe(true);
    // The photo waits underneath at 1.035.
    expect(scaleOf(during[during.length - 1].image)).toBeCloseTo(1.035, 2);

    const firstAfter = frames.findIndex((f, i) => i > 0 && f.intro === null && frames[i - 1].intro === "play");
    expect(firstAfter).toBeGreaterThan(0);
    const handoff = frames[firstAfter];
    const elapsed = handoff.t - t0;
    console.log(`curtain removed at ${elapsed.toFixed(0)} ms after first paint gate`);
    expect(elapsed).toBeGreaterThan(2300);
    expect(elapsed).toBeLessThan(2700);
    // Same frame: overlay gone, page released, hero starting from its initial state (no flash of the final frame).
    expect(handoff.curtain).toBe(false);
    expect(handoff.inert).toBe(false);
    expect(handoff.heading).toBeLessThan(0.25);
    expect(scaleOf(handoff.image)).toBeGreaterThan(1.02);
    // The hero animates immediately: within ~3 frames the heading is moving.
    const next = frames.slice(firstAfter, firstAfter + 4);
    expect(next.some((f) => (f.heading ?? 0) > 0.01)).toBe(true);
    // And settles to the final state.
    const last = frames[frames.length - 1];
    expect(last.heading).toBe(1);
    expect(scaleOf(last.image)).toBe(1);
  });

  test("does not replay on a return visit in the same tab", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".curtain")).toBeHidden({ timeout: 4000 });
    await page.goto("/about");
    await page.goto("/");
    await expect(page.locator("#home-title")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-intro"))).toBe(false);
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-intro"))).toBe(false);
  });

  test("skips on other routes, fragment links and history restores", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator("h1")).toHaveText("Our team in Cagayan de Oro");
    expect(await page.locator(".curtain").count()).toBe(0);
    // A deep link first, then the homepage through the app, does not play it.
    await page.getByRole("link", { name: /^GEMCC3 Brokerage & Realty/ }).click();
    await expect(page.locator("#home-title")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-intro"))).toBe(false);
  });

  test("skips with a fragment", async ({ page }) => {
    await page.goto("/#team-title");
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-intro"))).toBe(false);
  });

  test("skips under reduced motion", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage(); await offline(page);
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-intro"))).toBe(false);
    await expect(page.locator("#home-title")).toHaveCSS("opacity", "1");
    await ctx.close();
  });

  test("skips when session storage is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "sessionStorage", {
        get() {
          throw new Error("blocked");
        },
      });
    });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-intro"))).toBe(false);
    await expect(page.locator("#home-title")).toBeVisible();
  });

  test("keyboard skip ends instantly and moves focus to the heading", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".curtain")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator(".curtain")).toHaveCount(0);
    await expect(page.locator("#home-title")).toBeFocused();
    await expect(page.locator("#home-title")).toHaveCSS("opacity", "1");
    expect(await page.evaluate(() => document.getElementById("shell")!.inert)).toBe(false);
  });

  test("Escape skips", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".curtain")).toBeVisible();
    await page.waitForTimeout(300);
    await page.keyboard.press("Escape");
    await expect(page.locator(".curtain")).toHaveCount(0);
    await expect(page.locator("#home-title")).toBeFocused();
  });

  test("pointer skip works", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Skip intro" }).click();
    await expect(page.locator(".curtain")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "See properties" })).toHaveCSS("opacity", "1");
  });

  test("a slow hero image does not delay the sequence", async ({ page }) => {
    await page.route(/upper-balulang-\d+\.jpg$/, async (route) => {
      await new Promise((r) => setTimeout(r, 5000));
      await route.continue();
    });
    const start = Date.now();
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.locator(".curtain")).toBeVisible();
    await expect(page.locator(".curtain")).toBeHidden({ timeout: 4000 });
    expect(Date.now() - start).toBeLessThan(3600);
    await expect(page.locator("#home-title")).toBeVisible();
  });

  test("a failed hero image shows the finished hero on a neutral background", async ({ page }) => {
    await page.route(/upper-balulang-\d+\.jpg$/, (route) => route.abort());
    await page.goto("/");
    await expect(page.locator(".curtain")).toBeHidden({ timeout: 4000 });
    await expect(page.locator(".hero .photo__fallback")).toBeVisible();
    await expect(page.locator("#home-title")).toHaveCSS("opacity", "1", { timeout: 1500 });
  });

  test("if scripts fail, the watchdog removes the curtain and the static page remains", async ({ page }) => {
    await page.route(/\/assets\/.*\.js$/, (route) => route.abort());
    await page.goto("/");
    await expect(page.locator(".curtain")).toBeVisible();
    await expect(page.locator(".curtain")).toBeHidden({ timeout: 3800 });
    await expect(page.locator("#home-title")).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore all six examples" })).toBeVisible();
  });

  test("navigating away mid-curtain cleans up", async ({ page }) => {
    await page.goto("/about");
    await page.evaluate(() => sessionStorage.removeItem("gemcc3.intro"));
    await page.goto("/");
    await expect(page.locator(".curtain")).toBeVisible();
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("Our team in Cagayan de Oro");
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-intro"))).toBe(false);
  });

  test("landscape and 320px keep the message readable", async ({ browser }) => {
    for (const viewport of [
      { width: 320, height: 640 },
      { width: 844, height: 390 },
    ]) {
      const ctx = await browser.newContext({ viewport });
      const page = await ctx.newPage(); await offline(page);
      await page.goto("/");
      await page.waitForTimeout(700);
      const box = await page.locator(".curtain__group").boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
      const skip = await page.getByRole("button", { name: "Skip intro" }).boundingBox();
      expect(skip!.height).toBeGreaterThanOrEqual(44);
      await page.screenshot({ path: `qa/screens/curtain-${viewport.width}x${viewport.height}.png` });
      await ctx.close();
    }
  });
});


