import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const requireTools = createRequire(resolve(process.env.OW_BROWSER_TOOLS, "package.json"));
const { chromium } = requireTools("playwright-core");
const axePath = requireTools.resolve("axe-core/axe.min.js");
const origin = new URL(process.env.OW_BROWSER_ORIGIN ?? "http://127.0.0.1:3295");
assert.ok(["127.0.0.1", "localhost"].includes(origin.hostname));
const evidence = resolve(process.env.OW_BROWSER_EVIDENCE ?? "/tmp/xk-footer-browser");
await mkdir(evidence, { recursive: true });
const fixture = JSON.parse(await readFile(new URL("./fixtures/design-collection-contract.json", import.meta.url), "utf8"));
const normalize = path => path.replace(/\/$/, "") || "/";
const browser = await chromium.launch(process.env.XK_CHROMIUM_PATH ? { executablePath: process.env.XK_CHROMIUM_PATH, args: ["--no-sandbox", "--disable-dev-shm-usage"] } : {});
const results = [];
try {
  for (const width of [320, 375, 768, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    assert.ok((await page.goto(new URL("/about/", origin).href)).ok());
    const footer = page.locator("footer[data-modern-footer='bilingual-three-column']");
    assert.equal(await footer.count(), 1);
    await footer.scrollIntoViewIfNeeded();
    assert.deepEqual(await footer.locator("[data-footer-column]").evaluateAll(nodes => nodes.map(node => node.dataset.footerColumn)), ["contact", "services", "solutions"]);
    assert.deepEqual(await footer.locator("h2").allTextContents().then(items => items.map(text => text.replace(/\s+/g, " ").trim())), ["聯絡資訊 CONTACT", "服務項目 SERVICES", "解決方案 SOLUTIONS"]);
    for (const label of ["探索可能性，創造數位價值。", "Explore Possibilities. Create Digital Value.", "數位品牌與企業營運解決方案", "Digital Branding & Enterprise Solutions", "版權所有，保留一切權利。", "All Rights Reserved."]) assert.equal(await footer.getByText(label, { exact: true }).count(), 1);
    assert.doesNotMatch(await footer.textContent(), /網站導覽|暫定|待確認/);
    assert.equal(await footer.locator("details, a[href^='tel:'], nav[aria-label='頁尾導覽']").count(), 0);
    const privacy = footer.getByRole("link", { name: fixture.modernFooter.privacyLabel, exact: true });
    assert.equal(await privacy.count(), 1);
    assert.ok(await privacy.isVisible());
    assert.equal(normalize(await privacy.getAttribute("href")), "/privacy");
    const email = footer.locator("a[data-footer-contact-email='true']");
    assert.equal(await email.count(), 1);
    assert.equal(await email.getAttribute("href"), "mailto:system.xk2022@gmail.com");
    const services = footer.getByRole("navigation", { name: "服務分類 Services", exact: true });
    assert.deepEqual(await services.locator("a").evaluateAll(nodes => nodes.map(node => [node.getAttribute("href").replace(/\/$/, ""), node.textContent.replace(/\s+/g, " ").trim()])), fixture.modernServiceRoutes.map(({ path, footerLabel }) => [path, footerLabel]));
    const solutions = footer.getByRole("navigation", { name: "解決方案 Solutions", exact: true });
    assert.deepEqual(await solutions.locator("a").evaluateAll(nodes => nodes.map(node => [node.getAttribute("href").replace(/\/$/, ""), node.textContent.replace(/\s+/g, " ").trim()])), [["https://showcase.xplorekaleidoscope.com", "作品展示中心｜Showcase"], ["/quotation", "方案試算 Quotation Calculator"]]);
    const hub = solutions.locator("a[data-cross-site-cta='showcase']");
    assert.equal(await hub.count(), 1);
    assert.equal(await hub.getAttribute("rel"), "noopener noreferrer");
    assert.equal(await hub.getAttribute("target"), "_blank");
    assert.equal(await hub.getAttribute("aria-label"), "作品展示中心｜Showcase（另開新分頁）");
    for (const attr of ["ping", "download", "onclick"]) assert.equal(await hub.getAttribute(attr), null);
    assert.equal(await solutions.getByText("外部作品展示中心，另開新分頁；原官網頁面與操作狀態會保留。", { exact: true }).count(), 1);
    assert.equal(await solutions.getByText("External showcase, opens in a new tab; your website session stays here.", { exact: true }).count(), 1);
    assert.deepEqual(await footer.locator("a[href^='/']").evaluateAll(nodes => [...new Set(nodes.map(node => node.getAttribute("href").replace(/\/$/, "") || "/"))].sort()), ["/", "/modern", "/contact", "/quotation", "/privacy", ...fixture.modernServiceRoutes.map(({ path }) => path)].sort());
    const untranslated = await footer.locator("h2, a, [aria-label]").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label") || node.textContent).filter(text => /[\u3400-\u9fff]/u.test(text) && !/[A-Za-z]/.test(text)));
    assert.deepEqual(untranslated, [], "Every Chinese Footer heading, link and accessible name has an English pairing");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    await page.addScriptTag({ path: axePath });
    const axe = await page.evaluate(async () => {
      const result = await window.axe.run("footer", { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
      return { violations: result.violations, incomplete: result.incomplete };
    });
    assert.deepEqual(axe.violations, []);
    if (width === 375 || width === 1440) await footer.screenshot({ path: resolve(evidence, `footer-${width}.png`) });
    for (const [index, service] of fixture.modernServiceRoutes.entries()) {
      const link = footer.locator("[data-footer-column='services'] a").nth(index);
      await link.focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(url => normalize(url.pathname) === service.path && url.hash === "");
      await page.getByRole("heading", { name: service.serviceTitle, exact: true }).waitFor({ state: "visible" });
    }
    await footer.getByRole("link", { name: "聯絡我們 Contact Us", exact: true }).focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(url => normalize(url.pathname) === "/contact");
    assert.deepEqual(errors, []);
    const row = { width, status: "PASS", columns: 3, axe, overflow: 0, keyboardDestinations: 6, errors };
    results.push(row);
    console.log(JSON.stringify({ ...row, axe: { violations: axe.violations.map(item => item.id), incomplete: axe.incomplete.map(item => item.id) } }));
    await page.close();
  }
  assert.equal(results.length, 5);
  await writeFile(resolve(evidence, "modern-footer-results.json"), JSON.stringify({ status: "PASS", browser: browser.version(), widths: results }, null, 2) + "\n");
} finally { await browser.close(); }
