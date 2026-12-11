import { chromium } from "playwright-core";
import axe from "axe-core";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const base = process.env.QA_URL || "http://127.0.0.1:4321";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
const errors = [];
const context = await browser.newContext({
  reducedMotion: "reduce",
  bypassCSP: true,
});
const page = await context.newPage();
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("404")) errors.push(m.text());
});
const routes = [
  "/",
  "/how-it-works/",
  "/industries/",
  "/for-ai-robotics/",
  "/become-a-data-partner/",
  "/about/",
  "/contact/",
  "/trust/",
  "/privacy/",
  "/terms/",
  "/cookies/",
  "/unsubscribe/",
  "/data-requests/",
  "/thank-you/",
  "/404.html",
];
const links = new Map();
await fs.mkdir("test-results", { recursive: true });
try {
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(base + route);
      assert.equal(response.status(), route === "/404.html" ? 404 : 200);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator("h1").count(), 1);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + " overflow at " + width,
      );
      if (width === 1440 || width === 390) {
        await page.evaluate(axe.source);
        const problems = await page.evaluate(async () =>
          (
            await window.axe.run(document, {
              runOnly: {
                type: "tag",
                values: [
                  "wcag2a",
                  "wcag2aa",
                  "wcag21a",
                  "wcag21aa",
                  "wcag22aa",
                ],
              },
            })
          ).violations.map(
            (v) => v.id + " " + v.nodes.map((n) => n.target).join(","),
          ),
        );
        assert.deepEqual(
          problems,
          [],
          route + " " + width + ": " + problems.join("; "),
        );
      }
      if (width === 1440)
        for (const href of await page
          .locator("a[href]")
          .evaluateAll((nodes) => nodes.map((n) => new URL(n.getAttribute("href"), document.baseURI).href)))
          links.set(href, true);
      await page.screenshot({
        path:
          "test-results/" +
          width +
          "-" +
          (route.replaceAll("/", "") || "home") +
          ".png",
        animations: "disabled",
      });
    }
  }
  for (const href of links.keys()) {
    const url = new URL(href);
    if (url.origin !== new URL(base).origin) continue;
    const response = await page.request.get(url.href);
    assert.equal(
      response.status(),
      url.pathname === "/404.html" ? 404 : 200,
      "Broken link: " + href,
    );
    if (url.hash)
      assert.ok(
        (await response.text()).includes('id="' + url.hash.slice(1) + '"'),
        "Missing anchor " + href,
      );
  }
  await page.goto(base);
  await page.keyboard.press("Tab");
  assert.equal(
    (await page.locator(":focus").textContent()).trim(),
    "Skip to content",
  );
  await page.getByRole("button", { name: "Open menu" }).click();
  assert.ok(await page.locator("dialog").isVisible());
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press("Tab");
    assert.ok(
      await page.evaluate(
        () =>
          document.activeElement === document.body ||
          !!document.activeElement.closest("dialog"),
      ),
    );
  }
  await page.keyboard.press("Escape");
  assert.ok(
    await page
      .getByRole("button", { name: "Open menu" })
      .evaluate((el) => document.activeElement === el),
  );
  await page.getByRole("button", { name: "Next illustration" }).press("Enter");
  assert.equal(
    (await page.locator(".plate-name").textContent()).trim(),
    "Wearable capture rig",
  );
  await page.getByRole("button", { name: "Remember my study" }).click();
  await page.reload();
  assert.equal(
    (await page.locator(".plate-name").textContent()).trim(),
    "Wearable capture rig",
  );
  await page.getByRole("link", { name: "Cookie policy & choices" }).click();
  await page.getByRole("button", { name: "Essentials only" }).click();
  await page.goto(base);
  assert.equal(
    (await page.locator(".plate-name").textContent()).trim(),
    "Aligning a collar on a shaft",
  );
  for (const route of ["/contact/#dataset", "/contact/#partnership", "/contact/#general", "/data-requests/", "/unsubscribe/"]) {
    await page.goto(base + route);
    const formId = new URL(route, base).hash.slice(1);
    const form = formId ? page.locator(`#${formId} form`) : page.locator("form:visible");
    assert.equal(await form.count(), 1);
    assert.ok(await form.isVisible());
    assert.equal(await form.getAttribute("action"), "/api/submit");
    assert.equal(await form.locator('input[type="file"]').count(), 0);
    assert.equal(await form.locator('[name="_next"]').inputValue(), "https://getrawdata.xyz/thank-you/");
    assert.ok(await form.locator('button[type="submit"]').isVisible());
  }
  const standard = await browser.newPage();
  standard.on("pageerror", (e) => errors.push(e.message));
  standard.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await standard.goto(base);
  await standard.getByRole("button", { name: "Next illustration" }).click();
  await standard.goto(base + "/contact/#general");
  await standard.getByRole("button", { name: "Send message" }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    routes.length * 4 +
      " page/viewport checks, " +
      routes.length * 2 +
      " axe audits, " +
      links.size +
      " internal link targets, keyboard, image selector, form configuration, reduced-motion, no-WebGL, CSP and console checks passed.",
  );
} finally {
  await browser.close();
}
