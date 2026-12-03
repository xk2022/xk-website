import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";

const requireTools = createRequire(resolve(process.env.OW_BROWSER_TOOLS, "package.json"));
const { chromium } = requireTools("playwright");
const axePath = requireTools.resolve("axe-core/axe.min.js");
const origin = new URL(process.env.OW_BROWSER_ORIGIN ?? "http://127.0.0.1:3290");
assert.ok(["127.0.0.1", "localhost"].includes(origin.hostname));
const evidence = resolve(process.env.OW_BROWSER_EVIDENCE ?? "/tmp/xk-about-browser");
await mkdir(evidence, { recursive: true });
const customChrome = process.env.XK_CHROMIUM_PATH;
const browser = await chromium.launch(customChrome ? { executablePath: customChrome, args: ["--no-sandbox", "--disable-dev-shm-usage"] } : {});
const sectionIds = ["about-page-title", "story-title", "direction-title", "values-title", "expertise-title", "work-title", "process-title", "connect-title"];
const anchors = ["main-content", "who-we-are", "mission", "vision", "capabilities", "approach", "founder", "commitment", "about-next-step"];
try {
  for (const width of [320, 375, 768, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    assert.ok((await page.goto(new URL("/about/", origin).href)).ok());
    const main = page.locator("main");
    assert.deepEqual(await main.locator(":scope > section").evaluateAll(nodes => nodes.map(n => n.getAttribute("aria-labelledby"))), sectionIds);
    assert.equal(await main.locator("h1").count(), 1);
    for (const id of anchors) assert.equal(await page.locator(`#${id}`).count(), 1, id);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    await page.addScriptTag({ path: axePath });
    const axe = await page.evaluate(async () => { const result = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }); return { violations: result.violations.map(v => v.id), incomplete: result.incomplete.map(v => v.id) }; });
    assert.deepEqual(axe.violations, []);
    if (width === 375 || width === 1440) await page.screenshot({ path: resolve(evidence, `about-${width}.png`), fullPage: true });
    assert.equal(await page.locator("#capabilities li").count(), 4);
    assert.equal(await page.locator("section[aria-labelledby='work-title'] li").count(), 4);
    assert.equal(await page.locator("#approach li").count(), 5);
    for (const [label, path] of [["聯絡 XK", "/contact/"], ["了解服務", "/services/"], ["了解服務能力", "/services/"], ["探索精選案例", "/portfolio/"]]) {
      const link = main.getByRole("link", { name: label, exact: true });
      await link.focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(u => u.pathname === path);
      await page.goto(new URL("/about/", origin).href);
    }
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ width, sections: sectionIds.length, anchors: anchors.length, overflow: 0, axe, keyboardDestinations: 4, errors }));
    await page.close();
  }
} finally { await browser.close(); }
