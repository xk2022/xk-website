import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// Discrete test-only tools installed outside the app dependency graph.
const toolRoot = process.env.OW_BROWSER_TOOLS;
assert.ok(toolRoot, "OW_BROWSER_TOOLS is required");
const requireTools = createRequire(resolve(toolRoot, "package.json"));
const { chromium } = requireTools("playwright");
const axePath = requireTools.resolve("axe-core/axe.min.js");
const origin = new URL(process.env.OW_BROWSER_ORIGIN ?? "http://127.0.0.1:3286");
assert.ok(["127.0.0.1", "localhost"].includes(origin.hostname) && origin.pathname === "/");
const evidence = resolve(process.env.OW_BROWSER_EVIDENCE ?? "../.portfolio-browser-evidence");
await mkdir(evidence, { recursive: true });
const styles = [
  { id: "modern", prefix: "", menu: "header button[aria-expanded]", nav: 'nav[aria-label="手機導覽"]' },
  { id: "heritage", prefix: "/design-collection/heritage", menu: "header details.htg-mobile-navigation summary", nav: 'nav[aria-label="Heritage 手機導覽"]' },
  { id: "luxury", prefix: "/design-collection/luxury", menu: "header details.lx-mobile-menu summary", nav: 'nav[aria-label="Luxury 手機導覽"]' },
];
const widths = [320, 375, 768, 1440, 1920];
const ids = ["march-tangbao", "hongjia-birdnest", "yupinyuan-bento", "campaign-website-design", "honest-diecut", "qiangang-windows"];
const results = [];
const browser = await chromium.launch({ headless: true });
try {
  for (const style of styles) {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 1000 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", error => errors.push(String(error)));
      page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
      const row = { style: style.id, width, status: "FAIL", checks: [], errors };
      try {
        const response = await page.goto(new URL(style.prefix + "/portfolio/", origin).href, { waitUntil: "networkidle" });
        assert.equal(response.status(), 200);
        await page.evaluate(() => document.fonts.ready);
        const main = page.locator("main");
        assert.equal(await page.locator("header").count(), 1);
        assert.equal(await main.count(), 1);
        assert.equal(await main.locator("h1").count(), 1);
        assert.equal(await page.locator("footer").count(), 1);
        assert.deepEqual(await main.locator('[data-case-summary="true"]').evaluateAll(items => items.map(item => item.getAttribute("data-showcase-id"))), ids);
        assert.equal(await main.locator("[data-featured-case-id]").count(), 0);
        assert.equal(await main.getByRole("link", { name: "探索完整 Showcase", exact: true }).getAttribute("href"), "https://showcase.xplorekaleidoscope.com/");
        // Scroll each card before decoding lazily loaded, real exported images.
        for (const id of ids) {
          const card = main.locator(`[data-showcase-id="${id}"]`);
          await card.scrollIntoViewIfNeeded();
          const image = card.locator("img");
          await image.evaluate(async img => { await img.decode(); assertImage(img); function assertImage(element) { if (!element.naturalWidth) throw new Error("undecoded image"); } });
          assert.ok(await card.getByText("商業需求", { exact: true }).isVisible());
          assert.ok(await card.getByText("展示價值", { exact: true }).isVisible());
          const solution = card.getByRole("link", { name: /了解方案/ });
          assert.equal(new URL(await solution.getAttribute("href"), origin).pathname.replace(/\/$/, ""), style.prefix + "/solutions");
          await solution.focus();
          assert.ok(await solution.evaluate(element => element === document.activeElement));
        }
        row.checks.push("frame", "six case summaries", "decoded images", "same-style focusable CTA");
        await page.evaluate(() => scrollTo(0, 0));
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 1, `horizontal overflow ${overflow}px`);
        row.checks.push("no horizontal overflow");
        if (width < 1024) {
          const menu = page.locator(style.menu);
          assert.equal(await menu.count(), 1);
          await menu.focus();
          await page.keyboard.press("Enter");
          const navigation = page.locator(style.nav);
          const portfolioLink = navigation.getByRole("link", { name: "精選案例", exact: true });
          await portfolioLink.waitFor({ state: "visible" });
          await page.keyboard.press("Tab");
          assert.ok(await navigation.evaluate(nav => nav.contains(document.activeElement)));
          await page.keyboard.press("Escape");
          await portfolioLink.waitFor({ state: "hidden" });
          row.checks.push("mobile menu keyboard Enter/Tab/Escape");
        }
        await page.addScriptTag({ path: axePath });
        const audit = await page.evaluate(async () => {
          const run = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
          return { violations: run.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target) })), incomplete: run.incomplete.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })) };
        });
        row.axe = audit;
        assert.deepEqual(audit.violations, []);
        // Exercise native disclosures by keyboard, leaving their content available for audit.
        const summaries = main.locator("details > summary");
        assert.ok(await summaries.count() >= 3);
        for (const summary of await summaries.all()) {
          await summary.focus();
          await page.keyboard.press("Enter");
          assert.ok(await summary.evaluate(element => element.parentElement.open));
        }
        const expanded = await page.evaluate(async () => {
          const run = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
          return { violations: run.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target) })), incomplete: run.incomplete.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })) };
        });
        row.expandedAxe = expanded;
        assert.deepEqual(expanded.violations, []);
        assert.deepEqual(errors, []);
        row.checks.push("axe default and expanded", "keyboard disclosures", "no console errors");
        if ([375, 1440].includes(width)) {
          await page.evaluate(() => scrollTo(0, 0));
          await page.screenshot({ path: resolve(evidence, `${style.id}-${width}.png`), fullPage: true });
        }
        row.status = "PASS";
      } catch (error) {
        row.failure = String(error);
        await page.screenshot({ path: resolve(evidence, `${style.id}-${width}-FAIL.png`), fullPage: true }).catch(() => {});
      } finally {
        results.push(row);
        await page.close();
        console.log(JSON.stringify(row));
      }
    }
  }
} finally {
  await browser.close();
  await writeFile(resolve(evidence, "results.json"), JSON.stringify({ expected: 15, browser: browser.version(), results }, null, 2) + "\n");
}
assert.equal(results.length, 15);
assert.equal(results.filter(row => row.status === "PASS").length, 15);
