import assert from "node:assert/strict";
import test from "node:test";
import { crossSiteLinkProps, officialReturnDestinations, officialReturnHref, showcaseRootHref } from "../src/lib/design-collection/cross-site-navigation.ts";
import { portfolioCompatibilityEntries, portfolioGatewayPath, portfolioRedirectHref, portfolioEntryFromHash, showcaseLinkProps } from "../src/config/portfolio-compatibility.ts";
import fixture from "./fixtures/portfolio-showcase-contract.json" with { type: "json" };
import { brandWebsiteShowcases } from "../src/config/website-showcases.ts";

test("PTF001 reviewed Hub and service-preview destinations keep exact URL and protected native new-tab behavior", () => {
  for (const href of [showcaseRootHref, ...brandWebsiteShowcases.map(entry => entry.href), ...fixture.publishedShowcaseHrefs]) {
    const props = crossSiteLinkProps(href);
    assert.equal(props.href, href);
    assert.equal(props.rel, "noopener noreferrer");
    assert.equal(props.target, "_blank");
    for (const key of ["onclick", "ping", "download"]) assert.equal(Object.hasOwn(props, key), false);
    assert.equal(props["data-cross-site-cta"], href.startsWith("https://web.") ? "service-preview" : "showcase");
  }
});
test("OW006 rejects arbitrary, unapproved or context-bearing URLs without normalization", () => {
  for (const href of [
    "https://showcase.xplorekaleidoscope.com/products/xk-shop/m1/",
    "https://showcase.xplorekaleidoscope.com/templates/qiangang-windows/?customer=synthetic",
    "https://showcase.xplorekaleidoscope.com/templates/qiangang-windows/#context",
    "https://showcase.xplorekaleidoscope.com//templates/qiangang-windows/",
    "https://showcase.xplorekaleidoscope.com/templates/%71iangang-windows/",
    "https://showcase.xplorekaleidoscope.com/other/../templates/qiangang-windows/",
    "https://showcase.xplorekaleidoscope.com:443/templates/qiangang-windows/",
    "http://showcase.xplorekaleidoscope.com/templates/qiangang-windows/",
    "https://showcase.xplorekaleidoscope.com.evil.example/",
    "https://user@showcase.xplorekaleidoscope.com/templates/qiangang-windows/",
    "https://web.xplorekaleidoscope.com/?redirect=synthetic",
  ]) assert.throws(() => crossSiteLinkProps(href));
});
test("OW006 return destinations are fixed, absolute and have no query or redirect", () => {
  assert.deepEqual(Object.keys(officialReturnDestinations), ["gateway", "solutions", "quotation", "contact"]);
  for (const [key, href] of Object.entries(officialReturnDestinations)) {
    assert.equal(officialReturnHref(key), href);
    const parsed = new URL(href);
    assert.equal(parsed.origin, "https://www.xplorekaleidoscope.com");
    assert.equal(parsed.search + parsed.hash, "");
  }
  assert.throws(() => officialReturnHref("https://other.example/"));
  assert.throws(() => officialReturnHref("__proto__"));
});


