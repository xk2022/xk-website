import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { brandWebsiteShowcases } from "@/config/website-showcases";
import { getDesignContent } from "./content";
import { portfolioCompatibilityEntries } from "@/config/portfolio-compatibility";

const hubOrigin = "https://showcase.xplorekaleidoscope.com";
export const showcaseRootHref = websiteCopy.portfolio.crossSite.hubHref;
const servicePreviewHref = "https://web.xplorekaleidoscope.com/";

/** Fixed return destinations for the independently owned Showcase Hub. */
export const officialReturnDestinations = Object.freeze({
  gateway: "https://www.xplorekaleidoscope.com/",
  solutions: "https://www.xplorekaleidoscope.com/solutions/",
  quotation: "https://www.xplorekaleidoscope.com/quotation/",
  contact: "https://www.xplorekaleidoscope.com/contact/",
});

export function officialReturnHref(destination: keyof typeof officialReturnDestinations) {
  if (!Object.hasOwn(officialReturnDestinations, destination)) throw new TypeError("Unknown official return destination");
  return officialReturnDestinations[destination];
}

/** Exact existing public identity or OW-005 validated URL; never append context or form data. */
export function crossSiteLinkProps(href: string) {
  const legacy = brandWebsiteShowcases.some(entry => entry.href === href && (entry.availability ?? "available") === "available");
  const approved = getDesignContent().portfolio.featuredCases.some(entry => entry.approvedPublicUrl === href);
  if (href === servicePreviewHref && legacy) {
    return { href, target: "_blank", rel: "noopener noreferrer", "data-cross-site-cta": "service-preview" } as const;
  }
  if (href.startsWith(hubOrigin + "/") && /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*$/.test(href.slice(hubOrigin.length))
    && (href === showcaseRootHref || legacy || approved || portfolioCompatibilityEntries.some(entry => entry.href === href))) {
    return { href, target: "_blank", rel: "noopener noreferrer", "data-cross-site-cta": "showcase" } as const;
  }
  throw new TypeError("Unapproved cross-site destination");
}
