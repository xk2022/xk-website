import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { expectedModernFooterPaths, footerAnchors, modernFooterMarkup, verifyModernFooterMarkup } from "./modern-footer-contract.mjs";

const contract = JSON.parse(readFileSync(new URL("./fixtures/design-collection-contract.json", import.meta.url), "utf8"));
const { ownerEmail } = JSON.parse(readFileSync(new URL("./fixtures/contact-contract.json", import.meta.url), "utf8"));
const options = { ownerEmail };
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
const anchor = (href, label, attributes = "") => `<a href="${escape(href)}" ${attributes}>${escape(label)}</a>`;
function fixture(privacyPublished = false) {
  const policy = contract.modernFooter;
  const linkFor = path => {
    const row = policy.links.find(row => row.path === path);
    return anchor(path, row.label, row.ariaLabel ? `aria-label="${row.ariaLabel}"` : "");
  };
  const email = anchor(`mailto:${ownerEmail}`, `電子郵件 Email ${ownerEmail}`, 'data-footer-contact-email="true"');
  const serviceLinks = contract.modernServiceRoutes.map(row => anchor(row.path, row.footerLabel)).join("");
  return `<footer data-modern-footer="${policy.marker}">${linkFor("/modern")}
    <section data-footer-column="contact"><h2>聯絡資訊 CONTACT</h2>${email}${linkFor("/contact")}</section>
    <nav data-footer-column="services" aria-label="服務分類 Services"><h2>服務項目 SERVICES</h2>${serviceLinks}</nav>
    <nav data-footer-column="solutions" aria-label="解決方案 Solutions"><h2>解決方案 SOLUTIONS</h2>${anchor(policy.hubHref, policy.hubLabel, 'data-cross-site-cta="showcase" rel="noopener noreferrer" target="_blank" aria-label="作品展示中心｜Showcase（另開新分頁）"')}${linkFor("/quotation")}<p>${contract.crossSiteNavigation.externalNote}</p></nav>
    ${linkFor("/")}${privacyPublished ? anchor("/privacy", policy.privacyLabel) : ""}</footer>`;
}
const original = fixture();
const check = markup => verifyModernFooterMarkup(markup, contract, options);

test("SRV-FINAL-FOOTER approved three columns contain exactly9 internal paths and five direct service links", () => {
  const result = check(original);
  assert.equal(result.paths.length, 9);
  assert.deepEqual(result.paths.slice().sort(), expectedModernFooterPaths(contract));
  assert.equal(result.links.length, 11);
  assert.equal(modernFooterMarkup(original), original);
  assert.equal(modernFooterMarkup('<footer aria-label="Heritage">unchanged</footer>'), "");
});
test("SRV-FINAL-FOOTER existing Privacy gate is required, never inferred from a deployment instruction", () => {
  assert.throws(() => check(fixture(true)));
  assert.throws(() => verifyModernFooterMarkup(original, contract, { ownerEmail, privacyPublished: true }));
  assert.equal(verifyModernFooterMarkup(fixture(true), contract, { ownerEmail, privacyPublished: true }).paths.length, 10);
});
for (const [name, from, to] of [
  ["legacy service fragments", 'href="/services/web-design"', 'href="/services#website-development"'],
  ["context-bearing internal URL", 'href="/quotation"', 'href="/quotation?customer=synthetic"'],
  ["unknown service URL", 'href="/services/java-development"', 'href="/services/java"'],
  ["extra slash normalization", 'href="/contact"', 'href="/contact//"'],
  ["protocol-relative URL", 'href="/contact"', 'href="//www.xplorekaleidoscope.com/contact"'],
  ["single-language label", ">作品展示中心｜Showcase</a>", ">作品展示中心</a>"],
  ["missing three-column marker", 'data-modern-footer="bilingual-three-column"', ""],
  ["unexpected column order", 'data-footer-column="contact"', 'data-footer-column="solutions"'],
  ["old directory copy", "聯絡資訊 CONTACT", "網站導覽"],
  ["provisional copy", "聯絡資訊 CONTACT", "聯絡資訊 CONTACT 暫定"],
  ["unconfirmed copy", "聯絡資訊 CONTACT", "聯絡資訊 CONTACT 待確認"],
  ["unpublished Privacy", 'href="/contact"', 'href="/privacy"'],
  ["wrong raw Email recipient", `mailto:${ownerEmail}`, "mailto:unapproved@example.invalid"],
  ["raw Email query/data", `mailto:${ownerEmail}`, `mailto:${ownerEmail}?bcc=unapproved@example.invalid`],
  ["missing raw Email marker", 'data-footer-contact-email="true"', ""],
  ["raw Email target", 'data-footer-contact-email="true"', 'data-footer-contact-email="true" target="_blank"'],
  ["raw Email side effect", 'data-footer-contact-email="true"', 'data-footer-contact-email="true" onclick="synthetic()"'],
  ["raw Email draft-action impersonation", 'data-footer-contact-email="true"', 'data-footer-contact-email="true" data-inquiry-state="ready"'],
  ["unapproved Hub URL", contract.modernFooter.hubHref, contract.modernFooter.hubHref + "?customer=synthetic"],
  ["missing cross-site marker", 'data-cross-site-cta="showcase"', ""],
  ["missing noreferrer protection", 'rel="noopener noreferrer"', 'rel="noopener"'],
  ["same-tab Hub", 'target="_blank"', 'target="_self"'],
  ["missing opener protection", 'rel="noopener noreferrer"', 'rel="noreferrer"'],
  ["missing new-tab warning", 'aria-label="作品展示中心｜Showcase（另開新分頁）"', ""],
  ["Hub side effect", 'rel="noopener noreferrer"', 'rel="noopener noreferrer" ping="https://unapproved.example.invalid/"'],
  ["missing existing external-site notice", contract.crossSiteNavigation.externalNote, ""],
]) {
  test(`SRV-FINAL-FOOTER rejects ${name} without relaxing other links`, () => {
    assert.ok(original.includes(from));
    assert.throws(() => check(original.replace(from, to)));
  });
}
test("SRV-FINAL-FOOTER rejects duplicate or missing Footer links and landmark", () => {
  assert.throws(() => check(original + original));
  assert.throws(() => check(original.replace("</footer>", anchor("/contact", "聯絡我們 Contact Us") + "</footer>")));
  assert.throws(() => check(original.replace(anchor("/contact", "聯絡我們 Contact Us"), "")));
});
test("SRV-FINAL-FOOTER raw-contact exception cannot be duplicated or moved outside Footer", () => {
  const email = check(original).rawContactAnchor;
  assert.throws(() => check(`<main>${email}</main>${original}`));
  const moved = `<main>${email}</main>${original.replace(email, "")}`;
  assert.throws(() => check(moved));
  const outsideUnmarked = anchor(`mailto:${ownerEmail}`, "Email");
  const result = check(`<main>${outsideUnmarked}</main>${original}`);
  assert.notEqual(footerAnchors(outsideUnmarked)[0].raw, result.rawContactAnchor, "An unmarked external anchor still goes through the original strict draft validator.");
});