test("PTF001 compatibility inventory exactly matches the independently verified published routes", () => {
  assert.deepEqual(portfolioCompatibilityEntries, fixture.entries);
  assert.equal(new Set(portfolioCompatibilityEntries.map(entry => entry.hash)).size, 5);
  assert.equal(portfolioCompatibilityEntries.length, 5);
});
for (const [style, prefix] of Object.entries(fixture.stylePrefixes)) {
  for (const entry of fixture.entries) {
    test(`PTF001 ${style} retained ${entry.kind}/${entry.slug} redirects only to its same-origin gateway`, () => {
      assert.equal(portfolioGatewayPath(style), `${prefix}/portfolio/`);
      assert.equal(portfolioRedirectHref(style, entry.kind, entry.slug), `${prefix}/portfolio/#${entry.hash}`);
      assert.deepEqual(portfolioEntryFromHash(`#${entry.hash}`), entry);
      assert.deepEqual(showcaseLinkProps(entry.href), { href: entry.href, target: "_blank", rel: "noopener noreferrer", "data-cross-site-cta": "showcase" });
    });
  }
}
test("PTF001 raw hash allowlist never forwards arbitrary URLs, encoded paths or contextual fields", () => {
  for (const value of ["", "legacy-showcase-qiangang-windows", "#legacy-showcase-unknown", "#legacy-showcase-qiangang-windows?customer=synthetic", "#%6cegacy-showcase-qiangang-windows", "#legacy-showcase-qiangang-windows/", "##legacy-showcase-qiangang-windows", "#https://evil.invalid/", "#legacy-project-corporate-website\n", null, undefined, { hash: "#legacy-showcase-qiangang-windows" }]) assert.equal(portfolioEntryFromHash(value), null);
});
test("PTF001 invalid styles/slugs/kinds cannot generate invented compatibility paths", () => {
  for (const style of ["modern/../other", "planned", "MODERN", "__proto__", null]) assert.throws(() => portfolioGatewayPath(style));
  for (const [kind, slug] of [["technical-project", "not-real"], ["brand-showcase", "unknown"], ["technical-project", "qiangang-windows"], ["brand-showcase", "corporate-website"], ["__proto__", "corporate-website"], ["technical-project", "corporate-website?private=synthetic"]]) assert.throws(() => portfolioRedirectHref("modern", kind, slug));
});
test("PTF001 client-safe Showcase helper admits only exact verified destinations", () => {
  assert.deepEqual(showcaseLinkProps(), { href: fixture.hubHref, target: "_blank", rel: "noopener noreferrer", "data-cross-site-cta": "showcase" });
  for (const href of [fixture.servicePreviewHref, "https://showcase.xplorekaleidoscope.com/clients/qiangang-windows/", "https://showcase.xplorekaleidoscope.com/corporate-website/", "https://showcase.xplorekaleidoscope.com/campaign-website-design/", "https://showcase.xplorekaleidoscope.com/qiangang-windows/", fixture.hubHref + "?customer=synthetic", fixture.hubHref + "#context", "//showcase.xplorekaleidoscope.com/", "http://showcase.xplorekaleidoscope.com/", "https://showcase.xplorekaleidoscope.com:443/", "https://showcase.xplorekaleidoscope.com.evil.invalid/", null]) assert.throws(() => showcaseLinkProps(href));
});

