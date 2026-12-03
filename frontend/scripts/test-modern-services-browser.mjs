import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const requireTools = createRequire(resolve(process.env.OW_BROWSER_TOOLS, "package.json"));
const { chromium } = requireTools("playwright-core");
const axePath = requireTools.resolve("axe-core/axe.min.js");
const origin = new URL(process.env.OW_BROWSER_ORIGIN ?? "http://127.0.0.1:3290");
assert.ok(["localhost", "127.0.0.1"].includes(origin.hostname));
const evidence = resolve(process.env.OW_BROWSER_EVIDENCE ?? "/tmp/xk-services-browser");
await mkdir(evidence, { recursive: true });
const fixture = JSON.parse(await readFile(new URL("./fixtures/design-collection-contract.json", import.meta.url), "utf8"));
const services = fixture.modernServiceRoutes;
const categories = services.map(({ serviceId }) => serviceId);
const anchors = ["main-content", "service-overview", "service-plans", "pricing-guide", ...categories, "service-combinations", "services-process", "services-next-step"];
const order = ["services-page-title", "service-overview-title", "service-plans-title", "pricing-guide-title", "services-process-title", "service-combinations-title", "services-next-step-title"];
const executablePath = process.env.XK_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath ? { executablePath, args: ["--no-sandbox", "--disable-dev-shm-usage"] } : {});
const results = [];
const normalize = pathname => pathname.replace(/\/$/, "") || "/";
try {
  for (const width of [320, 375, 768, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    const url = new URL("/services/", origin).href;
    assert.ok((await page.goto(url)).ok());
    for (const tag of ["header", "main", "footer", "h1"]) assert.equal(await page.locator(tag).count(), 1);
    assert.deepEqual(await page.locator("main > section").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-labelledby"))), order);
    for (const anchor of anchors) assert.equal(await page.locator("#" + anchor).count(), 1, anchor);
    assert.equal(await page.locator("#service-plans [data-service-plan-id]").count(), 3);
    assert.equal(await page.locator("#services-process ol > li").count(), 5);
    const hive = page.locator("nav[data-service-honeycomb]");
    assert.deepEqual(await hive.locator("a").evaluateAll(nodes => nodes.map(node => [node.getAttribute("data-service-slug"), node.getAttribute("href").replace(/\/$/, "")])), services.map(({ slug, path }) => [slug, path]));
    assert.equal(await hive.locator("svg polygon").count(), 10);
    assert.equal(await hive.locator("img, button").count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    await page.addScriptTag({ path: axePath });
    const axe = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
      return { violations: result.violations.map(v => v.id), incomplete: result.incomplete.map(v => v.id) };
    });
    assert.deepEqual(axe.violations, []);
    const childResults = [];
    for (const service of services) {
      await page.locator(`#service-overview a[data-service-slug="${service.slug}"]`).focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(u => normalize(u.pathname) === service.path);
      await page.getByRole("heading", { name: service.serviceTitle, exact: true }).waitFor({ state: "visible" });
      await page.waitForFunction(({ title, path }) => {
        const href = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
        if (!href || document.title !== title) return false;
        const canonical = new URL(href);
        return canonical.origin === "https://www.xplorekaleidoscope.com" && canonical.pathname.replace(/\/$/, "") === path && !canonical.search && !canonical.hash;
      }, { title: service.title, path: service.path });
      for (const tag of ["header", "main", "footer", "h1"]) assert.equal(await page.locator(tag).count(), 1);
      assert.equal((await page.locator("h1").textContent()).trim(), service.serviceTitle);
      assert.equal(await page.title(), service.title);
      const canonical = new URL(await page.locator('link[rel="canonical"]').getAttribute("href"));
      assert.deepEqual([canonical.origin, normalize(canonical.pathname), canonical.search, canonical.hash], ["https://www.xplorekaleidoscope.com", service.path, "", ""]);
      assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex, nofollow/);
      assert.equal(await page.locator('nav[data-service-honeycomb] a[aria-current="page"]').getAttribute("data-service-slug"), service.slug);
      for (const anchor of fixture.modernServiceAnchors) assert.equal(await page.locator("#" + anchor).count(), 1);
      assert.equal(await page.locator("#service-featured-cases").count(), 0);
      const faq = page.locator("details[data-service-faq]").first();
      await faq.locator("summary").focus(); await page.keyboard.press("Enter");
      assert.equal(await faq.evaluate(node => node.open), true);
      await page.keyboard.press("Enter"); assert.equal(await faq.evaluate(node => node.open), false);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
      let childAxe = null;
      if (width === 375 || width === 1440) {
        await page.addScriptTag({ path: axePath });
        childAxe = await page.evaluate(async () => { const result = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }); return { violations: result.violations.map(v => v.id), incomplete: result.incomplete.map(v => v.id) }; });
        assert.deepEqual(childAxe.violations, []);
      }
      childResults.push({ slug: service.slug, status: "PASS", axe: childAxe });
      await page.goto(url);
    }
    for (const [label, path] of [["聯絡 XK", "/contact"], ["方案試算", "/quotation"]]) {
      await page.locator("#services-next-step").getByRole("link", { name: label, exact: true }).focus();
      await page.keyboard.press("Enter"); await page.waitForURL(u => normalize(u.pathname) === path); await page.goto(url);
    }
    if (width === 375 || width === 1440) {
      await page.screenshot({ path: resolve(evidence, `services-hero-${width}.png`) });
      await page.locator("#website-development").scrollIntoViewIfNeeded();
      await page.locator("nav[data-service-honeycomb]").screenshot({ path: resolve(evidence, `services-honeycomb-${width}.png`) });
    }
    assert.deepEqual(errors, []);
    const row = { width, status: "PASS", sections: order.length, anchors: anchors.length, overflow: 0, keyboardDestinations: 7, children: childResults, axe, errors };
    results.push(row); console.log(JSON.stringify(row)); await page.close();
  }
  assert.equal(results.length, 5);
  await writeFile(resolve(evidence, "modern-services-results.json"), JSON.stringify({ status: "PASS", browser: browser.version(), widths: results }, null, 2) + "\n");
} finally { await browser.close(); }
