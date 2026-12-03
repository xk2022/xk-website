import assert from "node:assert/strict";

export function footerText(markup) {
  return markup.replace(/<[^>]*>/g, "").replace(/&(?:amp|quot|apos|lt|gt|#39|#x([0-9a-f]+)|#(\d+));/gi, (entity, hex, decimal) => {
    if (hex || decimal) return String.fromCodePoint(parseInt(hex ?? decimal, hex ? 16 : 10));
    return { "&amp;": "&", "&quot;": '"', "&apos;": "'", "&#39;": "'", "&lt;": "<", "&gt;": ">" }[entity.toLowerCase()];
  }).replace(/\s+/g, " ").trim();
}

export function footerAttributes(tag) {
  const values = new Map();
  for (const match of tag.matchAll(/\s([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    assert.ok(!values.has(match[1]), `Duplicate attribute ${match[1]}`);
    values.set(match[1], footerText(match[2] ?? match[3] ?? match[4] ?? ""));
  }
  return values;
}

export function footerAnchors(markup) {
  return [...markup.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi)].map(([raw, tag, content]) => ({ raw, attributes: footerAttributes(tag), text: footerText(content) }));
}

export function modernFooterMarkup(html) {
  const footers = [...html.matchAll(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi)];
  return footers.find(([markup]) => footerAttributes(markup.match(/^<footer\b[^>]*>/i)[0]).has("data-modern-footer"))?.[0] ?? "";
}

export function expectedModernFooterPaths(contract, privacyPublished = false) {
  return [...contract.modernFooter.internalPaths, ...contract.modernServiceRoutes.map(({ path }) => path), ...(privacyPublished ? ["/privacy"] : [])].sort();
}

export function verifyModernFooterMarkup(html, contract, { ownerEmail, privacyPublished = false, origin = "https://www.xplorekaleidoscope.com", label = "Modern Footer" }) {
  const footers = [...html.matchAll(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi)].map(([markup]) => markup);
  assert.equal(footers.length, 1, `${label} requires exactly one Footer`);
  const footer = footers[0];
  const policy = contract.modernFooter;
  assert.equal(footerAttributes(footer.match(/^<footer\b[^>]*>/i)[0]).get("data-modern-footer"), policy.marker, `${label} requires the approved bilingual three-column Footer`);
  const columnTags = [...footer.matchAll(/<(section|nav)\b[^>]*>/gi)].map(([tag]) => footerAttributes(tag)).filter(attrs => attrs.has("data-footer-column"));
  assert.deepEqual(columnTags.map(attrs => attrs.get("data-footer-column")), policy.columns.map(({ id }) => id), `${label} column order`);
  assert.deepEqual([...footer.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(([, content]) => footerText(content)), policy.columns.map(({ label }) => label), `${label} bilingual column headings`);
  for (const { id, ariaLabel } of policy.columns.filter(({ ariaLabel }) => ariaLabel)) {
    assert.equal(columnTags.find(attrs => attrs.get("data-footer-column") === id).get("aria-label"), ariaLabel, `${label} ${id} accessible navigation label`);
  }
  assert.doesNotMatch(footerText(footer), /網站導覽|暫定|待確認/, `${label} must not expose removed navigation or provisional copy`);
  const links = footerAnchors(footer);
  const internal = links.filter(({ attributes }) => attributes.get("href")?.startsWith("/"));
  for (const { attributes } of internal) {
    const href = attributes.get("href");
    assert.ok(href.startsWith("/") && !href.startsWith("//"), `${label} internal link must be origin-relative`);
    const url = new URL(href, origin);
    assert.equal(url.origin, origin);
    assert.equal(url.search + url.hash, "", `${label} internal links must not use old fragments or personal context`);
    assert.ok(!url.pathname.endsWith("//"), `${label} must not normalize extra trailing slashes`);
  }
  const pathOf = ({ attributes }) => new URL(attributes.get("href"), origin).pathname.replace(/\/$/, "") || "/";
  const paths = internal.map(pathOf);
  assert.deepEqual(paths.slice().sort(), expectedModernFooterPaths(contract, privacyPublished), `${label} exact internal links; no missing or duplicate destinations`);
  const expectedLabels = [...policy.links, ...contract.modernServiceRoutes.map(({ path, footerLabel }) => ({ path, label: footerLabel })), ...(privacyPublished ? [{ path: "/privacy", label: policy.privacyLabel }] : [])];
  for (const item of expectedLabels) {
    const link = internal.find(value => pathOf(value) === item.path);
    assert.equal(link.text, item.label, `${label} bilingual label for ${item.path}`);
    if (item.ariaLabel) assert.equal(link.attributes.get("aria-label"), item.ariaLabel, `${label} home accessible name`);
  }
  const emailLinks = links.filter(({ attributes }) => attributes.get("href")?.startsWith("mailto:") || attributes.has("data-footer-contact-email"));
  assert.equal(emailLinks.length, 1, `${label} exact one approved raw contact Email`);
  const email = emailLinks[0];
  assert.equal(email.attributes.get("data-footer-contact-email"), "true");
  assert.equal(email.attributes.get("href"), `mailto:${ownerEmail}`, `${label} raw Email is the sole approved recipient without query or extra data`);
  for (const name of ["target", "ping", "download", "onclick", "data-inquiry-state"]) assert.ok(!email.attributes.has(name), `${label} raw contact Email must not be a draft action or transfer extra data: ${name}`);
  assert.ok(email.text.includes(ownerEmail) && email.text.includes("電子郵件") && email.text.includes("Email"), `${label} Email must be visible and bilingual`);
  const hubLinks = links.filter(({ attributes }) => attributes.get("href") === policy.hubHref);
  assert.equal(hubLinks.length, 1, `${label} exactly one approved Showcase root`);
  assert.equal(hubLinks[0].text, policy.hubLabel);
  const hub = hubLinks[0].attributes;
  assert.equal(hub.get("data-cross-site-cta"), "showcase");
  assert.equal(hub.get("rel"), "noopener noreferrer");
  assert.equal(hub.get("target"), "_blank", `${label} Showcase must preserve the official page in its original tab`);
  assert.ok(/另開新分頁|new tab/i.test(hub.get("aria-label") ?? ""), `${label} Showcase must announce its new-tab behavior`);
  for (const name of ["ping", "download", "onclick"]) assert.ok(!hub.has(name), `${label} Showcase must preserve native no-transfer policy: ${name}`);
  assert.ok(footerText(footer).includes(contract.crossSiteNavigation.externalNote), `${label} requires the existing external-site notice`);
  const remote = links.filter(({ attributes }) => !attributes.get("href")?.startsWith("/") && !attributes.get("href")?.startsWith("mailto:"));
  assert.deepEqual(remote.map(({ attributes }) => attributes.get("href")), [policy.hubHref], `${label} no unapproved external destinations`);
  const marked = footerAnchors(html).filter(({ attributes }) => attributes.has("data-footer-contact-email"));
  assert.equal(marked.length, 1, `${label} raw contact exception must not escape or duplicate outside Footer`);
  assert.equal(marked[0].raw, email.raw);
  return { footer, rawContactAnchor: email.raw, links, paths };
}
