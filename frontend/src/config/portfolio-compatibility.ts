import type { DesignStyleId } from "../lib/design-collection/types.ts";

export const showcaseHubHref = "https://showcase.xplorekaleidoscope.com/";
export const showcaseNavigationLabel = "作品展示中心｜Showcase";
export const showcaseExternalNote = "外部作品展示中心，另開新分頁；原官網頁面與操作狀態會保留。";

/** Pinned source and live GET checks; publication is not a customer-delivery claim. */
export const portfolioCompatibilitySource = Object.freeze({
  repository: "xk2022/xk-website-showcase",
  commit: "faecb8c14a362010cddf08a2d787ac1eefe32ecf",
  verifiedAt: "2026-12-03",
});

export type PortfolioCompatibilityKind = "technical-project" | "brand-showcase";
export const portfolioCompatibilityEntries = Object.freeze([
  { kind: "technical-project", slug: "corporate-website", hash: "legacy-project-corporate-website", href: showcaseHubHref },
  { kind: "technical-project", slug: "enterprise-management", hash: "legacy-project-enterprise-management", href: showcaseHubHref },
  { kind: "technical-project", slug: "integration-hub", hash: "legacy-project-integration-hub", href: showcaseHubHref },
  { kind: "brand-showcase", slug: "march-tangbao", hash: "legacy-showcase-march-tangbao", href: "https://showcase.xplorekaleidoscope.com/march-tangbao/" },
  { kind: "brand-showcase", slug: "hongjia-birdnest", hash: "legacy-showcase-hongjia-birdnest", href: "https://showcase.xplorekaleidoscope.com/hongjia-birdnest/" },
  { kind: "brand-showcase", slug: "yupinyuan-bento", hash: "legacy-showcase-yupinyuan-bento", href: "https://showcase.xplorekaleidoscope.com/yupinyuan-bento/" },
  // The service preview has no published Hub detail. Do not invent a replacement slug.
  { kind: "brand-showcase", slug: "campaign-website-design", hash: "legacy-showcase-campaign-website-design", href: showcaseHubHref },
  { kind: "brand-showcase", slug: "honest-diecut", hash: "legacy-showcase-honest-diecut", href: "https://showcase.xplorekaleidoscope.com/honest/" },
  { kind: "brand-showcase", slug: "qiangang-windows", hash: "legacy-showcase-qiangang-windows", href: "https://showcase.xplorekaleidoscope.com/templates/qiangang-windows/" },
] as const);

export function portfolioGatewayPath(style: DesignStyleId): string {
  if (style === "modern") return "/portfolio/";
  if (style === "heritage" || style === "luxury") return `/design-collection/${style}/portfolio/`;
  throw new TypeError("Unknown Portfolio presentation style");
}

export function portfolioRedirectHref(style: DesignStyleId, kind: PortfolioCompatibilityKind, slug: string): string {
  const entry = portfolioCompatibilityEntries.find(item => item.kind === kind && item.slug === slug);
  if (!entry) throw new TypeError("Unknown legacy Portfolio route");
  return `${portfolioGatewayPath(style)}#${entry.hash}`;
}

/** Raw, exact allowlist lookup. Query, encoding, arbitrary URLs and unknown hashes never pass through. */
export function portfolioEntryFromHash(hash: string) {
  return portfolioCompatibilityEntries.find(entry => hash === `#${entry.hash}`) ?? null;
}

export function showcaseLinkProps(href: string = showcaseHubHref) {
  const approved = href === showcaseHubHref || portfolioCompatibilityEntries.some(entry => entry.href === href);
  if (!approved) throw new TypeError("Unapproved Showcase destination");
  return { href, target: "_blank", rel: "noopener noreferrer", "data-cross-site-cta": "showcase" } as const;
}
