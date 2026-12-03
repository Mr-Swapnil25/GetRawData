import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const site = "https://getrawdata.xyz";
const mime = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  svg: "image/svg+xml",
  gif: "image/gif",
  png: "image/png",
  ico: "image/x-icon",
  webp: "image/webp",
  json: "application/json; charset=utf-8",
  woff: "font/woff",
  woff2: "font/woff2",
  xml: "application/xml",
  txt: "text/plain; charset=utf-8",
};
const assets = {};
async function walk(directory) {
  for (const item of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) await walk(file);
    else {
      const bytes = await fs.readFile(file);
      assets["/" + path.relative("build", file)] = [
        mime[item.name.split(".").pop()] || "application/octet-stream",
        bytes.toString("base64"),
      ];
    }
  }
}
await walk("build");
const pages = Object.keys(assets)
  .filter((p) => p.endsWith("/index.html"))
  .map((p) => p.slice(0, -10))
  .sort();
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  pages.filter((p) => !["/thank-you/", "/submission-help/"].includes(p)).map((p) => "<url><loc>" + site + p + "</loc></url>").join("") +
  "</urlset>";
for (const [file, content] of Object.entries({
  "sitemap.xml": sitemap,
  "llm.txt": await fs.readFile("public/llms.txt", "utf8"),
  "robots.txt": "User-agent: *\nAllow: /\nSitemap: " + site + "/sitemap.xml\n",
})) {
  await fs.writeFile("build/" + file, content);
  assets["/" + file] = [
    mime[file.split(".").pop()],
    Buffer.from(content).toString("base64"),
  ];
}
const hashes = new Set();
for (const [type, data] of Object.values(assets)) {
  if (!type.startsWith("text/html")) continue;
  for (const match of Buffer.from(data, "base64")
    .toString()
    .matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\bsrc=/.test(match[1]) && match[2])
      hashes.add(
        "'sha256-" +
          createHash("sha256").update(match[2]).digest("base64") +
          "'",
      );
  }
}
const headers = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' " +
    [...hashes].join(" ") +
    "; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self' https://formsubmit.co https://getrawdata.xyz; object-src 'none'; base-uri 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
await fs.writeFile(
  "build/_headers",
  "/*\n" +
    Object.entries(headers)
      .map(([k, v]) => "  " + k + ": " + v)
      .join("\n") +
    "\n",
);
await fs.mkdir("dist/server", { recursive: true });
await fs.mkdir("dist/.openai", { recursive: true });
const lib = await fs.readFile("src/lib/enquiry.mjs", "utf8");
const rights = await fs.readFile("src/lib/rights.mjs", "utf8");
const worker = await fs.readFile("scripts/serve-assets.mjs", "utf8");
await fs.writeFile(
  "dist/server/index.js",
  (await fs.readFile("src/lib/submit.mjs", "utf8")) + "\n" + lib +
    "\n" +
    rights +
    "\nconst assets=" +
    JSON.stringify(assets) +
    ";\nconst securityHeaders=" +
    JSON.stringify(headers) +
    ";\n" +
    worker,
);
await fs.copyFile(".openai/hosting.json", "dist/.openai/hosting.json");
console.log(
  "Built " +
    pages.length +
    " canonical routes, a 404, Cloudflare Pages output and a self-contained Site worker.",
);
