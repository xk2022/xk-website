import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { withdrawnBrandIds } from "./check-withdrawn-showcases.mjs";
import designContract from "./fixtures/design-collection-contract.json" with { type: "json" };
import ptfContract from "./fixtures/portfolio-showcase-contract.json" with { type: "json" };

// Test tools remain outside the application's dependency graph.
assert.ok(process.env.OW_BROWSER_TOOLS, "OW_BROWSER_TOOLS is required");
const requireTools = createRequire(resolve(process.env.OW_BROWSER_TOOLS, "package.json"));
const { chromium } = requireTools("playwright-core");
const axePath = requireTools.resolve("axe-core/axe.min.js");
const origin = new URL(process.env.OW_BROWSER_ORIGIN ?? "http://127.0.0.1:3286");
assert.ok(["127.0.0.1", "localhost"].includes(origin.hostname) && origin.pathname === "/");
const buildMode = process.env.OW_BROWSER_MODE ?? (origin.port === "3290" ? "normal" : "pages");
assert.ok(["normal", "pages"].includes(buildMode), "OW_BROWSER_MODE must identify the actual build mode");
const gatewayPath = style => `${style.prefix}/portfolio${buildMode === "pages" ? "/" : ""}`;
const evidence = process.env.OW_BROWSER_EVIDENCE ? resolve(process.env.OW_BROWSER_EVIDENCE) : await mkdtemp(resolve(tmpdir(), "portfolio-browser-"));
await mkdir(evidence, { recursive: true });
const hubHref = "https://showcase.xplorekaleidoscope.com/";
const windowsHref = `${hubHref}templates/qiangang-windows/`;
const hubLabel = "作品展示中心｜Showcase";
const externalNote = "外部作品展示中心，另開新分頁；原官網頁面與操作狀態會保留。";
const styles = [
  { id: "modern", prefix: "", home: "/modern", menu: "header button[aria-expanded]", nav: 'nav[aria-label="手機導覽"]' },
  { id: "heritage", prefix: "/design-collection/heritage", home: "/design-collection/heritage", menu: "header details.htg-mobile-navigation summary", nav: 'nav[aria-label="Heritage 手機導覽"]' },
  { id: "luxury", prefix: "/design-collection/luxury", home: "/design-collection/luxury", menu: "header details.lx-mobile-menu summary", nav: 'nav[aria-label="Luxury 手機導覽"]' },
];
const widths = [320, 375, 768, 1440, 1920];
const pageKinds = ["portfolio", "home", "solutions"];
const legacySlugs = [
  ...["corporate-website", "enterprise-management", "integration-hub"].map(slug => ({ kind: "project", slug, path: `/portfolio/${slug}` })),
  ...["campaign-website-design", "qiangang-windows"].map(slug => ({ kind: "showcase", slug, path: `/portfolio/showcases/${slug}` })),
];
const legacyPublicDestinations = new Set([
  hubHref,
  windowsHref,
  "https://web.xplorekaleidoscope.com/",
]);
const browser = await chromium.launch({ headless: true, executablePath: process.env.OW_BROWSER_EXECUTABLE || process.env.XK_CHROMIUM_PATH || undefined });
// 45 layouts + 15 compatibility routes + 12 state + 1 motion + 6 no-JS/hash cases.
const expectedCases = 79;
const results = [];
const popups = [];
const pendingManualReviews = [];
function routeOf(style, pageKind) { return pageKind === "home" ? style.home : `${style.prefix}/${pageKind}`; }
async function goto(page, path) {
  const response = await page.goto(new URL(path + (path.includes("#") || path.endsWith("/") ? "" : "/"), origin).href, { waitUntil: "networkidle" });
  assert.equal(response.status(), 200);
  await page.evaluate(() => document.fonts.ready);
}
async function snapshot(page) {
  return page.evaluate(() => ({ url: location.href, scrollX, scrollY, fields: [...document.querySelectorAll("input,textarea,select")].map(el => ({ id: el.id, value: el.value, checked: el.checked ?? null })), storage: { ...localStorage }, disclosures: [...document.querySelectorAll("details")].map((el, index) => ({ index, open: el.open })), expandedControls: [...document.querySelectorAll("[aria-expanded]")].map((el, index) => ({ index, expanded: el.getAttribute("aria-expanded") })) }));
}
async function newTab(page, link, { keyboard = false, unavailable = false } = {}) {
  const href = await link.getAttribute("href");
  assert.ok(legacyPublicDestinations.has(href), `Unreviewed external destination: ${href}`);
  assert.equal(await link.getAttribute("target"), "_blank");
  assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
  const accessible = await link.getAttribute("aria-label") || await link.textContent();
  assert.match(accessible, /新分頁/, "Every external Showcase action warns about the new tab");
  await link.scrollIntoViewIfNeeded();
  await link.focus();
  // Actionability may scroll long content-visibility pages as their real layout
  // replaces intrinsic sizes. Complete that preparation before measuring the
  // user action; the exact before/after scroll assertion remains unchanged.
  await link.click({ trial: true });
  await link.evaluate(async el => {
    const read = () => {
      const rect = el.getBoundingClientRect();
      return [scrollX, scrollY, document.documentElement.scrollHeight, rect.x, rect.y, rect.width, rect.height, document.fonts.status].join("|");
    };
    let previous = read();
    let stableSince = performance.now();
    const deadline = stableSince + 10000;
    while (performance.now() < deadline) {
      await new Promise(requestAnimationFrame);
      const current = read();
      if (current !== previous) { previous = current; stableSince = performance.now(); }
      else if (document.fonts.status === "loaded" && performance.now() - stableSince >= 500) return;
    }
    throw new Error("Showcase source layout did not settle before the native new-tab action");
  });
  assert.ok(await link.evaluate(el => el === document.activeElement));
  const before = await snapshot(page);
  const context = page.context();
  const originalPageCount = context.pages().length;
  const requests = [];
  const handler = async route => {
    const request = route.request();
    requests.push({ url: request.url(), method: request.method(), referer: request.headers().referer ?? null });
    await route.fulfill({ status: unavailable ? 503 : 200, contentType: "text/html", body: `<!doctype html><html lang="en"><title>PTF native new tab test</title><h1>${unavailable ? "Synthetic unavailable" : "Synthetic Showcase destination"}</h1></html>` });
  };
  await context.route(href, handler);
  try {
    const [tab] = await Promise.all([context.waitForEvent("page"), keyboard ? page.keyboard.press("Enter") : link.click()]);
    try {
      await tab.waitForURL(href);
      assert.equal(context.pages().length, originalPageCount + 1, "Exactly one native new tab opens");
      await tab.getByRole("heading", { name: unavailable ? "Synthetic unavailable" : "Synthetic Showcase destination", exact: true }).waitFor();
      assert.equal(await tab.evaluate(() => window.opener), null);
      assert.equal(await tab.evaluate(() => document.referrer), "");
      assert.deepEqual(requests, [{ url: href, method: "GET", referer: null }]);
      const after = await snapshot(page);
      assert.deepEqual(after, before, "Native new-tab action must preserve original page URL, scroll, input, checked state, selection storage and open navigation/disclosures");
      popups.push({ source: before.url, destination: href, keyboard, unavailable, opener: null, referrer: "", requests, sourceStatePreserved: true });
    } finally { await tab.close(); }
  } finally {
    await context.unroute(href, handler);
    assert.equal(context.pages().length, originalPageCount, "The original page survives after the external tab closes");
  }
}
async function crossSiteMarkup(page) {
  const anchors = await page.locator("a").evaluateAll(nodes => nodes.map(el => ({ href: el.getAttribute("href"), host: el.hostname, marker: el.getAttribute("data-cross-site-cta"), target: el.getAttribute("target"), rel: el.getAttribute("rel"), label: el.getAttribute("aria-label") || el.textContent, attrs: ["ping", "download", "onclick"].filter(name => el.hasAttribute(name)) })));
  const reviewed = anchors.filter(row => row.marker || row.host === "showcase.xplorekaleidoscope.com");
  assert.ok(reviewed.length >= 2, "Header and Footer must both expose the single Showcase Hub");
  for (const row of reviewed) {
    assert.ok(legacyPublicDestinations.has(row.href), `Unexpected external path ${row.href}`);
    assert.equal(row.marker, row.host === "web.xplorekaleidoscope.com" ? "service-preview" : "showcase");
    assert.equal(row.target, "_blank");
    assert.equal(row.rel, "noopener noreferrer");
    assert.match(row.label, /新分頁/);
    assert.deepEqual(row.attrs, []);
  }
  assert.deepEqual(anchors.filter(({ href }) => href?.startsWith("/") && /(?:^|\/)portfolio(?:\/|#|$)/.test(href)), [], "Published navigation must not promote the retained compatibility routes");
  const footer = page.locator("footer");
  assert.equal(await footer.locator(`a[href="${hubHref}"]`).count(), 1, "Portfolio and Showcase merge into one Footer entry");
  assert.equal((await footer.locator(`a[href="${hubHref}"]`).textContent()).replace(/\s+/g, " ").trim(), hubLabel);
  assert.equal(await footer.getByText(externalNote, { exact: true }).count(), 1);
}
async function axe(page, testId) {
  await page.addScriptTag({ path: axePath });
  const audit = await page.evaluate(async () => {
    const run = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
    return { violations: run.violations, incomplete: run.incomplete };
  });
  if (audit.incomplete.length) pendingManualReviews.push({ testId, url: page.url(), incomplete: audit.incomplete });
  assert.deepEqual(audit.violations, []);
  return audit;
}
async function testCase(id, options, fn) {
  const page = await browser.newPage({ viewport: { width: options.width ?? 1440, height: 1000 }, reducedMotion: "reduce", ...options.context });
  const row = { id, ...options, status: "FAIL", runtimeErrors: [], consoleErrors: [], requestFailures: [] };
  page.on("pageerror", error => row.runtimeErrors.push(String(error)));
  page.on("console", message => { if (message.type() === "error") row.consoleErrors.push(message.text()); });
  page.on("requestfailed", request => row.requestFailures.push({ url: request.url(), method: request.method(), failure: request.failure() }));
  try {
    await fn(page, row);
    assert.deepEqual(row.runtimeErrors, []);
    assert.deepEqual(row.consoleErrors, []);
    row.status = "PASS";
  } catch (error) {
    row.failure = String(error);
    await page.screenshot({ path: resolve(evidence, `${id}-FAIL.png`), fullPage: true }).catch(() => {});
  } finally {
    results.push(row);
    await page.close();
    console.log(JSON.stringify({ id: row.id, status: row.status, failure: row.failure, axeIncomplete: row.axe?.incomplete.length }));
  }
}
try {
  // Keep the original 45 style/page/width scenarios; replace superseded Portfolio
  // content assertions with the actual responsibility-separation contract.
  for (const style of styles) for (const pageKind of pageKinds) for (const width of widths) {
    const id = `PTF-LAYOUT-${style.id}-${pageKind}-${width}`;
    await testCase(id, { style: style.id, pageKind, width }, async (page, row) => {
      await goto(page, routeOf(style, pageKind));
      const main = page.locator("main");
      for (const tag of ["header", "main", "footer"]) assert.equal(await page.locator(tag).count(), 1);
      assert.equal(await main.locator("h1").count(), 1);
      await crossSiteMarkup(page);
      if (pageKind === "portfolio") {
        assert.equal(await main.locator('[data-portfolio-gateway="true"]').count(), 1);
        assert.equal(await main.getByRole("heading", { name: hubLabel, exact: true }).count(), 1);
        assert.equal(await main.locator("[data-case-summary], [data-home-case-summary], [data-showcase-id], [data-featured-case-id], img, article").count(), 0);
        const cta = main.locator('a[data-portfolio-showcase="true"]');
        assert.equal(await cta.count(), 1);
        assert.equal(await cta.getAttribute("href"), hubHref);
        for (const anchor of designContract.semanticAnchors.portfolio) assert.equal(await page.locator(`[id="${anchor}"]`).count(), 1, `Old Portfolio hash ${anchor} must still resolve`);
      } else if (pageKind === "home" && style.id === "modern") {
        assert.deepEqual(await main.locator(":scope > section").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-labelledby"))), ["home-title", "services-title", "about-title"]);
        assert.deepEqual(await main.locator("[data-core-service]").evaluateAll(nodes => nodes.map(node => node.dataset.coreService)), ["web", "system", "ai"]);
        assert.equal(await main.locator("[data-home-case-summary], [data-case-summary], [data-featured-case-id]").count(), 0);
        assert.equal(await main.locator("#featured-websites").getAttribute("href"), hubHref);
        for (const [anchor, target] of [["solutions", "/solutions"], ["technologies", "/about#capabilities"]]) {
          const actual = new URL(await main.locator(`#${anchor}`).getAttribute("href"), origin);
          const expected = new URL(target, origin);
          if (buildMode === "pages") expected.pathname += "/";
          assert.deepEqual([actual.origin, actual.pathname, actual.search, actual.hash], [expected.origin, expected.pathname, "", expected.hash]);
        }
        for (const anchor of designContract.semanticAnchors.home) assert.equal(await page.locator(`[id="${anchor}"]`).count(), 1);
        for (const target of ["#services", "#about", "footer"]) {
          await page.locator(target).evaluate(el => el.scrollIntoView({ block: "start" }));
          await page.waitForFunction(() => Math.abs(document.querySelector("header").getBoundingClientRect().top) <= 1);
        }
      } else if (pageKind === "home") {
        assert.deepEqual(await main.locator('[data-home-case-summary="true"]').evaluateAll(nodes => nodes.map(node => node.dataset.showcaseId)), ["qiangang-windows"]);
        assert.equal(await main.locator("[data-case-summary], [data-featured-case-id]").count(), 0);
        const section = main.locator("#featured-websites");
        assert.equal(await section.locator(`a[href="${hubHref}"]`).count(), 1);
        for (const card of await main.locator('[data-home-case-summary="true"]').all()) {
          await card.scrollIntoViewIfNeeded();
          const image = card.locator("img");
          await image.evaluate(async el => { await el.decode(); if (!el.naturalWidth) throw new Error("undecoded real featured image"); });
          assert.equal(await card.locator('a[data-cross-site-cta="showcase"]').count(), 1);
        }
        for (const anchor of designContract.semanticAnchors.home) assert.equal(await page.locator(`[id="${anchor}"]`).count(), 1);
      } else {
        assert.equal(await main.locator("[data-case-summary], [data-home-case-summary], [data-featured-case-id], [data-solution-case-id]").count(), 0, "Solutions contains references, not a duplicate exhibition");
        assert.deepEqual(await main.locator("[data-solution-case-group]").evaluateAll(nodes => nodes.map(node => node.dataset.solutionCaseGroup)), ["digital-presence", "enterprise-management", "system-integration", "ai-workflow"]);
        for (const anchor of designContract.semanticAnchors.solutions) assert.equal(await page.locator(`[id="${anchor}"]`).count(), 1);
        const digital = main.locator('[data-solution-showcase-links="digital-presence"]');
        assert.deepEqual(await digital.locator('a[data-cross-site-cta="showcase"]').evaluateAll(nodes => nodes.map(node => node.getAttribute("href"))), [windowsHref, hubHref]);
        assert.equal((await digital.locator(`a[href="${hubHref}"]`).textContent()).trim(), "探索網站展示作品");
        for (const solution of ["enterprise-management", "system-integration", "ai-workflow"]) assert.deepEqual(await main.locator(`[data-solution-showcase-links="${solution}"] a[data-cross-site-cta="showcase"]`).evaluateAll(nodes => nodes.map(node => node.getAttribute("href"))), [hubHref]);
        for (const article of await main.locator("article[id^='solution-']").all()) {
          const inquiry = article.locator('a[href]').filter({ hasText: /討論.*需求/ });
          assert.equal(await inquiry.count(), 1);
          const url = new URL(await inquiry.getAttribute("href"), origin);
          assert.equal(url.pathname.replace(/\/$/, ""), style.home);
          assert.equal(url.hash, "#contact");
        }
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 1, `horizontal overflow ${overflow}px`);
      row.overflow = overflow;
      if (width < 1024) {
        await page.evaluate(() => scrollTo(0, 0));
        const menu = page.locator(style.menu);
        await menu.focus();
        await page.keyboard.press("Enter");
        const navigation = page.locator(style.nav);
        const external = navigation.locator(`a[href="${hubHref}"]`);
        await external.waitFor({ state: "visible" });
        row.mobileExpandedAxe = await axe(page, `${id}-mobile-expanded`);
        await newTab(page, external, { keyboard: true });
        await menu.focus();
        await page.keyboard.press("Escape");
        await external.waitFor({ state: "hidden" });
      } else {
        await newTab(page, page.locator(`header a[href="${hubHref}"]`).first(), { keyboard: true });
      }
      await newTab(page, page.locator(`footer a[href="${hubHref}"]`), { unavailable: width === 375 });
      if ([375, 768, 1440].includes(width)) {
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: resolve(evidence, `${id}.png`), fullPage: true });
      }
      row.axe = await axe(page, id);
      const summaries = main.locator("details > summary");
      for (const summary of await summaries.all()) {
        await summary.focus(); await page.keyboard.press("Enter");
        assert.ok(await summary.evaluate(el => el.parentElement.open));
      }
      if (await summaries.count()) row.expandedAxe = await axe(page, `${id}-expanded`);
      row.reducedMotion = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
      assert.equal(row.reducedMotion, true);
    });
  }
  // Actual old URLs still resolve, then perform a same-origin compatibility
  // redirect. Only a trusted user action opens the external destination.
  for (const style of styles) for (const entry of legacySlugs) {
    const id = `PTF-COMPAT-${style.id}-${entry.kind}-${entry.slug}`;
    await testCase(id, { style: style.id, width: 375 }, async (page, row) => {
      const response = await page.request.get(new URL(`${style.prefix}${entry.path}/`, origin).href);
      assert.equal(response.status(), 200);
      const html = await response.text();
      assert.match(html, /data-portfolio-redirect="true"/);
      assert.match(html, /data-portfolio-fallback="true"/);
      const expected = `${style.prefix}/portfolio/#legacy-${entry.kind}-${entry.slug}`;
      const meta = html.match(/<meta\s+[^>]*http-equiv="refresh"[^>]*>/i)?.[0];
      assert.ok(meta && meta.includes(`0;url=${expected}`), `Exact same-origin static redirect ${expected}`);
      await page.goto(new URL(`${style.prefix}${entry.path}/`, origin).href, { waitUntil: "networkidle" });
      await page.waitForURL(url => url.pathname === gatewayPath(style) && url.hash === `#legacy-${entry.kind}-${entry.slug}`);
      await page.locator('[data-portfolio-showcase="true"]').waitFor();
      const cta = page.locator('[data-portfolio-showcase="true"]');
      await page.waitForFunction(expectedHref => document.querySelector('[data-portfolio-showcase="true"]')?.getAttribute("href") === expectedHref, ptfContract.entries.find(item => item.slug === entry.slug).href);
      row.destination = await cta.getAttribute("href");
      assert.equal(row.destination, ptfContract.entries.find(item => item.slug === entry.slug).href, "Legacy hash must resolve to its exact independently published destination");
      if (entry.kind === "project") assert.equal(row.destination, hubHref, "Unpublished plans must use the actual Hub without invented project routes");
      await newTab(page, cta, { keyboard: true });
      row.localRedirect = expected;
    });
  }
  for (const style of styles) for (const pageKind of ["contact", "quotation"]) for (const width of [375, 1440]) {
    const id = `PTF-STATE-${style.id}-${pageKind}-${width}`;
    await testCase(id, { style: style.id, pageKind, width }, async (page, row) => {
      await goto(page, routeOf(style, pageKind));
      if (pageKind === "contact") {
        await page.locator("#contact-inquiry-name").fill("PTF synthetic name");
        await page.locator("#contact-inquiry-email").fill("ptf@example.invalid");
        await page.locator("#contact-inquiry-message").fill("PTF synthetic request for retention verification only.");
      } else {
        await page.locator("#quotation-customer").fill("PTF synthetic customer");
        await page.locator("#quotation-project").fill("PTF synthetic project");
        const alternative = page.locator('input[name="quotation-complexity"]').last();
        await alternative.check();
      }
      await crossSiteMarkup(page);
      await newTab(page, page.locator(`footer a[href="${hubHref}"]`), { keyboard: true });
      if (pageKind === "quotation") {
        const related = page.locator('#quotation-next-step a[data-cross-site-cta="showcase"]');
        assert.equal(await related.count(), 1);
        await newTab(page, related);
      }
      row.statePreserved = true;
    });
  }
  await testCase("PTF-MOTION-PREFERENCE-CHANGE", { style: "modern", width: 1440, context: { reducedMotion: "no-preference" } }, async (page, row) => {
    await goto(page, "/about");
    const link = page.locator(`footer a[href="/contact${buildMode === "pages" ? "/" : ""}"]`);
    await link.scrollIntoViewIfNeeded();
    row.normal = await link.evaluate(el => ({ matches: matchMedia("(prefers-reduced-motion: reduce)").matches, property: getComputedStyle(el).transitionProperty, duration: getComputedStyle(el).transitionDuration }));
    assert.equal(row.normal.matches, false);
    assert.notEqual(row.normal.property, "none");
    assert.ok(row.normal.duration.split(",").some(value => parseFloat(value) > 0));
    await page.emulateMedia({ reducedMotion: "reduce" });
    row.reduced = await link.evaluate(el => ({ matches: matchMedia("(prefers-reduced-motion: reduce)").matches, property: getComputedStyle(el).transitionProperty, duration: getComputedStyle(el).transitionDuration }));
    assert.equal(row.reduced.matches, true);
    assert.equal(row.reduced.property, "none", "The real preference change disables the affected navigation transition");
    await link.focus();
    assert.ok(await link.evaluate(el => el === document.activeElement));
    await newTab(page, page.locator(`footer a[href="${hubHref}"]`), { keyboard: true });
  });
  for (const style of styles) {
    await testCase(`PTF-NOJS-${style.id}`, { style: style.id, width: 375, context: { javaScriptEnabled: false } }, async (page, row) => {
      await goto(page, `${style.prefix}/portfolio`);
      assert.equal(await page.locator('[data-portfolio-showcase="true"]').getAttribute("href"), hubHref);
      assert.equal(await page.locator('[data-portfolio-showcase="true"]').getAttribute("target"), "_blank");
      await page.goto(new URL(`${style.prefix}/portfolio/showcases/qiangang-windows/`, origin).href, { waitUntil: "networkidle" });
      assert.equal(new URL(page.url()).pathname, gatewayPath(style));
      assert.equal(new URL(page.url()).hash, "#legacy-showcase-qiangang-windows");
      assert.equal(await page.locator('[data-portfolio-showcase="true"]').getAttribute("href"), hubHref, "No-JS fallback is the genuine public Hub, never a guessed detail");
      row.noJavaScriptMetaRedirectAndFallback = true;
    });
    await testCase(`PTF-HASH-GUARD-${style.id}`, { style: style.id, width: 375 }, async (page, row) => {
      await goto(page, `${style.prefix}/portfolio/#https://evil.example/?customer=synthetic`);
      const cta = page.locator('[data-portfolio-showcase="true"]');
      assert.equal(await cta.getAttribute("href"), hubHref);
      await page.evaluate(() => { location.hash = "legacy-showcase-qiangang-windows"; });
      await page.waitForFunction(href => document.querySelector('[data-portfolio-showcase="true"]')?.getAttribute("href") === href, windowsHref);
      await page.evaluate(() => { location.hash = "legacy-project-enterprise-management"; });
      await page.waitForFunction(() => document.querySelector('[data-portfolio-showcase="true"]')?.getAttribute("href") === "https://showcase.xplorekaleidoscope.com/");
      for (const slug of withdrawnBrandIds) {
        const path = `${style.prefix}/portfolio/showcases/${slug}/`;
        const response = await page.request.get(new URL(path, origin).href);
        assert.equal(response.status(), 404, path);
      }
      row.unknownHashRejectedAndKnownHashChangesResolved = true;
    });
  }
} finally {
  const output = { task: "PTF-001", mode: buildMode, origin: origin.href, browser: browser.version(), independentFixture: ptfContract, expected: expectedCases, results, nativeNewTabActions: popups, manualReview: { status: pendingManualReviews.length ? "PENDING" : "NOT_REQUIRED", scans: pendingManualReviews }, caveats: ["Synthetic popup destination responses prove native browser behavior; live external availability is verified separately.", "Axe incomplete targets require recorded manual review; automated no-violation output is not full WCAG certification.", "requestFailures retain raw browser diagnostics; no transport event is silently changed into a successful resource response."] };
  await writeFile(resolve(evidence, "results.json"), JSON.stringify(output, null, 2) + "\n");
  await browser.close();
}
assert.equal(results.length, expectedCases);
assert.equal(results.filter(row => row.status === "PASS").length, expectedCases);
