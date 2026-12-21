import { test, expect } from "./preview";
test("replay and motion on scroll",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Skip intro"}).click();
 await page.locator(".guidance").scrollIntoViewIfNeeded();
 await expect(page.locator(".guidance__head")).toHaveClass(/arrive/);
 await page.getByRole("button",{name:"Replay intro"}).click();
 await expect(page.locator(".curtain")).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(page.locator(".curtain")).toBeHidden();
});
test("review captures",async({page})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>sessionStorage.setItem("gemcc3.intro","1"));
 for (const width of [390,1440,360,768]) {
  await page.setViewportSize({width,height:width<600?844:900});
  for(const slug of ["","properties","owners","about","contact","properties/upper-balulang","properties/city-condo","nope"]) {
   await page.goto("/"+slug);
   await page.evaluate(async()=>{
    await document.fonts.ready;
    for(let y=0;y<document.body.scrollHeight;y+=550){scrollTo(0,y);await new Promise(r=>requestAnimationFrame(r))}
    scrollTo(0,0);
    await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));
   });
   await page.waitForTimeout(970);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
   await page.screenshot({fullPage:true,path:"qa/screens/"+(slug||"home").replaceAll("/","_")+"-"+width+".png"});
  }
 }
});
