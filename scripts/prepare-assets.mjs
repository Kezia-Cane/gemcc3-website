// Copies the selected brand and property images into public/images.
// Originals in the studio folder are only ever read.
import { copyFile, mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const out = resolve(root, "website/public/images");
await mkdir(out, { recursive: true });

const slugs = ["upper-balulang", "city-condo", "kauswagan", "indahag", "carmen", "canitoan"];
for (const s of slugs) {
  for (const w of [720, 1536]) await copyFile(`${root}/03-photography/web/${s}-${w}.jpg`, `${out}/${s}-${w}.jpg`);
  // A middle size keeps high-density phones off the 1536 file.
  await sharp(`${root}/03-photography/masters/${s}.png`).resize(1100).jpeg({ quality: 78, mozjpeg: true }).toFile(`${out}/${s}-1100.jpg`);
}

await copyFile(`${root}/06-brand/identity-04.jpg`, `${out}/seal.jpg`);

// Full, uncropped team portrait.
for (const w of [800, 1400, 2048])
  await sharp(`${root}/06-brand/identity-01.png`).resize(w).jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}/team-${w}.jpg`);

// Outreach detail: cropped to the packed bags so that no one is identifiable.
for (const w of [720, 1290])
  await sharp(`${root}/06-brand/anniversary-20.jpg`).extract({ left: 360, top: 480, width: 1290, height: 860 }).resize(w).jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}/outreach-${w}.jpg`);

// The sample inventory is copied unchanged; image paths are mapped at runtime.
await copyFile(`${root}/02-inventory/properties.json`, resolve(root, "website/src/data/properties.json"));

const brand = resolve(root, "06-brand/02-design");
for (const style of ["blueprint", "neighborhood", "awards", "sunrise"]) {
  for (const size of ["desktop","mobile"]) {
    const name = style + "-" + size + ".jpg";
    await copyFile(resolve(brand, "web", name), resolve(out, name));
  }
}
for (const icon of ["key","calendar","documents","property-search","pin","handover"]) {
  await copyFile(resolve(brand, "mobile-png", icon + ".png"), resolve(out, icon + ".png"));
}

// Dimensional enamel illustrations: 320 px WebP for composed sections (from the 400 px masters),
// alongside the 144 px mobile PNGs above for small inline use.
await mkdir(resolve(out, "icons"), { recursive: true });
for (const icon of ["key","calendar","documents","property-search","pin","handover","house","condo","chat","medal","trophy","map","compass","partnership","door","palm"]) {
  await sharp(resolve(brand, "png", icon + ".png")).resize(320).webp({ quality: 84, alphaQuality: 90 }).toFile(resolve(out, "icons", icon + ".webp"));
}
