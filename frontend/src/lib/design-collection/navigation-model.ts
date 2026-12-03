import "server-only";

import { designCollectionRegistry } from "../../config/design-collection.ts";
import navigationCopy from "../../config/design-navigation.json" with { type: "json" };
import { getDesignContent } from "./content.ts";
import { getPublishedDesignRoutes, resolveDesignHref } from "./routes.ts";
import { showcaseHubHref, showcaseLinkProps, showcaseNavigationLabel } from "../../config/portfolio-compatibility.ts";
import type { DesignDirectoryGroup, DesignHeaderItem, DesignNavigationModel } from "./navigation.ts";
import type { DesignContentPageKey, DesignRouteDescriptor, DesignRouteRequest, DesignSimplePageKey, DesignStyleId } from "./types.ts";

const labels = navigationCopy.pages satisfies Record<DesignSimplePageKey, string>;
export { navigationCopy };
const styleNames = { modern: "Modern", heritage: "Heritage", luxury: "Luxury" } as const;

function published(request: DesignRouteRequest): string {
  const href = resolveDesignHref(request);
  if (!href) throw new Error("Navigation requires an approved published route");
  return href;
}
function routeHref(route: DesignRouteDescriptor): string {
  if (route.pageKey === "collection") return published({ pageKey: "collection" });
  return route.slug === null
    ? published({ styleId: route.styleId, pageKey: route.pageKey })
    : published({ styleId: route.styleId, pageKey: route.pageKey, slug: route.slug });
}

/** Only lightweight public route identities/anchors cross the Client boundary. */
export function getDesignNavigationModel(): DesignNavigationModel {
  return {
    styles: designCollectionRegistry.styles.filter(({ status }) => status === "implemented").map(({ id, name }) => ({ id, name, homeHref: published({ styleId: id, pageKey: "home" }) })),
    routes: getPublishedDesignRoutes().map((route) => ({
      path: routeHref(route), styleId: route.styleId, pageKey: route.pageKey, slug: route.slug,
      anchors: route.pageKey === "collection" ? designCollectionRegistry.collectionAnchors : designCollectionRegistry.anchors[route.styleId][route.pageKey] ?? [],
    })),
    collectionHref: published({ pageKey: "collection" }),
  };
}

export function getDesignHeaderItems(styleId: DesignStyleId, currentPageKey?: DesignContentPageKey, keys: readonly DesignSimplePageKey[] = ["home", "about", "services", "solutions", "portfolio", "contact", "quotation"], includeCollection = false): readonly DesignHeaderItem[] {
  const items: DesignHeaderItem[] = keys.map((pageKey) => pageKey === "portfolio"
    ? { href: showcaseHubHref, label: showcaseNavigationLabel, pageKey, current: false, linkProps: { ...showcaseLinkProps(), "aria-label": `${showcaseNavigationLabel}（另開新分頁）` } }
    : { href: published({ styleId, pageKey }), label: labels[pageKey], pageKey, current: currentPageKey === pageKey });
  if (includeCollection) items.push({ href: published({ pageKey: "collection" }), label: navigationCopy.collection, pageKey: "collection", current: false });
  return items;
}

export function getDesignDirectoryGroups(styleId: DesignStyleId): readonly DesignDirectoryGroup[] {
  const content = getDesignContent();
  const routes = getPublishedDesignRoutes();
  function label(route: DesignRouteDescriptor): string {
    if (route.pageKey === "collection") return navigationCopy.collection;
    if (route.pageKey === "technical-project") return `${content.portfolio.projects.find(({ slug }) => slug === route.slug)?.title ?? route.slug}${navigationCopy.projectSuffix}`;
    if (route.pageKey === "brand-showcase") return `${content.portfolio.websiteShowcases.find(({ id }) => id === route.slug)?.title ?? route.slug}${navigationCopy.showcaseSuffix}`;
    return labels[route.pageKey];
  }
  return [{ id: styleId, title: `${styleNames[styleId]} ${navigationCopy.directory}`, entries: [
    ...routes.filter((route) => route.styleId === styleId && !["portfolio", "technical-project", "brand-showcase"].includes(route.pageKey)).map((route) => ({ href: routeHref(route), label: label(route) })),
    { href: showcaseHubHref, label: showcaseNavigationLabel, linkProps: { ...showcaseLinkProps(), "aria-label": `${showcaseNavigationLabel}（另開新分頁）` } },
  ] }];
}