// Static output guards are also exercised with adversarial markup, independently
// of the rendering code, so a permissive validator cannot manufacture a PASS.
const { verifyShowcaseAnchor, verifyPortfolioCompatibilityMarkup, verifyNoPortfolioPromotionMarkup } = await import("./portfolio-showcase-contract.mjs");
const escapeAttribute = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
function hubAnchor(attributes = {}) {
  return { attributes: new Map(Object.entries({ href: fixture.hubHref, target: "_blank", rel: "noopener noreferrer", "data-cross-site-cta": "showcase", "aria-label": fixture.newTabLabel, ...attributes })) };
}
function staticGateway() {
  const anchorIds = [...fixture.rootAnchors, ...fixture.entries.map(entry => entry.hash)];
  return `<main><section data-portfolio-gateway="true"><h1>${fixture.label}</h1>${anchorIds.map(id => `<span id="${id}"></span>`).join("")}<a href="${fixture.hubHref}" target="_blank" rel="noopener noreferrer" data-cross-site-cta="showcase" data-portfolio-showcase="true" aria-label="${fixture.newTabLabel}">${fixture.label}</a></section></main>`;
}
function staticDeep(prefix, entry) {
  const target = `${prefix}/portfolio/#${entry.hash}`;
  return `<meta http-equiv="refresh" content="0;url=${escapeAttribute(target)}"><main><section data-portfolio-redirect="true"><h1>作品入口已整合</h1><a href="${escapeAttribute(target)}" data-portfolio-fallback="true">繼續前往作品入口</a></section></main>`;
}
test("PTF-GUARD all30 approved compatibility outputs retain their exact role and no exhibition content", () => {
  for (const prefix of Object.values(fixture.stylePrefixes)) {
    assert.equal(verifyPortfolioCompatibilityMarkup(staticGateway(), `${prefix}/portfolio`, fixture), true);
    verifyNoPortfolioPromotionMarkup(staticGateway(), `${prefix}/portfolio`, fixture);
    for (const entry of fixture.entries) {
      const path = `${prefix}/portfolio/${entry.kind === "brand-showcase" ? "showcases/" : ""}${entry.slug}`;
      const markup = staticDeep(prefix, entry);
      assert.equal(verifyPortfolioCompatibilityMarkup(markup, path, fixture), true);
      verifyNoPortfolioPromotionMarkup(markup, path, fixture);
    }
  }
});
for (const [label, attributes] of [
  ["unpublished path", { href: fixture.hubHref + "clients/qiangang-windows/" }],
  ["cross-domain lookalike", { href: "https://showcase.xplorekaleidoscope.com.evil.invalid/" }],
  ["query context", { href: fixture.hubHref + "?customer=synthetic" }],
  ["same-tab", { target: "_self" }],
  ["missing opener guard", { rel: "noreferrer" }],
  ["missing referrer guard", { rel: "noopener" }],
  ["missing new-tab warning", { "aria-label": fixture.label }],
  ["incorrect marker", { "data-cross-site-cta": "official" }],
  ["tracking side effect", { ping: "https://evil.invalid/" }],
  ["download side effect", { download: "true" }],
  ["script side effect", { onclick: "synthetic()" }],
]) {
  test(`PTF-GUARD rejects ${label} without broadening cross-site permission`, () => assert.throws(() => verifyShowcaseAnchor(hubAnchor(attributes), fixture, label)));
}
test("PTF-GUARD rejects duplicated galleries, missing old anchors, automatic remote navigation and retired promotion", () => {
  const html = staticGateway();
  for (const markup of [html.replace("</section>", '<article data-showcase-id="qiangang-windows">duplicate</article></section>'), html.replace('<span id="website-cases"></span>', ""), '<meta http-equiv="refresh" content="0;url=https://showcase.xplorekaleidoscope.com/">' + html, html.replace('data-portfolio-gateway="true"', '')]) assert.throws(() => verifyPortfolioCompatibilityMarkup(markup, "/portfolio", fixture));
  assert.throws(() => verifyNoPortfolioPromotionMarkup('<main><a href="/portfolio/showcases/qiangang-windows">Retired</a></main>', "/solutions", fixture));
});
test("PTF-GUARD deep-route redirects reject remote, delayed, mismatched and missing native fallbacks", () => {
  const entry = fixture.entries.find(({ slug }) => slug === "qiangang-windows");
  const path = "/portfolio/showcases/qiangang-windows";
  const html = staticDeep("", entry);
  for (const markup of [html.replaceAll(`/portfolio/#${entry.hash}`, fixture.hubHref), html.replace("0;url=", "5;url="), html.replace(`href="/portfolio/#${entry.hash}"`, 'href="/portfolio/#legacy-showcase-campaign-website-design"'), html.replace('data-portfolio-fallback="true"', ''), html.replace('data-portfolio-fallback="true"', 'data-portfolio-fallback="true" target="_blank"')]) assert.throws(() => verifyPortfolioCompatibilityMarkup(markup, path, fixture));
});


test("PTF-GUARD exact native skip links target the unique main on all30 compatibility routes", () => {
  for (const prefix of Object.values(fixture.stylePrefixes)) {
    const root = `${prefix}/portfolio`;
    const markup = '<a href="#main-content">Skip</a>' + staticGateway().replace("<main>", '<main id="main-content">');
    verifyNoPortfolioPromotionMarkup(markup, root, fixture);
    for (const entry of fixture.entries) {
      const path = `${root}/${entry.kind === "brand-showcase" ? "showcases/" : ""}${entry.slug}`;
      verifyNoPortfolioPromotionMarkup('<a href="#main-content">Skip</a>' + staticDeep(prefix, entry).replace("<main>", '<main id="main-content">'), path, fixture);
    }
  }
});
test("PTF-GUARD skip exception never allows retired-route CTAs, duplicate targets or side effects", () => {
  const valid = '<a href="#main-content">Skip</a><main id="main-content"></main>';
  for (const invalid of [
    valid.replace('href="#main-content"', 'href="/portfolio#main-content"'),
    valid.replace('href="#main-content"', 'href="/portfolio/#main-content"'),
    valid.replace('href="#main-content"', 'href="#website-cases"'),
    valid.replace('id="main-content"', 'id="wrong-main"'),
    valid + '<span id="main-content"></span>',
    valid.replace('<main id="main-content"></main>', '<section id="main-content"></section>'),
    valid.replace('href="#main-content"', 'href="#main-content" target="_blank"'),
    valid.replace('href="#main-content"', 'href="#main-content" onclick="synthetic()"'),
  ]) assert.throws(() => verifyNoPortfolioPromotionMarkup(invalid, "/portfolio", fixture));
});
