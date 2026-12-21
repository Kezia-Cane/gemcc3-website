import { test as base,expect } from "@playwright/test";
import { existsSync } from "node:fs";
import { resolve,sep } from "node:path";
export {expect};
export async function offline(page: import("@playwright/test").Page) {
  await page.context().route("http://127.0.0.1:4173/**",async route=>{
    let pathname=decodeURIComponent(new URL(route.request().url()).pathname);
    let file=resolve("dist","."+pathname);
    if (!file.startsWith(resolve("dist")+sep) && file!==resolve("dist")) return route.abort();
    if(pathname==="/")file=resolve("dist/index.html");
    else if(existsSync(file+".html"))file+=".html";
    if(!existsSync(file))file=resolve("dist/404.html");
    await route.fulfill({path:file});
  });
}
export const test=base.extend({page:async({page},use)=>{
  await offline(page);
  await use(page);
}});
