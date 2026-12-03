import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";

const requireTools = createRequire(resolve(process.env.OW_BROWSER_TOOLS, "package.json"));
const { chromium } = requireTools("playwright");
const axePath = requireTools.resolve("axe-core/axe.min.js");
const origin = new URL(process.env.OW_BROWSER_ORIGIN ?? "http://127.0.0.1:3290");
assert.ok(["localhost", "127.0.0.1"].includes(origin.hostname));
const evidence = resolve(process.env.OW_BROWSER_EVIDENCE ?? "/tmp/xk-services-browser");
await mkdir(evidence, { recursive: true });
const executablePath = process.env.XK_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath ? { executablePath, args: ["--no-sandbox", "--disable-dev-shm-usage"] } : {});
const categories = ["website-development", "java-enterprise", "system-integration", "ai-automation", "cloud-infrastructure"];
const anchors = ["main-content", "service-overview", "service-plans", "pricing-guide", ...categories, "service-combinations", "services-process", "services-next-step"];
const order = ["services-page-title", ...categories.map(id => id + "-title"), "services-process-title", "service-combinations-title", "services-next-step-title"];
try {
  for (const width of [320, 375, 768, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const url = new URL("/services/", origin).href;
    assert.ok((await page.goto(url)).ok());
    assert.deepEqual(await page.locator("main > section").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-labelledby"))), order);
    for (const anchor of anchors) assert.equal(await page.locator("#" + anchor).count(), 1, anchor);
    assert.equal(await page.locator("#service-plans [data-service-plan-id]").count(), 3);
    assert.equal(await page.locator("#services-process ol > li").count(), 5);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    await page.addScriptTag({ path: axePath });
    const axe = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
      return { violations: result.violations.map(v => v.id), incomplete: result.incomplete.map(v => v.id) };
    });
    console.log(JSON.stringify({ width, axe }));
    assert.deepEqual(axe.violations, []);
    for (const id of categories) {
      await page.locator(`#service-overview a[href="#${id}"]`).focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(u => u.hash === "#" + id);
    }
    for (const [label, path] of [["聯絡 XK", "/contact/"], ["方案試算", "/quotation/"]]) {
      await page.locator("#services-next-step").getByRole("link", { name: label, exact: true }).focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(u => u.pathname.replace(/\/$/, "") === path.replace(/\/$/, ""));
      await page.goto(url);
    }
    if (width === 375 || width === 1440) {
      await page.screenshot({ path: resolve(evidence, `services-hero-${width}.png`) });
      await page.locator("#website-development").evaluate(node => node.scrollIntoView({ block: "start" }));
      await page.screenshot({ path: resolve(evidence, `services-web-${width}.png`) });
    }
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ width, sections: order.length, anchors: anchors.length, overflow: 0, keyboardDestinations: 7, errors }));
    await page.close();
  }
} finally { await browser.close(); }
