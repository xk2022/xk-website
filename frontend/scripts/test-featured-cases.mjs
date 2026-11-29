import assert from "node:assert/strict";
import test from "node:test";

import catalog from "../src/config/content/featured-cases.json" with { type: "json" };
import links from "../src/config/content/showcase-link-contract.json" with { type: "json" };
import { selectFeaturedCases } from "../src/lib/design-collection/featured-cases.ts";

const known = {
  solutions: ["digital-presence", "enterprise-management"],
  services: ["website-development", "java-enterprise"],
};
const verifiedAt = "2026-11-29T17:00:00.000Z";
const url = "https://showcase.xplorekaleidoscope.com/synthetic-demo/";
const syntheticLink = {
  catalogId: "synthetic-catalog",
  demoRefs: ["synthetic-demo"],
  status: "approved-demo",
  visibility: "public",
  url,
  verifiedAt,
  approval: "synthetic-approval",
};
const syntheticPlan = {
  caseId: "synthetic-plan",
  title: "Synthetic planning fixture",
  industry: "Synthetic industry",
  problemSummary: "Synthetic problem",
  valueSummary: "Synthetic proposal",
  status: "planned",
  visibility: "public",
  image: null,
  relatedSolutionIds: ["digital-presence"],
  relatedServiceIds: ["website-development"],
  showcaseRef: null,
  approvedPublicUrl: null,
  verifiedAt: null,
  homepageRank: null,
};
const syntheticApproved = {
  ...syntheticPlan,
  caseId: "synthetic-approved",
  status: "approved-demo",
  showcaseRef: { catalogId: "synthetic-catalog", demoRefs: ["synthetic-demo"] },
  approvedPublicUrl: url,
  verifiedAt,
  homepageRank: 1,
};

function run(cases, entries = []) {
  return selectFeaturedCases(
    { schemaVersion: 1, cases },
    { schemaVersion: 1, sourceCommit: "1234567890123456789012345678901234567890", entries },
    known,
  );
}

test("OW005 production contract is initially empty, without simulated customer data", () => {
  assert.deepEqual(catalog.cases, []);
  assert.deepEqual(links.entries, []);
  assert.deepEqual(selectFeaturedCases(catalog, links, known), []);
});

test("OW005-01 draft case excluded from public result", () => {
  assert.deepEqual(run([{ ...syntheticPlan, visibility: "draft" }]), []);
});

test("OW005-02 planned public summary has no demo CTA", () => {
  const result = run([syntheticPlan]);
  assert.equal(result.length, 1);
  assert.equal(result[0].caseId, syntheticPlan.caseId);
  assert.equal(result[0].approvedPublicUrl, null);
});

test("OW005-03 approved case resolves only exact independently approved URL", () => {
  const result = run([syntheticApproved], [syntheticLink]);
  assert.equal(result.length, 1);
  assert.equal(result[0].approvedPublicUrl, url);
  assert.equal(result[0].verifiedAt, verifiedAt);
  assert.throws(() => run([syntheticApproved]));
});

test("OW005-04 duplicate identity, homepage rank and relations rejected", () => {
  assert.throws(() => run([syntheticPlan, syntheticPlan]));
  assert.throws(() => run([
    syntheticApproved,
    { ...syntheticPlan, caseId: "synthetic-two", homepageRank: 1 },
  ], [syntheticLink]));
  assert.throws(() => run([{ ...syntheticPlan, relatedServiceIds: ["website-development", "website-development"] }]));
  assert.throws(() => run([{ ...syntheticPlan, relatedSolutionIds: ["digital-presence", "digital-presence"] }]));
  assert.throws(() => run([{ ...syntheticPlan, unexpected: true }]));
  assert.throws(() => selectFeaturedCases({ schemaVersion: 2, cases: [] }, links, known));
});

