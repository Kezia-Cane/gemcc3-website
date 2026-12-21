// Full-page screenshots of every route at the four QA widths -> qa/screens.
import { chromium } from "@playwright/test";
const base = process.env.BASE ?? "http://127.0.0.1:4173";
const widths = (process.env.WIDTHS ?? "360,390,768,1440").split(",").map(Number);
const pages = (process.env.PAGES ??
  "/,/properties,/properties/upper-balulang,/properties/city-condo,/owners,/about,/contact,/nope").split(",");
const browser = await chromium.launch({ channel: "chrome" });
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 800 : 900 }, deviceScaleFactor: 1 });
  // Mark the intro as seen so screenshots show the finished page; the curtain is tested separately.
  await ctx.addInitScript(() => sessionStorage.setItem("gemcc3.intro", "off"));
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
      window.scrollTo(0, 0);
    });
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }))));
    await page.waitForTimeout(1400);
    const name = (p === "/" ? "home" : p.slice(1).replace(/\//g, "_")) + `-${w}.png`;
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.screenshot({ path: `qa/screens/${name}`, fullPage: process.env.FOLD ? false : true });
    console.log(name, overflow > 0 ? `HORIZONTAL OVERFLOW ${overflow}px` : "ok");
  }
  await ctx.close();
}
await browser.close();
