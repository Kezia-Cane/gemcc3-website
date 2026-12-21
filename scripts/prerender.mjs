// Writes static HTML for every known route so pages are complete before (and without) scripts.
// vite preview serves /about from about.html and /properties/carmen from properties/carmen.html.
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const { render, prerenderPaths, titleFor } = await import(pathToFileURL(resolve(root, ".ssr/entry-server.js")).href);
const template = await readFile(resolve(dist, "index.html"), "utf8");

// Content-Security-Policy: no third-party hosts, no outgoing requests, no form posts.
const inline = template.match(/<script>([\s\S]*?)<\/script>/);
const hash = createHash("sha256").update(inline[1]).digest("base64");
const csp = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${hash}'`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "object-src 'none'",
].join("; ");

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

for (const path of prerenderPaths) {
  const appHtml = await render(path);
  const html = template
    .replace("<html lang=\"en\">", `<html lang="en" data-prerendered="${path}">`)
    .replace("<!--app-head-->", `<meta http-equiv="Content-Security-Policy" content="${csp}" />`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(titleFor(path))}</title>`)
    .replace("<!--app-html-->", appHtml);
  const file = path === "/" ? "index.html" : `${path.slice(1)}.html`;
  await mkdir(dirname(resolve(dist, file)), { recursive: true });
  await writeFile(resolve(dist, file), html);
  console.log(`prerendered ${path} -> ${file}`);
}
await rm(resolve(root, ".ssr"), { recursive: true, force: true });
