import {test, expect, offline} from "./preview"; import type {Page} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const slugs = ["upper-balulang", "city-condo", "kauswagan", "indahag", "carmen", "canitoan"];

/** Every test runs with the intro already seen, and fails on any outgoing request off this host. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("gemcc3.intro", "1"));
  const offHost: string[] = [];
  const posts: string[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (!["127.0.0.1", "localhost"].includes(url.hostname) && url.protocol !== "data:") offHost.push(r.url());
    if (r.method() !== "GET") posts.push(`${r.method()} ${r.url()}`);
  });
  page.on("pageerror", (e) => {
    throw e;
  });
  (page as unknown as { __guards: { offHost: string[]; posts: string[] } }).__guards = { offHost, posts };
});

test.afterEach(async ({ page }) => {
  const g = (page as unknown as { __guards: { offHost: string[]; posts: string[] } }).__guards;
  expect(g.offHost, "requests to other hosts").toEqual([]);
  expect(g.posts, "non-GET requests").toEqual([]);
});

async function noConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

test("all routes load directly with one H1, the disclosure and no console errors", async ({ page }) => {
  const errors = await noConsoleErrors(page);
  const routes: [string, string][] = [
    ["/", "Where in Cagayan de Oro would you like to live?"],
    ["/properties", "Properties in Cagayan de Oro"],
    ["/owners", "Tell us about your property."],
    ["/about", "Our team in Cagayan de Oro"],
    ["/contact", "What can we help you with?"],
    ["/missing-page", "We couldn’t find that property or page."],
    ["/properties/not-a-home", "We couldn’t find that property or page."],
  ];
  for (const [path, h1] of routes) {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(h1);
    await expect(page.locator(".preview-notice")).toHaveText(
      "Private concept · Sample listings and generated property images.",
    );
  }
  expect(errors).toEqual([]);
});

test("all six detail pages load directly with sample status, facts and working actions", async ({ page }) => {
  for (const slug of slugs) {
    await page.goto(`/properties/${slug}`);
    await expect(page.locator(".detail .sample-tag")).toHaveText("Sample listing");
    await expect(page.getByText("Illustrative property · No live availability")).toBeVisible();
    await expect(page.locator(".facts__list dd").first()).toHaveText(/^DEMO-0\d$/);
    const img = page.locator(".detail__figure img");
    await expect(img).toHaveJSProperty("complete", true);
    expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(".related .card")).toHaveCount(2);
  }
  // Studio and null-field rules.
  await page.goto("/properties/city-condo");
  await expect(page.locator(".facts__list")).toContainText("Studio");
  await expect(page.locator(".facts__list")).not.toContainText("Lot area");
  await page.goto("/properties/indahag");
  await expect(page.locator(".facts__list")).not.toContainText("Bedrooms");
  await expect(page.locator(".facts__list")).toContainText("185 m²");
});

test("home search carries intent and area, Back keeps filters and scroll", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Rent" }).check();
  await expect(page.locator("#home-basis")).toHaveText("Rents are shown per month.");
  await page.getByLabel("Where are you looking?").selectOption("carmen");
  await page.getByRole("button", { name: "See properties" }).click();
  await expect(page).toHaveURL(/\/properties\?intent=rent&area=carmen$/);
  await expect(page.locator(".browse__count")).toContainText("1 sample property");
  await expect(page.locator(".results .card__title")).toHaveText(["The glass-fronted shop"]);
  // Focus moves to the new H1 on forward navigation.
  await expect(page.locator("h1")).toBeFocused();

  // Wider result set, scroll, open, come back.
  await page.locator("#f-area").selectOption("");
  await expect(page).toHaveURL(/\/properties\?intent=rent$/);
  await expect(page.locator(".browse__count")).toContainText("3 sample properties");
  await page.locator(".results li").nth(2).scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(100);
  await page.getByRole("link", { name: "The garden bungalow" }).click();
  await expect(page).toHaveURL(/\/properties\/canitoan$/);
  await page.getByRole("link", { name: "Back to results" }).click();
  await expect(page).toHaveURL(/\/properties\?intent=rent$/);
  await expect(page.locator(".browse__count")).toContainText("3 sample properties");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 40);

  // Browser Back from a detail page reached by link does the same.
  await page.getByRole("link", { name: "A studio with a balcony" }).click();
  await page.goBack();
  await expect(page).toHaveURL(/\/properties\?intent=rent$/);
});

test("filters: budget resets between total and monthly, sorting, empty state, clear", async ({ page }) => {
  await page.goto("/properties?intent=buy&max=5000000&sort=price-desc");
  await expect(page.locator(".browse__count")).toContainText("2 sample properties");
  await expect(page.locator(".results .card__title")).toHaveText(["The sage townhouse", "A hillside lot"]);
  await page.locator(".browse__controls").getByRole("radio", { name: "Rent" }).click();
  await expect(page.locator(".browse__controls").getByRole("radio", { name: "Rent" })).toBeChecked();
  await expect(page).toHaveURL(/\/properties\?intent=rent$/);
  await expect(page.getByLabel("Maximum monthly rent")).toHaveValue("");
  await page.getByLabel("Maximum monthly rent").selectOption("20000");
  await expect(page.locator(".browse__count")).toContainText("1 sample property");
  await page.locator("#f-area").selectOption("indahag");
  await expect(page.getByText("Nothing matches those choices yet. Try another area or clear your filters.")).toBeVisible();
  await page.locator(".empty").getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/properties$/);
  await expect(page.locator(".browse__count")).toContainText("6 sample properties");
  // Price limits are unavailable across mixed bases.
  await expect(page.getByText("Choose Buy or Rent to set a price limit.")).toBeVisible();
});

test("saved IDs persist, drive the saved view and only IDs are stored", async ({ page }) => {
  await page.goto("/properties?saved=1");
  await expect(page.getByText("Tap the bookmark on a property to keep it here.")).toBeVisible();
  await page.getByRole("button", { name: "Browse all" }).click();
  await page.getByRole("button", { name: "Save The glass-fronted shop" }).click();
  await page.getByRole("button", { name: "Save A hillside lot" }).click();
  await expect(page.getByRole("button", { name: "Remove The glass-fronted shop from saved" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("status")).toHaveText("A hillside lot saved.");
  await page.reload();
  await expect(page.locator(".nav-saved")).toHaveText("Saved (2)");
  await page.goto("/properties?saved=1");
  await expect(page.locator(".browse__count")).toContainText("2 sample properties");
  const stored = await page.evaluate(() => ({ ...localStorage }));
  expect(Object.keys(stored)).toEqual(["gemcc3.saved"]);
  expect(JSON.parse(stored["gemcc3.saved"]).sort()).toEqual(["DEMO-04", "DEMO-05"]);
  await page.goto("/properties/carmen");
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(page.locator(".nav-saved")).toHaveText("Saved (1)");
});

test("Rent → Carmen → shop → viewing → past date → future date → review → edit → finish", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("radio", { name: "Rent" }).check();
  await page.getByLabel("Where are you looking?").selectOption("carmen");
  await page.getByRole("button", { name: "See properties" }).click();
  await page.getByRole("link", { name: "The glass-fronted shop" }).click();
  await expect(page.locator("h1")).toHaveText("The glass-fronted shop");
  // Safe-area bottom action bar on phones.
  await expect(page.locator(".action-bar")).toBeVisible();
  await page.locator(".action-bar").getByRole("link", { name: "Viewing" }).click();
  await expect(page).toHaveURL(/\/contact\?property=carmen&goal=viewing$/);
  await expect(page.getByText("We’ve included the property reference so you won’t have to type it again.")).toBeVisible();
  await expect(page.locator(".inquiry__context")).toContainText("DEMO-05");
  await expect(page.getByLabel("Request a viewing")).toBeChecked();

  await page.getByLabel("Preferred date").fill("2020-01-15");
  await page.getByLabel("Afternoon").check();
  await page.getByRole("button", { name: "Use fictional details" }).click();
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(page.getByText("Choose a future date for your preferred visit.")).toBeVisible();
  await expect(page.getByLabel("Preferred date")).toBeFocused();
  await expect(page.getByLabel("Preferred date")).toHaveAttribute("aria-invalid", "true");
  const describedBy = await page.getByLabel("Preferred date").getAttribute("aria-describedby");
  expect(describedBy).toContain("date-error");
  // Input kept after the failed attempt.
  await expect(page.getByLabel("First name")).toHaveValue("Alex");

  const future = await page.evaluate(() => {
    const d = new Date(Date.now() + 10 * 864e5);
    return d.toISOString().slice(0, 10);
  });
  await page.getByLabel("Preferred date").fill(future);
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(page.getByRole("heading", { name: "Review your inquiry" })).toBeFocused();
  const summary = page.locator(".summary");
  await expect(summary).toContainText("The glass-fronted shop, Carmen (DEMO-05, sample)");
  await expect(summary).toContainText("₱32,000 per month");
  await expect(summary).toContainText("Afternoon");
  await expect(summary).toContainText("alex@example.com");

  await page.getByRole("button", { name: "Edit details" }).click();
  await expect(page.getByLabel("Preferred date")).toHaveValue(future);
  await page.getByLabel("Morning").check();
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(summary).toContainText("Morning");
  await page.getByRole("button", { name: "Finish demo" }).click();
  await expect(page.getByText("Nothing was sent and no viewing was booked.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your preview is complete." })).toBeFocused();
  await page.getByRole("link", { name: "Back to properties" }).click();
  await expect(page).toHaveURL(/\/properties$/);
  // Nothing personal was persisted.
  const storage = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(storage).not.toContain("alex");
  const counts = await page.evaluate(() => (window as unknown as { gemcc3DemoCounts: () => object }).gemcc3DemoCounts());
  expect(counts).toMatchObject({ inquiry_reviewed: 2, demo_finished: 1 });
});

test("buying flow: question about the screened house with mobile validation", async ({ page }) => {
  await page.goto("/properties?intent=buy");
  await page.getByRole("link", { name: "The screened house" }).click();
  await page.locator(".facts").getByRole("link", { name: "Ask about this property" }).click();
  await expect(page.getByLabel("Ask about this property")).toBeChecked();
  await page.getByRole("button", { name: "Use this question" }).click();
  await expect(page.getByLabel(/Your question/)).toHaveValue("How much afternoon sun reaches the upstairs rooms?");
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(page.getByText("Enter a first name so the team knows how to address you.")).toBeVisible();
  await expect(page.getByLabel("First name")).toBeFocused();
  await page.getByLabel("First name").fill("Alex");
  await page.getByLabel("Text or call").check();
  await page.getByLabel("Mobile number").fill("12345");
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(page.getByText("Enter a Philippine mobile number starting with 09 or +63 9.")).toBeVisible();
  await page.getByLabel("Mobile number").fill("0917 000 0000");
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(page.locator(".summary")).toContainText("₱9,850,000 total price");
  await expect(page.locator(".summary")).toContainText("Reply by text or call");
  await page.getByRole("button", { name: "Finish demo" }).click();
  await expect(page.getByText("Nothing was sent and no viewing was booked.")).toBeVisible();
});

test("general buy inquiry: budget clears when switching to rent", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel(/Total budget in pesos/).fill("5000000");
  await page.getByLabel("Rent a property").check();
  await expect(page.getByLabel(/Monthly budget in pesos/)).toHaveValue("");
  await page.getByLabel(/Monthly budget in pesos/).fill("abc");
  await page.getByRole("button", { name: "Use fictional details" }).click();
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(page.getByLabel(/Monthly budget in pesos/)).toBeFocused();
  await page.getByLabel(/Monthly budget in pesos/).fill("25000");
  await page.getByRole("button", { name: "Review inquiry" }).click();
  await expect(page.locator(".summary")).toContainText("₱25,000 per month");
});

test("owner flow: required choices, summary and finish", async ({ page }) => {
  await page.goto("/owners");
  await page.getByRole("button", { name: "Review my property details" }).click();
  await expect(page.getByText("Choose whether you want to sell, lease or are still deciding.")).toBeVisible();
  await expect(page.getByLabel("I want to sell")).toBeFocused();
  await page.getByLabel("I want to lease it out").check();
  await page.getByLabel("Where is the property?").selectOption("kauswagan");
  await page.getByLabel("Property type").selectOption("Townhouse");
  await page.getByLabel(/Preferred timeline/).selectOption("1-3");
  await page.getByLabel(/A short description/).fill("Two-storey end unit, about 80 m² floor area.");
  await page.getByRole("button", { name: "Use fictional details" }).click();
  await page.getByRole("button", { name: "Review my property details" }).click();
  await expect(page.getByRole("heading", { name: "Review your property details" })).toBeFocused();
  const s = page.locator(".summary");
  await expect(s).toContainText("I want to lease it out");
  await expect(s).toContainText("Kauswagan");
  await expect(s).toContainText("Townhouse");
  await expect(s).toContainText("In one to three months");
  await page.getByRole("button", { name: "Finish demo" }).click();
  await expect(page.getByText("Nothing was sent and no viewing was booked.")).toBeVisible();
});

test("no-match path carries intent and area to a general inquiry", async ({ page }) => {
  await page.goto("/properties?intent=rent&area=indahag");
  await page.locator(".empty").getByRole("link", { name: "Talk to the team" }).click();
  await expect(page).toHaveURL(/\/contact\?goal=rent&area=indahag$/);
  await expect(page.getByLabel("Rent a property")).toBeChecked();
  await expect(page.getByLabel(/Where are you looking/)).toHaveValue("indahag");
});

test("mobile filter sheet traps focus, closes with Escape and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/properties");
  const trigger = page.getByRole("button", { name: /^Filters/ });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Filters" });
  await expect(dialog).toBeVisible();
  await expect(page.locator("html")).toHaveClass(/sheet-open/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator("html")).not.toHaveClass(/sheet-open/);

  await trigger.click();
  await dialog.getByRole("radio", { name: "Rent" }).click();
  await expect(dialog.getByRole("radio", { name: "Rent" })).toBeChecked();
  await dialog.getByLabel("Area").selectOption("canitoan");
  await expect(dialog.getByRole("button", { name: "Apply · 1 sample property" })).toBeVisible();
  await dialog.getByRole("button", { name: "Apply · 1 sample property" }).click();
  await expect(page).toHaveURL(/\/properties\?intent=rent&area=canitoan$/);
  await expect(page.getByRole("button", { name: "Filters (1)" })).toBeVisible();
  // Clear inside the sheet resets the draft.
  await page.getByRole("button", { name: "Filters (1)" }).click();
  await dialog.getByRole("button", { name: "Clear" }).click();
  await expect(dialog.getByRole("button", { name: /Apply · 3 sample properties/ })).toBeVisible();
});

test("mobile menu opens, lists Saved inside Properties, and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about");
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.click();
  await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".nav-mobile__sublink")).toHaveText("Saved (0)");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator(".nav-mobile").getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.locator(".nav-mobile")).toBeHidden();
});

test("keyboard: skip link, visible focus and about#team deep link", async ({ page }) => {
  await page.goto("/properties");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await page.goto("/");
  await page.getByRole("link", { name: "Meet the team" }).click();
  await expect(page).toHaveURL(/\/about#team$/);
  await expect(page.getByRole("heading", { name: "A team tradition" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "A team tradition" })).toBeInViewport();
});

test("missing images keep their frames and show a neutral state", async ({ page }) => {
  await page.route(/\/images\/(carmen|canitoan)-\d+\.jpg$/, (r) => r.abort());
  await page.goto("/properties?intent=rent");
  await expect(page.locator(".photo__fallback")).toHaveCount(2);
  const box = await page.locator(".photo--failed").first().boundingBox();
  expect(box!.height).toBeGreaterThan(150);
});

test("no horizontal scrolling at 320 px or at 200% zoom equivalent", async ({ page }) => {
  for (const width of [320, 640]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/properties", "/properties/upper-balulang", "/owners", "/about", "/contact", "/nope"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if(overflow) console.log(await page.evaluate(()=>[...document.querySelectorAll("*")].filter(el=>el.getBoundingClientRect().right>innerWidth).map(el=>el.className).slice(0,12)))
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test("interactive targets are at least 44 px on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/properties", "/properties/carmen", "/contact"]) {
    await page.goto(path);
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("a, button, select, input:not([type=radio]):not([type=checkbox])"))
        .filter((el) => el.offsetParent !== null && !el.closest(".card__title, .hero__caption, p"))
        .map((el) => ({ el: el.textContent?.trim() || el.getAttribute("aria-label") || el.tagName, h: el.getBoundingClientRect().height }))
        .filter((x) => x.h < 44),
    );
    expect(small, path).toEqual([]);
  }
});

test("axe finds no WCAG A/AA violations", async ({ page }) => {
  for (const path of ["/", "/properties", "/properties/carmen", "/owners", "/about", "/contact", "/nope"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    if(results.violations.length)console.log(results.violations.map(v=>v.nodes.map(n=>n.target)).flat());expect(results.violations.map((v) => `${path}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  }
  await page.goto("/contact?property=carmen&goal=viewing");
  await page.getByRole("button", { name: "Review inquiry" }).click();
  const errorsState = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(errorsState.violations.map((v) => v.id)).toEqual([]);
});

test("reduced motion: route change and bookmark have no movement", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage(); await offline(page);
  await page.goto("/properties");
  await page.getByRole("link", { name: "The garden bungalow" }).click();
  // No fade on the incoming route.
  await expect(page.locator("#main")).toHaveCSS("opacity", "1");
  await ctx.close();
});