test("OW005-04a ranked cases sorted ahead of unranked cases", () => {
  const first = { ...syntheticPlan, caseId: "first", homepageRank: 1 };
  const second = { ...syntheticPlan, caseId: "second", homepageRank: 2 };
  assert.deepEqual(run([syntheticPlan, second, first]).map(({ caseId }) => caseId), ["first", "second", "synthetic-plan"]);
  for (const homepageRank of [0, -1, 1.5, "1"]) {
    assert.throws(() => run([{ ...syntheticPlan, homepageRank }]));
  }
});

test("OW005-05 unknown service, solution, catalog and Demo identity rejected", () => {
  assert.throws(() => run([{ ...syntheticPlan, relatedServiceIds: ["unknown-service"] }]));
  assert.throws(() => run([{ ...syntheticPlan, relatedSolutionIds: ["unknown-solution"] }]));
  assert.throws(() => run([{ ...syntheticApproved, showcaseRef: { catalogId: "unknown", demoRefs: ["synthetic-demo"] } }], [syntheticLink]));
  assert.throws(() => run([{ ...syntheticApproved, showcaseRef: { catalogId: "synthetic-catalog", demoRefs: ["unknown"] } }], [syntheticLink]));
  assert.throws(() => run([syntheticApproved], [{ ...syntheticLink, visibility: "draft" }]));
});

test("OW005-06 unsafe or non-approved public URLs rejected even when copied into both records", () => {
  for (const invalid of [
    "http://showcase.xplorekaleidoscope.com/synthetic-demo/",
    "https://showcase.xplorekaleidoscope.com.evil.example/synthetic-demo/",
    "https://showcase.xplorekaleidoscope.com:8443/synthetic-demo/",
    "https://user@showcase.xplorekaleidoscope.com/synthetic-demo/",
    `${url}?customer=synthetic`,
    `${url}#section`,
  ]) {
    assert.throws(() => run([{ ...syntheticApproved, approvedPublicUrl: invalid }], [{ ...syntheticLink, url: invalid }]));
  }
  assert.throws(() => run([{ ...syntheticApproved, approvedPublicUrl: "https://showcase.xplorekaleidoscope.com/other-demo/" }], [syntheticLink]));
});

test("OW005-07 non-canonical path aliases rejected before URL normalization", () => {
  const origin = "https://showcase.xplorekaleidoscope.com";
  for (const path of ["/other/../synthetic-demo/", "/%73ynthetic-demo/", "/synthetic-demo//", "/other\\..\\synthetic-demo/", "/synthetic-demo/\n"]) {
    assert.throws(() => run([{ ...syntheticApproved, approvedPublicUrl: origin + path }], [{ ...syntheticLink, url: origin + path }]));
  }
});

test("OW005-08 inadequate image rights, alternative text and verification date rejected", () => {
  assert.throws(() => run([{ ...syntheticApproved, image: { path: "/images/synthetic.webp", alt: "", rights: "approved" } }], [syntheticLink]));
  assert.throws(() => run([{ ...syntheticApproved, image: { path: "/images/synthetic.webp", alt: "Synthetic alt", rights: "" } }], [syntheticLink]));
  assert.throws(() => run([{ ...syntheticApproved, verifiedAt: null }], [syntheticLink]));
  assert.throws(() => run([{ ...syntheticApproved, verifiedAt: "not-a-date" }], [{ ...syntheticLink, verifiedAt: "not-a-date" }]));
});

test("OW005-09 pending and archived cases cannot have approved demo CTA", () => {
  for (const status of ["planned", "in-development", "archived"]) {
    assert.throws(() => run([{ ...syntheticApproved, status }], [syntheticLink]));
    assert.equal(run([{ ...syntheticPlan, status }])[0].approvedPublicUrl, null);
  }
});

test("OW005-09a live status requires approved evidence and cannot duplicate a case URL", () => {
  assert.throws(() => run([{ ...syntheticPlan, status: "released" }]));
  assert.throws(() => run([syntheticApproved, { ...syntheticApproved, caseId: "second", homepageRank: 2 }], [syntheticLink]));
  assert.throws(() => run([{ ...syntheticApproved, status: "released" }], [syntheticLink]));
});
