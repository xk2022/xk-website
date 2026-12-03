import { designCollectionRegistry } from "@/config/design-collection";
import { portfolioCompatibilityEntries, portfolioRedirectHref, showcaseExternalNote, type PortfolioCompatibilityKind } from "@/config/portfolio-compatibility";
import type { DesignStyleId } from "@/lib/design-collection/types";

import { PortfolioDestination } from "./portfolio-destination";

const legacyAnchors = Array.from(new Set([
  ...(designCollectionRegistry.anchors.modern.portfolio ?? []),
  ...(designCollectionRegistry.anchors.modern["technical-project"] ?? []),
  ...(designCollectionRegistry.anchors.modern["brand-showcase"] ?? []),
  ...portfolioCompatibilityEntries.map(entry => entry.hash),
])).filter(id => id !== "main-content");

function sectionClass(style: DesignStyleId) {
  return style === "heritage" ? "htg-section" : style === "luxury" ? "lx-section" : "py-16 sm:py-24";
}
function containerClass(style: DesignStyleId) {
  return style === "heritage" ? "htg-container" : style === "luxury" ? "lx-container" : "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
}

export function PortfolioGateway({ style = "modern" }: { style?: DesignStyleId }) {
  return (
    <section data-portfolio-gateway="true" className={sectionClass(style)} aria-labelledby="portfolio-gateway-title">
      <div className={containerClass(style)}>
        {legacyAnchors.map(id => <span id={id} key={id} aria-hidden="true" className="block scroll-mt-8" />)}
        <p lang="en" className="text-sm tracking-widest">XK SHOWCASE</p>
        <h1 id="portfolio-gateway-title" className="mt-4 text-3xl leading-tight font-semibold sm:text-5xl">作品展示中心｜Showcase</h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed">完整作品、案例介紹與互動展示已集中於 XK Showcase Hub。這裡保留舊作品網址的導向功能，官網繼續提供品牌、服務與合作資訊。</p>
        <div className="mt-8"><PortfolioDestination /></div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed">{showcaseExternalNote}</p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed">若原作品尚無獨立公開介紹，將開啟展示中心總覽；不代表相關技術規劃已完成。</p>
      </div>
    </section>
  );
}

/** Static hosting cannot emit an HTTP 301. Redirect locally before the explicit new-tab handoff. */
export function PortfolioCompatibilityRedirect({ style = "modern", kind, slug }: { style?: DesignStyleId; kind: PortfolioCompatibilityKind; slug: string }) {
  const href = portfolioRedirectHref(style, kind, slug);
  return (
    <section data-portfolio-redirect="true" className={sectionClass(style)} aria-labelledby="portfolio-redirect-title">
      <meta httpEquiv="refresh" content={`0;url=${href}`} />
      <div className={containerClass(style)}>
        <h1 id="portfolio-redirect-title" className="text-3xl leading-tight font-semibold">作品入口已整合｜Showcase</h1>
        <p className="mt-6">正在前往官網作品導流入口，再由您另開分頁瀏覽 Showcase。</p>
        <a href={href} data-portfolio-fallback="true" className="mt-6 inline-flex min-h-12 items-center rounded-sm underline underline-offset-4">繼續前往作品入口｜Continue</a>
      </div>
    </section>
  );
}
