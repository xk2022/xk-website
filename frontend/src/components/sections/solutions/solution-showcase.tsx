import { ArrowUpRight } from "lucide-react";

import type { SolutionId } from "@/config/solutions";
import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { getSolutionCaseRelations } from "@/lib/design-collection/content";
import { crossSiteLinkProps, showcaseRootHref } from "@/lib/design-collection/cross-site-navigation";

/** Solutions owns the service context; the Showcase Hub owns full work presentations. */
export function SolutionShowcase({ solutionId }: { solutionId: SolutionId }) {
  const hubLabel = solutionId === "digital-presence" ? "探索網站展示作品" : "作品展示中心｜Showcase";
  const cases = getSolutionCaseRelations(solutionId)
    .filter((entry) => entry.kind !== "candidate" && entry.showcaseUrl)
    .filter((entry, index, entries) => entries.findIndex((item) => item.showcaseUrl === entry.showcaseUrl) === index);

  return (
    <section
      data-solution-case-group={solutionId}
      data-solution-showcase-links={solutionId}
      aria-labelledby={`solution-${solutionId}-cases-title`}
      className="border-t pt-6"
    >
      <h4 id={`solution-${solutionId}-cases-title`} className="type-body font-semibold text-primary">相關作品｜Related Showcase</h4>
      <p className="type-body-sm mt-3 text-muted-foreground">完整作品介紹與互動展示統一於作品展示中心維護。</p>
      {cases.length > 0 && (
        <ul className="mt-3 space-y-2">
          {cases.map((entry) => (
            <li key={entry.caseId} className="min-w-0">
              {entry.showcaseUrl && (
                <a
                  {...crossSiteLinkProps(entry.showcaseUrl)}
                  aria-label={`查看作品：${entry.title}（外站，新分頁）`}
                  className="type-body-sm inline-flex min-h-11 min-w-0 items-center gap-2 rounded-sm text-secondary underline underline-offset-4"
                >
                  <span className="min-w-0 break-words">{entry.title}</span>
                  <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                </a>
              )}
              <p className="type-caption text-muted-foreground">{entry.statusLabel}</p>
            </li>
          ))}
        </ul>
      )}
      {(solutionId === "digital-presence" || cases.length === 0) && (
        <a
          {...crossSiteLinkProps(showcaseRootHref)}
          aria-label={`${hubLabel}（外站，新分頁）`}
          className="type-body-sm mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm text-secondary underline underline-offset-4"
        >
          {hubLabel} <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </a>
      )}
      <p className="type-caption mt-2 text-muted-foreground">{websiteCopy.portfolio.crossSite.externalNote}</p>
    </section>
  );
}
