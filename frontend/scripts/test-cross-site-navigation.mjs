import assert from "node:assert/strict";
import test from "node:test";
import { crossSiteLinkProps, officialReturnDestinations, officialReturnHref, showcaseRootHref } from "../src/lib/design-collection/cross-site-navigation.ts";
import { brandWebsiteShowcases } from "../src/config/website-showcases.ts";

test("OW006 all reviewed existing Hub and service preview destinations keep exact URL and no forced target", () => {
  for (const href of [showcaseRootHref, ...brandWebsiteShowcases.map(entry => entry.href)]) {
    const props = crossSiteLinkProps(href);
    assert.equal(props.href, href);
    assert.equal(props.rel, "noreferrer");
    assert.equal(Object.hasOwn(props, "target"), false);
    assert.equal(props["data-cross-site-cta"], href.startsWith("https://web.") ? "service-preview" : "showcase");
  }
});
test("OW006 rejects arbitrary, unapproved or context-bearing URLs without normalization", () => {
  for (const href of [
    "https://showcase.xplorekaleidoscope.com/products/xk-shop/m1/",
    "https://showcase.xplorekaleidoscope.com/march-tangbao/?customer=synthetic",
    "https://showcase.xplorekaleidoscope.com/march-tangbao/#context",
    "https://showcase.xplorekaleidoscope.com//march-tangbao/",
    "https://showcase.xplorekaleidoscope.com/%6darch-tangbao/",
    "https://showcase.xplorekaleidoscope.com/other/../march-tangbao/",
    "https://showcase.xplorekaleidoscope.com:443/march-tangbao/",
    "http://showcase.xplorekaleidoscope.com/march-tangbao/",
    "https://showcase.xplorekaleidoscope.com.evil.example/",
    "https://user@showcase.xplorekaleidoscope.com/march-tangbao/",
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
