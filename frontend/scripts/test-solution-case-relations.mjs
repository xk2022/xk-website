import assert from "node:assert/strict";
import test from "node:test";
import input from "../src/config/content/solution-case-relations.json" with { type: "json" };
import copy from "../src/config/content/website-copy.json" with { type: "json" };
import { solutionDefinitions } from "../src/config/solutions.ts";
import { websiteShowcases, presentationLabels } from "../src/config/website-showcases.ts";
import { buildSolutionCaseRelations } from "../src/lib/design-collection/solution-case-relations.ts";

const labels = { candidate: copy.solutions.caseRelations.candidate, presentation: presentationLabels, approvedStatus: copy.portfolio.caseSummary.approvedStatus };
const build = (data = input, approved = []) => buildSolutionCaseRelations(data, solutionDefinitions, websiteShowcases, approved, labels);
const row = { solutionId: "digital-presence", caseId: "march-tangbao", serviceIds: ["website-development"] };

test("OW004 approved legacy, candidate and empty groups preserve distinct states", () => {
  const result = build();
  assert.deepEqual(result["digital-presence"].map(x => x.caseId), ["march-tangbao", "hongjia-birdnest", "honest-diecut"]);
  assert.deepEqual(result["enterprise-management"].map(x => x.caseId), ["xk-shop", "little-me-shop", "logistics", "rotaract"]);
  assert.deepEqual(result["system-integration"].map(x => x.caseId), ["xk-shop", "logistics"]);
  assert.deepEqual(result["ai-workflow"], []);
  assert.ok(result["digital-presence"].every(x => x.kind === "legacy" && x.detailSlug && x.showcaseUrl));
  assert.ok([...result["enterprise-management"], ...result["system-integration"]].every(x => x.kind === "candidate" && x.detailSlug === null && x.showcaseUrl === null));
});
test("OW004 validates solution, service and legacy IDs", () => {
  for (const bad of [
    { ...row, solutionId: "unknown" },
    { ...row, serviceIds: ["unknown"] },
    { ...row, serviceIds: ["java-enterprise"] },
    { ...row, serviceIds: [] },
    { ...row, serviceIds: ["website-development", "website-development"] },
    { ...row, caseId: "unknown" },
    { ...row, caseId: "campaign-website-design" },
  ]) assert.throws(() => build({ legacy: [bad], candidates: [] }));
});
test("OW004 rejects duplicate legacy and candidate relations", () => {
  assert.throws(() => build({ legacy: [row, row], candidates: [] }));
  assert.throws(() => build({ legacy: [], candidates: [input.candidates[0], input.candidates[0]] }));
  const candidate = input.candidates[0];
  assert.throws(() => build({ legacy: [], candidates: [{ ...candidate, relations: [candidate.relations[0], candidate.relations[0]] }] }));
  assert.throws(() => build({ legacy: [], candidates: [{ ...candidate, caseId: "march-tangbao" }] }));
});
test("OW004 only an OW-005 approved record with matching relation can replace a candidate", () => {
  const approved = { caseId: "xk-shop", title: "Synthetic approved", valueSummary: "Synthetic demo", status: "approved-demo",
    approvedPublicUrl: "https://showcase.xplorekaleidoscope.com/synthetic/", relatedSolutionIds: ["enterprise-management"], relatedServiceIds: ["java-enterprise"] };
  const result = build(input, [approved]);
  const item = result["enterprise-management"].find(x => x.caseId === "xk-shop");
  assert.equal(item.kind, "approved");
  assert.equal(item.showcaseUrl, approved.approvedPublicUrl);
  assert.equal(result["system-integration"].find(x => x.caseId === "xk-shop").kind, "candidate");
  assert.equal(build(input, [{ ...approved, status: "planned", approvedPublicUrl: null }])["enterprise-management"][0].kind, "candidate");
  assert.throws(() => build(input, [{ ...approved, relatedServiceIds: ["website-development"] }]));
});
