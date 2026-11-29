/** Build-time validation of the approved public subset; no cross-site runtime requests. */
type Status = "planned" | "in-development" | "approved-demo" | "released" | "archived";
type Visibility = "draft" | "public";
type ShowcaseRef = { catalogId: string | null; demoRefs: string[] };
type CaseImage = { path: string; alt: string; rights: string };
type FeaturedCase = {
  caseId: string; title: string; industry: string; problemSummary: string; valueSummary: string;
  status: Status; visibility: Visibility; image: CaseImage | null;
  relatedSolutionIds: string[]; relatedServiceIds: string[];
  showcaseRef: ShowcaseRef | null; approvedPublicUrl: string | null; verifiedAt: string | null;
  homepageRank: number | null;
};
type KnownIds = { solutions: readonly string[]; services: readonly string[] };
type ApprovedLink = ShowcaseRef & {
  status: "approved-demo" | "released"; visibility: "public"; url: string; verifiedAt: string; approval: string;
};

const statuses = ["planned", "in-development", "approved-demo", "released", "archived"] as const;
const caseKeys = ["caseId", "title", "industry", "problemSummary", "valueSummary", "status", "visibility",
  "image", "relatedSolutionIds", "relatedServiceIds", "showcaseRef", "approvedPublicUrl", "verifiedAt", "homepageRank"];
const reserved = new Set(["products", "clients", "templates", "labs", "index", "404", "robots", "manifest"]);
const hubOrigin = "https://showcase.xplorekaleidoscope.com";
function invalid(path: string): never { throw new TypeError(`Invalid featured case contract: ${path}`); }
function record(value: unknown, keys: readonly string[], path: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) invalid(path);
  const source = value as Record<string, unknown>;
  if (Object.keys(source).length !== keys.length || keys.some(key => !Object.hasOwn(source, key))) invalid(path);
  return source;
}
function string(value: unknown, path: string): string {
  if (typeof value !== "string" || !value.trim() || value !== value.trim() || /[\u0000-\u001f\u007f]/.test(value)) invalid(path);
  return value;
}
function slug(value: unknown, path: string): string {
  const id = string(value, path);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) invalid(path);
  return id;
}
function hubId(value: unknown, path: string): string {
  const id = slug(value, path);
  if (reserved.has(id)) invalid(path);
  return id;
}
function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) invalid(path);
  return value;
}
function ids(value: unknown, path: string, allowed?: readonly string[]): string[] {
  const result = array(value, path).map(item => allowed ? slug(item, path) : hubId(item, path));
  if (new Set(result).size !== result.length || (allowed && result.some(id => !allowed.includes(id)))) invalid(path);
  return result;
}
function timestamp(value: unknown, path: string): string {
  const result = string(value, path);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(result)
    || !Number.isFinite(Date.parse(result)) || new Date(result).toISOString() !== result) invalid(path);
  return result;
}
function status(value: unknown, path: string): Status {
  if (typeof value !== "string" || !statuses.some(item => item === value)) invalid(path);
  return value as Status;
}
function liveStatus(value: Status): value is ApprovedLink["status"] { return value === "approved-demo" || value === "released"; }
function ref(value: unknown, path: string): ShowcaseRef {
  const source = record(value, ["catalogId", "demoRefs"], path);
  const catalogId = source.catalogId === null ? null : hubId(source.catalogId, path);
  const demoRefs = ids(source.demoRefs, path);
  if (catalogId === null && demoRefs.length === 0) invalid(path);
  return { catalogId, demoRefs };
}
function url(value: unknown, path: string): string {
  const result = string(value, path);
  // Raw string must be canonical, not normalized from encoded or alternate URL forms.
  if (!result.startsWith(hubOrigin + "/") || !/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+$/.test(result.slice(hubOrigin.length))) invalid(path);
  return result;
}
function image(value: unknown, path: string): CaseImage | null {
  if (value === null) return null;
  const source = record(value, ["path", "alt", "rights"], path);
  const asset = string(source.path, path);
  if (!/^\/(?:images|brand)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif|svg)$/.test(asset)) invalid(path);
  return { path: asset, alt: string(source.alt, path), rights: string(source.rights, path) };
}
function sameRef(a: ShowcaseRef, b: ShowcaseRef): boolean {
  return a.catalogId === b.catalogId && a.demoRefs.length === b.demoRefs.length && a.demoRefs.every(id => b.demoRefs.includes(id));
}
function readLinks(value: unknown): ApprovedLink[] {
  const data = record(value, ["schemaVersion", "sourceCommit", "entries"], "links");
  if (data.schemaVersion !== 1 || !/^[0-9a-f]{40}$/.test(string(data.sourceCommit, "links.sourceCommit"))) invalid("links.version/sourceCommit");
  const links = array(data.entries, "links.entries").map((entry): ApprovedLink => {
    const source = record(entry, ["catalogId", "demoRefs", "status", "visibility", "url", "verifiedAt", "approval"], "link");
    const reference = ref({ catalogId: source.catalogId, demoRefs: source.demoRefs }, "link.ref");
    const state = status(source.status, "link.status");
    const href = url(source.url, "link.url");
    if (!liveStatus(state) || source.visibility !== "public") invalid("link.status/visibility");
    // Legacy link is the exact registered demo slug. A catalog detail must use
    // its exact stable catalog ID under one reserved collection and be approved.
    const parts = href.slice(hubOrigin.length + 1, -1).split("/");
    if (!(parts.length === 1 && reference.demoRefs.includes(parts[0]!)
      || parts.length === 2 && ["products", "clients", "templates", "labs"].includes(parts[0]!) && parts[1] === reference.catalogId)) invalid("link.route/reference");
    return { ...reference, status: state, visibility: "public", url: href, verifiedAt: timestamp(source.verifiedAt, "link.verifiedAt"), approval: string(source.approval, "link.approval") };
  });
  if (new Set(links.map(link => link.url)).size !== links.length) invalid("links.duplicate");
  return links;
}

