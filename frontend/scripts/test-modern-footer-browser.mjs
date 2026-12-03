import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdir, readFile } from "node:fs/promises";

const requireTools = createRequire(resolve(process.env.OW_BROWSER_TOOLS, "package.json"));
const { chromium } = requireTools("playwright-core");
const axePath = requireTools.resolve("axe-core/axe.min.js");
const origin = new URL(process.env.OW_BROWSER_ORIGIN ?? "http://127.0.0.1:3295");
assert.ok(["127.0.0.1", "localhost"].includes(origin.hostname));
const evidence = resolve(process.env.OW_BROWSER_EVIDENCE ?? "/tmp/xk-footer-browser");
await mkdir(evidence, { recursive: true });
const fixture = JSON.parse(await readFile(new URL("./fixtures/design-collection-contract.json", import.meta.url), "utf8"));
const browser = await chromium.launch(process.env.XK_CHROMIUM_PATH ? { executablePath: process.env.XK_CHROMIUM_PATH, args: ["--no-sandbox", "--disable-dev-shm-usage"] } : {});
try {
  for (const width of [320, 375, 768, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    assert.ok((await page.goto(new URL("/about/", origin).href)).ok());
    const footer = page.locator("footer");
    assert.equal(await footer.count(), 1);
    await footer.scrollIntoViewIfNeeded();
    assert.equal(await footer.getByText("探索可能性，創造數位價值。", { exact: true }).count(), 1);
    assert.equal(await footer.locator("nav[aria-label='服務分類'] a").count(), 5);
    assert.equal(await footer.locator("details").count(), 0, "Retain main's simplified Footer, without restoring the old case directory");
    assert.deepEqual(await footer.locator("nav[aria-label='服務分類'] a").evaluateAll(nodes => nodes.map(node => [node.getAttribute("href").replace(/\/$/, ""), node.textContent.replace(/\s+/g, " ").trim()])), fixture.modernServiceRoutes.map(({ path, footerLabel }) => [path, footerLabel]));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    await page.addScriptTag({ path: axePath });
    const axe = await page.evaluate(async () => { const result = await window.axe.run("footer", { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }); return { violations: result.violations.map(v => v.id), incomplete: result.incomplete.map(v => v.id) }; });
    assert.deepEqual(axe.violations, []);
    if (width === 375 || width === 1440) await footer.screenshot({ path: resolve(evidence, `footer-${width}.png`) });
    const service = footer.locator("nav[aria-label=\"服務分類\"] a").first();
    await service.focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(u => u.pathname.replace(/\/$/, "") === "/services/web-design" && u.hash === "");
    await page.goto(new URL("/about/", origin).href);
    await footer.getByRole("link", { name: "聯絡我們", exact: true }).last().focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(u => u.pathname.replace(/\/$/, "") === "/contact");
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ width, axe, overflow: 0, keyboardDestinations: 2, errors }));
    await page.close();
  }
} finally { await browser.close(); }
