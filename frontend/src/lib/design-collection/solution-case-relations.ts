import type { SolutionId } from "@/config/solutions";

type Relation = { solutionId: string; serviceIds: readonly string[] };
type Input = {
  legacy: readonly (Relation & { caseId: string })[];
  candidates: readonly { caseId: string; title: string; summary: string; relations: readonly Relation[] }[];
};
type Legacy = { id: string; title: string; summary: string; href: string | null; kind: string; presentation: string; availability?: string };
type Approved = { caseId: string; title: string; valueSummary: string; status: string; approvedPublicUrl: string | null; relatedSolutionIds: readonly string[]; relatedServiceIds: readonly string[] };
type Definition = { id: SolutionId; serviceIds: readonly string[] };
export type SolutionCaseRelation = {
  caseId: string; title: string; summary: string; statusLabel: string;
  kind: "legacy" | "candidate" | "approved"; detailSlug: string | null; showcaseUrl: string | null;
  serviceIds: readonly string[];
};
const hubOrigin = "https://showcase.xplorekaleidoscope.com";
const invalid = (message: string): never => { throw new TypeError(`Invalid solution case relation: ${message}`); };

/** Legacy sources retain their existing identities; new published cases come only from the OW-005 gate. */
export function buildSolutionCaseRelations(input: Input, definitions: readonly Definition[], legacy: readonly Legacy[],
  approved: readonly Approved[], labels: { candidate: string; presentation: Readonly<Record<string, string>>; approvedStatus: Readonly<Record<string, string>> }) {
  const groups = new Map<SolutionId, SolutionCaseRelation[]>(definitions.map(definition => [definition.id, []]));
  const resolve = (relation: Relation) => {
    const definition = definitions.find(entry => entry.id === relation.solutionId);
    if (!definition || !relation.serviceIds.length || new Set(relation.serviceIds).size !== relation.serviceIds.length
      || relation.serviceIds.some(id => !definition.serviceIds.includes(id))) return invalid("unknown solution or service ID");
    return definition.id;
  };
  const push = (id: SolutionId, row: SolutionCaseRelation) => {
    const group = groups.get(id);
    if (!group || group.some(entry => entry.caseId === row.caseId)) return invalid("duplicate or missing relation");
    group.push(row);
  };
  for (const item of input.legacy) {
    const id = resolve(item);
    const entry = legacy.find(row => row.id === item.caseId);
    if (!entry || entry.kind !== "brand-demo" || (entry.availability ?? "available") !== "available"
      || !entry.href || !entry.href.startsWith(hubOrigin + "/") || !labels.presentation[entry.presentation]) return invalid("unavailable legacy case");
    push(id, { caseId: entry.id, title: entry.title, summary: entry.summary, statusLabel: labels.presentation[entry.presentation]!,
      kind: "legacy", detailSlug: entry.id, showcaseUrl: entry.href, serviceIds: item.serviceIds });
  }
  const candidateIds = new Set<string>();
  for (const candidate of input.candidates) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(candidate.caseId) || candidateIds.has(candidate.caseId)
      || legacy.some(entry => entry.id === candidate.caseId) || !candidate.title.trim() || !candidate.summary.trim() || !candidate.relations.length) return invalid("invalid candidate identity");
    candidateIds.add(candidate.caseId);
    const candidateSolutions = new Set<string>();
    for (const relation of candidate.relations) {
      const id = resolve(relation);
      if (candidateSolutions.has(id)) return invalid("duplicate candidate relation");
      candidateSolutions.add(id);
      // A candidate is never a link. An approved case with matching ID and
      // explicit solution relation can replace it through the OW-005 gate.
      const replacement = approved.find(entry => entry.caseId === candidate.caseId && entry.relatedSolutionIds.includes(id)
        && entry.approvedPublicUrl && !legacy.some(row => row.href === entry.approvedPublicUrl)
        && ["approved-demo", "released"].includes(entry.status));
      if (replacement) continue;
      push(id, { caseId: candidate.caseId, title: candidate.title, summary: candidate.summary, statusLabel: labels.candidate,
        kind: "candidate", detailSlug: null, showcaseUrl: null, serviceIds: relation.serviceIds });
    }
  }
  for (const entry of approved) {
    if (!entry.approvedPublicUrl || !["approved-demo", "released"].includes(entry.status)) continue;
    if (legacy.some(row => row.id === entry.caseId || row.href === entry.approvedPublicUrl)) continue;
    for (const solutionId of entry.relatedSolutionIds) {
      const definition = definitions.find(row => row.id === solutionId);
      const serviceIds = entry.relatedServiceIds.filter(id => definition?.serviceIds.includes(id));
      const id = resolve({ solutionId, serviceIds });
      if (!labels.approvedStatus[entry.status]) return invalid("unknown approved status");
      push(id, { caseId: entry.caseId, title: entry.title, summary: entry.valueSummary, statusLabel: labels.approvedStatus[entry.status]!,
        kind: "approved", detailSlug: null, showcaseUrl: entry.approvedPublicUrl, serviceIds });
    }
  }
  return Object.fromEntries(groups);
}