/** Validate both complete inputs, then return only public case DTOs. Invalid data fails closed. */
export function selectFeaturedCases(catalog: unknown, links: unknown, known: KnownIds): FeaturedCase[] {
  const approved = readLinks(links);
  const catalogData = record(catalog, ["schemaVersion", "cases"], "catalog");
  if (catalogData.schemaVersion !== 1) invalid("catalog.schemaVersion");
  const seen = new Set<string>(), ranks = new Set<number>(), usedUrls = new Set<string>();
  const cases = array(catalogData.cases, "catalog.cases").map((entry): FeaturedCase => {
    const source = record(entry, caseKeys, "case");
    const caseId = slug(source.caseId, "case.caseId");
    if (seen.has(caseId)) invalid("case.duplicate");
    seen.add(caseId);
    const state = status(source.status, "case.status");
    const visibility = source.visibility;
    if (visibility !== "draft" && visibility !== "public") invalid("case.visibility");
    const rank = source.homepageRank;
    if (rank !== null && (typeof rank !== "number" || !Number.isInteger(rank) || rank < 1 || rank > 6 || visibility !== "public" || ranks.has(rank))) invalid("case.homepageRank");
    if (rank !== null) ranks.add(rank);
    const picture = image(source.image, "case.image");
    const reference = source.showcaseRef === null ? null : ref(source.showcaseRef, "case.showcaseRef");
    const href = source.approvedPublicUrl === null ? null : url(source.approvedPublicUrl, "case.approvedPublicUrl");
    const verifiedAt = source.verifiedAt === null ? null : timestamp(source.verifiedAt, "case.verifiedAt");
    if ((visibility !== "public" || !liveStatus(state)) && (picture !== null || href !== null || verifiedAt !== null || reference !== null)) invalid("case.unapproved publication");
    if ((href === null) !== (verifiedAt === null) || (href === null) !== (reference === null)) invalid("case.link completeness");
    if (visibility === "public" && liveStatus(state) && href === null) invalid("case.missing publication evidence");
    if (href !== null && (!reference || !approved.some(link => link.url === href && sameRef(link, reference)
      && link.verifiedAt === verifiedAt && (link.status === state || link.status === "released" && state === "approved-demo")))) invalid("case.link approval");
    if (href !== null) {
      if (usedUrls.has(href)) invalid("case.duplicate approved URL");
      usedUrls.add(href);
    }
    return { caseId, title: string(source.title, "case.title"), industry: string(source.industry, "case.industry"),
      problemSummary: string(source.problemSummary, "case.problemSummary"), valueSummary: string(source.valueSummary, "case.valueSummary"),
      status: state, visibility, image: picture,
      relatedSolutionIds: ids(source.relatedSolutionIds, "case.relatedSolutionIds", known.solutions),
      relatedServiceIds: ids(source.relatedServiceIds, "case.relatedServiceIds", known.services),
      showcaseRef: reference, approvedPublicUrl: href, verifiedAt, homepageRank: rank };
  });
  return cases.filter(entry => entry.visibility === "public").sort((a, b) => (a.homepageRank ?? Infinity) - (b.homepageRank ?? Infinity));
}
