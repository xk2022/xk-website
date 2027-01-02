import assert from "node:assert/strict";
import { footerAnchors, footerAttributes, footerText } from "./modern-footer-contract.mjs";

export function portfolioCompatibilityIdentity(path, contract) {
  for (const [style, prefix] of Object.entries(contract.stylePrefixes)) {
    const gateway = prefix + "/portfolio";
    if (path === gateway) return { style, gateway, entry: null };
    for (const entry of contract.entries) {
      const legacy = gateway + (entry.kind === "brand-showcase" ? "/showcases/" : "/") + entry.slug;
      if (path === legacy) return { style, gateway, entry };
    }
  }
  return null;
}

export function compatibilityRedirectHref(value, identity) {
  if (typeof value !== "string" || value.startsWith("//")) return false;
  const expected = identity.gateway + "#" + identity.entry.hash;
  return value === expected || value === identity.gateway + "/#" + identity.entry.hash;
}

/** An allowlisted URL is insufficient: every Showcase entrance must retain the caller's tab. */
export function verifyShowcaseAnchor(anchor, contract, label) {
  const attrs = anchor.attributes;
  assert.ok(contract.publishedShowcaseHrefs.includes(attrs.get("href")), `${label} must use an exact source-verified public Showcase URL`);
  assert.equal(attrs.get("data-cross-site-cta"), "showcase", `${label} Showcase marker`);
  assert.equal(attrs.get("target"), contract.target, `${label} Showcase opens a new tab`);
  assert.equal(attrs.get("rel"), contract.rel, `${label} Showcase prevents opener and referrer transfer`);
  assert.match(attrs.get("aria-label") ?? "", /新分頁|new tab/i, `${label} must announce the new tab`);
  for (const name of ["ping", "download", "onclick"]) assert.ok(!attrs.has(name), `${label} no side-effect attribute ${name}`);
}

/** All 18 retained URLs remain static and truthful; only the three gateways link to the Hub. */
export function verifyPortfolioCompatibilityMarkup(html, path, contract, label = path) {
  const identity = portfolioCompatibilityIdentity(path, contract);
  if (!identity) return false;
  const visible = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const main = visible.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
  assert.ok(main, `${label} requires a usable static main`);
  assert.doesNotMatch(main, /<(?:article|img|form|input|textarea|select)\b/i, `${label} must not duplicate case galleries, screenshots or forms`);
  for (const marker of [...contract.forbiddenExhibitionMarkers, "data-showcase-id", "data-home-case-summary"]) {
    assert.doesNotMatch(main, new RegExp(`\\s${marker}(?:\\s|=|>)`), `${label} must not restore retired exhibition marker ${marker}`);
  }
  const tags = [...main.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)].map(([tag]) => footerAttributes(tag));
  const markerCount = name => tags.filter(attrs => attrs.has(name)).length;
  const anchors = footerAnchors(main);
  if (identity.entry === null) {
    assert.equal(markerCount(contract.gatewayMarker), 1, `${label} requires one compatibility gateway`);
    assert.equal(markerCount(contract.redirectMarker), 0, `${label} root must not auto-navigate away`);
    const links = anchors.filter(({ attributes }) => attributes.has(contract.gatewayLinkMarker));
    assert.equal(links.length, 1, `${label} requires one no-JavaScript public Showcase fallback`);
    assert.equal(links[0].attributes.get("href"), contract.hubHref, `${label} SSR gateway defaults to the verified Hub overview`);
    verifyShowcaseAnchor(links[0], contract, label);
    for (const id of [...contract.rootAnchors, ...contract.entries.map(entry => entry.hash)]) {
      assert.equal(tags.filter(attrs => attrs.get("id") === id).length, 1, `${label} preserves one #${id} compatibility anchor`);
    }
    assert.equal(anchors.filter(({ attributes }) => attributes.has(contract.fallbackMarker)).length, 0, `${label} root has no extra local redirect`);
    assert.equal((visible.match(/<meta\b(?=[^>]*http-equiv="refresh")[^>]*>/gi) ?? []).length, 0, `${label} root must never auto-open a remote site`);
  } else {
    assert.equal(markerCount(contract.redirectMarker), 1, `${label} requires one legacy deep-route redirect`);
    assert.equal(markerCount(contract.gatewayMarker), 0, `${label} deep route redirects internally rather than duplicating gateways`);
    const refresh = [...visible.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => footerAttributes(tag)).filter(attrs => attrs.get("http-equiv")?.toLowerCase() === "refresh");
    assert.equal(refresh.length, 1, `${label} requires one static no-JavaScript same-site redirect`);
    const content = refresh[0].get("content") ?? "";
    assert.ok(content.startsWith("0;url="), `${label} redirect must be immediate and contain no delayed navigation`);
    assert.ok(compatibilityRedirectHref(content.slice(6), identity), `${label} redirect must reach only its exact local gateway and allowlisted hash`);
    const fallback = anchors.filter(({ attributes }) => attributes.has(contract.fallbackMarker));
    assert.equal(fallback.length, 1, `${label} requires one visible native fallback`);
    assert.ok(compatibilityRedirectHref(fallback[0].attributes.get("href"), identity), `${label} fallback must retain the exact legacy identity`);
    assert.equal(fallback[0].attributes.get("href"), content.slice(6), `${label} native fallback and static redirect must agree`);
    assert.ok(footerText(fallback[0].text), `${label} fallback must be labelled`);
    for (const name of ["target", "ping", "download", "onclick"]) assert.ok(!fallback[0].attributes.has(name), `${label} same-site fallback must not carry ${name}`);
    assert.equal(anchors.filter(({ attributes }) => attributes.get("data-cross-site-cta") === "showcase").length, 0, `${label} deep redirects must not auto-open or duplicate remote destinations`);
  }
  return true;
}

export function verifyNoPortfolioPromotionMarkup(html, path, contract, label = path) {
  const identity = portfolioCompatibilityIdentity(path, contract);
  const visible = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const skipTargets = [...visible.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)].map(([tag]) => ({ tag, attributes: footerAttributes(tag) })).filter(({ attributes }) => attributes.get("id") === "main-content");
  const validSkipTarget = skipTargets.length === 1 && /^<main\b/i.test(skipTargets[0].tag);
  for (const anchor of footerAnchors(visible)) {
    const attrs = anchor.attributes;
    const href = attrs.get("href") ?? "";
    // A raw, native skip link is same-document navigation, not Portfolio promotion.
    // Do not extend this exception to an absolute route, other hash or duplicate target.
    if (href === "#main-content" && validSkipTarget && ["target", "ping", "download", "onclick"].every(name => !attrs.has(name))) continue;
    const destination = new URL(href, `https://www.xplorekaleidoscope.com${path || "/"}`);
    if (destination.origin !== "https://www.xplorekaleidoscope.com" || !/(?:^|\/)portfolio(?:\/|$)/.test(destination.pathname)) continue;
    assert.ok(identity?.entry && attrs.has(contract.fallbackMarker) && compatibilityRedirectHref(href, identity), `${label} must not promote a retired local Portfolio route: ${href}`);
  }
}
