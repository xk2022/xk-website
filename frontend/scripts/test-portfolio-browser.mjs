import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import designContract from "./fixtures/design-collection-contract.json" with { type: "json" };

// Discrete test-only tools installed outside the app dependency graph.
const toolRoot = process.env.OW_BROWSER_TOOLS;
assert.ok(toolRoot, "OW_BROWSER_TOOLS is required");
const requireTools = createRequire(resolve(toolRoot, "package.json"));
const { chromium } = requireTools("playwright-core");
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
const homePolicy = designContract.homeFeatured;
const homeIds = homePolicy.legacyFeaturedIds;
const pageKinds = ["portfolio", "home", "solutions"];
const solutionPolicy = designContract.solutionCases;
const navigationPolicy = designContract.crossSiteNavigation;
const crossSiteDestinations = new Map([...[designContract.portfolioSummary.hubHref, ...designContract.portfolioSummary.approvedHubUrls].map(href => [href, "showcase"]), [navigationPolicy.servicePreviewHref, "service-preview"]]);
const crossSiteHosts = new Set([...crossSiteDestinations.keys()].map(href => new URL(href).hostname));
async function verifyCrossSiteMarkup(page) {
  const links = await page.locator("a").evaluateAll(elements => elements.map(element => ({ href: element.getAttribute("href"), host: element.hostname, marker: element.getAttribute("data-cross-site-cta"), rel: element.getAttribute("rel"), target: element.getAttribute("target"), inMain: Boolean(element.closest("main")), inFooter: Boolean(element.closest("footer[data-modern-footer='bilingual-three-column']")), forbiddenAttributes: ["ping", "download", "onclick"].filter(name => element.hasAttribute(name)) })));
  const relevant = links.filter(({ host, marker }) => crossSiteHosts.has(host) || marker !== null);
  for (const link of relevant) {
    assert.ok(crossSiteDestinations.has(link.href), `unapproved cross-site URL: ${link.href}`);
    assert.equal(link.marker, crossSiteDestinations.get(link.href));
    assert.equal(link.rel, "noreferrer");
    assert.equal(link.target, null);
    assert.deepEqual(link.forbiddenAttributes, []);
  }
  if (relevant.some(link => link.inFooter)) {
    const footer = page.locator("footer[data-modern-footer='bilingual-three-column']");
    const handoff = footer.locator("a[data-cross-site-cta]");
    assert.equal(await handoff.count(), 1);
    assert.equal(await handoff.getAttribute("href"), designContract.modernFooter.hubHref);
    assert.equal((await handoff.textContent()).replace(/\s+/g, " ").trim(), designContract.modernFooter.hubLabel);
    const notice = footer.getByText(navigationPolicy.externalNote, { exact: true });
    assert.equal(await notice.count(), 1);
    await notice.scrollIntoViewIfNeeded();
    await page.waitForFunction(element => element.checkVisibility({ contentVisibilityAuto: true }) && element.innerText === element.textContent, await notice.elementHandle());
  }
  if (relevant.some(link => link.inMain)) {
    // Home uses content-visibility:auto: the whole section must enter
    // the viewport before its children acquire their real layout boxes.
    const homeSection = page.locator("main section#featured-websites");
    if (await homeSection.count()) {
      await homeSection.evaluate(element => element.scrollIntoView({ block: "start" }));
      await page.waitForFunction(() => document.querySelector("main section#featured-websites p")?.checkVisibility({ contentVisibilityAuto: true }));
    }
    const notice = page.locator("main").getByText(navigationPolicy.externalNote, { exact: true }).first();
    await notice.evaluate(element => element.scrollIntoView({ block: "center" }));
    await page.waitForFunction(note => [...document.querySelectorAll("main p")].some(element => element.textContent === note && element.checkVisibility({ contentVisibilityAuto: true }) && element.innerText === note), navigationPolicy.externalNote);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function verifyInterceptedNavigation(page, href) {
  const context = page.context();
  const original = page.url();
  const destination = page.locator(`a[data-cross-site-cta][href="${href}"]`).first();
  let unavailable = false;
  // Synthetic network responses only: assert native browser navigation, not live Hub availability or content.
  const handler = route => {
    assert.equal(route.request().url(), href);
    assert.equal(route.request().headers().referer, undefined);
    return route.fulfill({ status: unavailable ? 503 : 200, contentType: "text/html", body: `<!doctype html><title>Intercepted test destination</title><h1>${unavailable ? "Synthetic unavailable" : "Synthetic destination"}</h1>` });
  };
  await context.route(href, handler);
  try {
    await Promise.all([page.waitForURL(href), destination.click()]);
    await page.getByRole("heading", { name: "Synthetic destination" }).waitFor();
    assert.equal(context.pages().length, 1);
    await page.goBack();
    assert.equal(page.url(), original);
    const [tab] = await Promise.all([context.waitForEvent("page"), destination.click({ button: "middle" })]);
    try {
      await tab.waitForURL(href);
      await tab.getByRole("heading", { name: "Synthetic destination" }).waitFor();
      assert.equal(page.url(), original);
    } finally { await tab.close(); }
    unavailable = true;
    await Promise.all([page.waitForURL(href), destination.click()]);
    await page.getByRole("heading", { name: "Synthetic unavailable" }).waitFor();
    await page.goBack();
    assert.equal(page.url(), original);
    assert.ok(await page.locator("main h1").isVisible());
  } finally { await context.unroute(href, handler); }
}
const expectedCount = styles.length * widths.length * pageKinds.length;
const results = [];
const browser = await chromium.launch({ headless: true, executablePath: process.env.OW_BROWSER_EXECUTABLE || undefined });
try {
  for (const style of styles) {
    for (const pageKind of pageKinds) {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 1000 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", error => errors.push(String(error)));
      page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
      const row = { style: style.id, pageKind, width, status: "FAIL", checks: [], errors };
      const isHome = pageKind === "home";
      const isModernHome = isHome && style.id === "modern";
      const isSolutions = pageKind === "solutions";
      const screenshotName = `${isHome ? "home-" : isSolutions ? "solutions-" : ""}${style.id}-${width}`;
      try {
        const route = isHome ? (style.prefix || "/modern") + "/" : style.prefix + (isSolutions ? "/solutions/" : "/portfolio/");
        const response = await page.goto(new URL(route, origin).href, { waitUntil: "networkidle" });
        assert.equal(response.status(), 200);
        await page.evaluate(() => document.fonts.ready);
        const main = page.locator("main");
        assert.equal(await page.locator("header").count(), 1);
        assert.equal(await main.count(), 1);
        assert.equal(await main.locator("h1").count(), 1);
        assert.equal(await page.locator("footer").count(), 1);
        await verifyCrossSiteMarkup(page);
        row.checks.push("exact cross-site URL, marker, native target, noreferrer and navigation notice");
        let more;
        let solutionDetail;
        if (isModernHome) {
          assert.deepEqual(await main.locator(":scope > section").evaluateAll(sections => sections.map(section => section.getAttribute("aria-labelledby"))), ["home-title", "services-title", "about-title"]);
          assert.deepEqual(await main.locator("[data-core-service]").evaluateAll(items => items.map(item => item.dataset.coreService)), ["web", "system", "ai"]);
          assert.equal(await main.locator("[data-home-case-summary], [data-case-summary], [data-featured-case-id]").count(), 0);
          assert.equal(await main.getByRole("heading", { name: "設計理念", exact: true }).count(), 1);
          for (const id of designContract.semanticAnchors.home) assert.equal(await page.locator(`[id="${id}"]`).count(), 1, `missing semantic home anchor ${id}`);
          for (const [id, target] of [["featured-websites", "/portfolio#website-cases"], ["solutions", "/solutions"], ["technologies", "/about#capabilities"]]) {
            const href = await main.locator(`#${id}`).getAttribute("href");
            const url = new URL(href, origin);
            assert.equal(url.pathname.replace(/\/$/, "") + url.hash, target);
          }
          const header = page.locator("header");
          for (const selector of ["#services", "#about", "footer"]) {
            await page.locator(selector).evaluate(el => el.scrollIntoView({ block: "start" }));
            await page.waitForFunction(() => Math.abs(document.querySelector("header").getBoundingClientRect().top) <= 1);
            assert.ok(await header.evaluate(el => el.getBoundingClientRect().bottom > 0 && el.getBoundingClientRect().bottom <= innerHeight));
          }
          more = main.locator("#featured-websites");
          row.checks.push("only three Modern content sections, preserved anchor links, sticky header at services/philosophy/footer");
        } else if (isSolutions) {
          assert.equal(await main.locator("[data-case-summary], [data-home-case-summary], [data-featured-case-id]").count(), 0);
          for (const id of designContract.semanticAnchors.solutions) assert.equal(await main.locator(`[id="${id}"]`).count() + (id === "main-content" && await main.getAttribute("id") === id ? 1 : 0), 1, `missing semantic Solutions anchor ${id}`);
          const groups = main.locator("[data-solution-case-group]");
          assert.deepEqual(await groups.evaluateAll(items => items.map(item => item.getAttribute("data-solution-case-group"))), Object.keys(solutionPolicy.groups));
          for (const [id, expected] of Object.entries(solutionPolicy.groups)) {
            const article = main.locator(`#solution-${id}`);
            const group = article.locator(`[data-solution-case-group="${id}"]`);
            assert.equal(await group.count(), 1);
            assert.ok(await group.getByRole("heading", { name: solutionPolicy.heading, exact: true }).isVisible());
            assert.deepEqual(await group.locator("[data-solution-case-id]").evaluateAll(items => items.map(item => [item.getAttribute("data-solution-case-id"), item.getAttribute("data-solution-case-kind")])), expected.map(row => [row.id, row.kind]));
            if (expected.every(({ kind }) => kind === "candidate")) assert.ok(await group.getByText(solutionPolicy.emptyLabel, { exact: true }).isVisible());
            for (const entry of expected) {
              const card = group.locator(`[data-solution-case-id="${entry.id}"]`);
              await card.scrollIntoViewIfNeeded();
              if (entry.kind === "candidate") {
                assert.ok(await card.getByText(solutionPolicy.candidateLabel, { exact: true }).isVisible());
                assert.equal(await card.locator("a, button").count(), 0);
              } else {
                const detail = card.getByRole("link", { name: /查看案例摘要/ });
                const external = card.getByRole("link", { name: /查看 Showcase/ });
                assert.equal(new URL(await detail.getAttribute("href"), origin).pathname.replace(/\/$/, ""), `${style.prefix}/portfolio/showcases/${entry.id}`);
                assert.equal(await external.getAttribute("href"), entry.hubHref);
                await detail.focus();
                assert.ok(await detail.evaluate(element => element === document.activeElement));
                await external.focus();
                assert.ok(await external.evaluate(element => element === document.activeElement));
                if (!solutionDetail) solutionDetail = detail;
              }
            }
            const homePath = style.prefix || "/modern";
            const inquiry = article.locator('a[href]').filter({ hasText: /討論.*需求/ });
            assert.equal(await inquiry.count(), 1);
            const destination = new URL(await inquiry.getAttribute("href"), origin);
            assert.equal(destination.pathname.replace(/\/$/, ""), homePath);
            assert.equal(destination.hash, "#contact");
            await inquiry.focus();
            assert.ok(await inquiry.evaluate(element => element === document.activeElement));
          }
          const reviewedLinks = Object.values(solutionPolicy.groups).flat().filter(({ kind }) => kind === "legacy").map(({ hubHref }) => hubHref).sort();
          assert.deepEqual(await main.locator('a[href^="https://showcase.xplorekaleidoscope.com/"]').evaluateAll(items => items.map(item => item.getAttribute("href")).sort()), reviewedLinks);
          // No new preview images are rendered in this case index; check actual page images.
          for (const image of await main.locator("img").all()) {
            await image.scrollIntoViewIfNeeded();
            await image.evaluate(async img => { await img.decode(); if (!img.naturalWidth) throw new Error("undecoded image"); });
          }
          row.checks.push("frame", "four reviewed solution groups and anchors", "candidate no-link gates", "same-style detail and inquiry focus", "original Hub destinations");
        } else {
        assert.equal(await main.locator("[data-solution-case-group], [data-solution-case-id]").count(), 0);
        const caseIds = isHome ? homeIds : ids;
        const marker = isHome ? "data-home-case-summary" : "data-case-summary";
        const otherMarker = isHome ? "data-case-summary" : "data-home-case-summary";
        assert.deepEqual(await main.locator(`[${marker}="true"]`).evaluateAll(items => items.map(item => item.getAttribute("data-showcase-id"))), caseIds);
        assert.equal(await main.locator(`[${otherMarker}]`).count(), 0);
        assert.equal(await main.locator("[data-featured-case-id]").count(), 0);
        const hubLabel = isHome ? homePolicy.hubLabel : "探索完整 Showcase";
        const hubHref = homePolicy.hubHref;
        assert.equal(await main.getByRole("link", { name: hubLabel, exact: true }).getAttribute("href"), hubHref);
        if (isHome) {
          const section = main.locator(`#${homePolicy.sectionId}`);
          assert.equal(await section.count(), 1);
          assert.equal(await section.getByRole("link", { name: hubLabel, exact: true }).getAttribute("href"), hubHref);
          more = section.getByRole("link", { name: homePolicy.moreLabel, exact: true });
          const moreUrl = new URL(await more.getAttribute("href"), origin);
          assert.equal(moreUrl.pathname.replace(/\/$/, ""), style.prefix + "/portfolio");
          assert.equal(moreUrl.hash, homePolicy.portfolioHash);
          for (const id of designContract.semanticAnchors.home) assert.equal(await main.locator(`[id="${id}"]`).count() + (id === "main-content" && await main.getAttribute("id") === id ? 1 : 0), 1, `missing semantic home anchor ${id}`);
          row.checks.push("home anchors and both approved CTA destinations");
          row.imageDecodeMs = [];
        }
        // Scroll each card before decoding lazily loaded, real exported images.
        for (const id of caseIds) {
          const card = main.locator(`[data-showcase-id="${id}"]`);
          await card.scrollIntoViewIfNeeded();
          const image = card.locator("img");
          const decodeStart = Date.now();
          await image.evaluate(async img => { await img.decode(); assertImage(img); function assertImage(element) { if (!element.naturalWidth) throw new Error("undecoded image"); } });
          if (isHome) {
            row.imageDecodeMs.push({ id, elapsedMs: Date.now() - decodeStart });
            const detail = card.getByRole("link", { name: /查看作品介紹/ });
            assert.equal(new URL(await detail.getAttribute("href"), origin).pathname.replace(/\/$/, ""), `${style.prefix}/portfolio/showcases/${id}`);
            await detail.focus();
            assert.ok(await detail.evaluate(element => element === document.activeElement));
          } else {
            assert.ok(await card.getByText("商業需求", { exact: true }).isVisible());
            assert.ok(await card.getByText("展示價值", { exact: true }).isVisible());
            const solution = card.getByRole("link", { name: /了解方案/ });
            assert.equal(new URL(await solution.getAttribute("href"), origin).pathname.replace(/\/$/, ""), style.prefix + "/solutions");
            await solution.focus();
            assert.ok(await solution.evaluate(element => element === document.activeElement));
          }
        }
        row.checks.push("frame", isHome ? "three reviewed home cases" : "six case summaries", "decoded images", "same-style focusable CTA");
        if (isHome) row.navigation = await page.evaluate(() => {
          const navigation = performance.getEntriesByType("navigation")[0];
          return { domContentLoadedMs: navigation.domContentLoadedEventEnd, loadMs: navigation.loadEventEnd, resourceTransferBytes: performance.getEntriesByType("resource").reduce((total, entry) => total + entry.transferSize, 0), imageResourceCount: performance.getEntriesByType("resource").filter(entry => entry.initiatorType === "img").length };
        });
        }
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
        if (pageKind === "portfolio") assert.ok(await summaries.count() >= 3);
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
          await page.screenshot({ path: resolve(evidence, `${screenshotName}.png`), fullPage: true });
        }
        if (width === 375 && isHome && !isModernHome) {
          await verifyInterceptedNavigation(page, homePolicy.hubHref);
          row.checks.push("synthetic Hub same-tab click, middle-click new tab, browser return and unavailable fallback");
        } else if (width === 1440 && !isHome && !isSolutions) {
          await verifyInterceptedNavigation(page, navigationPolicy.servicePreviewHref);
          row.checks.push("synthetic service-preview same-tab click, middle-click new tab, browser return and unavailable fallback");
        }
        if (isHome) {
          await more.focus();
          assert.ok(await more.evaluate(element => element === document.activeElement));
          await Promise.all([
            page.waitForURL(url => url.pathname.replace(/\/$/, "") === style.prefix + "/portfolio" && url.hash === homePolicy.portfolioHash),
            page.keyboard.press("Enter"),
          ]);
          await page.locator("#website-cases").waitFor({ state: "attached" });
          row.checks.push("keyboard all-cases CTA reached actual same-style anchored portfolio");
        } else if (isSolutions) {
          assert.ok(solutionDetail);
          await solutionDetail.focus();
          assert.ok(await solutionDetail.evaluate(element => element === document.activeElement));
          await Promise.all([
            page.waitForURL(url => url.pathname.replace(/\/$/, "") === style.prefix + "/portfolio/showcases/march-tangbao"),
            page.keyboard.press("Enter"),
          ]);
          await page.locator("#showcase-overview").waitFor({ state: "attached" });
          await verifyCrossSiteMarkup(page);
          row.checks.push("keyboard representative CTA reached actual same-style detail page");
        }
        row.status = "PASS";
      } catch (error) {
        row.failure = String(error);
        await page.screenshot({ path: resolve(evidence, `${screenshotName}-FAIL.png`), fullPage: true }).catch(() => {});
      } finally {
        results.push(row);
        await page.close();
        console.log(JSON.stringify(row));
      }
    }
    }
  }
} finally {
  await browser.close();
  await writeFile(resolve(evidence, "results.json"), JSON.stringify({ expected: expectedCount, browser: browser.version(), results }, null, 2) + "\n");
}
assert.equal(results.length, expectedCount);
assert.equal(results.filter(row => row.status === "PASS").length, expectedCount);
