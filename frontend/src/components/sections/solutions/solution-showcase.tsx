import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProjectStatusLabel } from "@/components/sections/portfolio/project-labels";
import { portfolioProjects } from "@/config/portfolio";
import { solutionShowcases } from "@/config/solution-showcases";
import type { SolutionId } from "@/config/solutions";
import { getSolutionCaseRelations } from "@/lib/design-collection/content";
import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { showcaseDetailPath } from "@/config/website-showcases";
import { crossSiteLinkProps } from "@/lib/design-collection/cross-site-navigation";

export function SolutionShowcase({ solutionId }: { solutionId: SolutionId }) {
  const reference = solutionShowcases[solutionId];
  const project = portfolioProjects.find(({ slug }) => slug === reference.slug);
  const cases = getSolutionCaseRelations(solutionId);
  const copy = websiteCopy.solutions.caseRelations;

  if (!project) throw new Error(`Missing related demonstration plan: ${reference.slug}`);

  return (
    <div className="border-t pt-6">
      <section data-solution-case-group={solutionId} aria-labelledby={`solution-${solutionId}-cases-title`} className="mb-6 border-b pb-6">
        <h4 id={`solution-${solutionId}-cases-title`} className="type-body font-semibold text-primary">{copy.title}</h4>
        {!cases.some(entry => entry.kind !== "candidate") && <p className="type-body-sm mt-3 text-muted-foreground">{copy.pending}</p>}
        {cases.length > 0 && <ul className="mt-4 space-y-4">
          {cases.map(entry => <li key={entry.caseId} data-solution-case-id={entry.caseId} data-solution-case-kind={entry.kind} className="min-w-0 rounded-lg border bg-background p-4 sm:p-5">
            <p className="type-caption font-semibold text-secondary">{entry.statusLabel}</p>
            <h5 className="type-body mt-2 font-semibold text-primary">{entry.title}</h5>
            <p className="type-body-sm mt-2 text-muted-foreground">{entry.summary}</p>
            {(entry.detailSlug || entry.showcaseUrl) && <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {entry.detailSlug && <Link href={showcaseDetailPath(entry.detailSlug)} aria-label={`${copy.detail}：${entry.title}`} className="type-body-sm inline-flex min-h-11 items-center rounded-sm text-secondary underline underline-offset-4">{copy.detail}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>}
              {entry.showcaseUrl && <a {...crossSiteLinkProps(entry.showcaseUrl)} aria-label={`${copy.hub}：${entry.title}（外站）`} className="type-body-sm inline-flex min-h-11 items-center rounded-sm text-secondary underline underline-offset-4">{copy.hub}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></a>}
            </div>}
            {entry.showcaseUrl && <p className="type-caption mt-2 text-muted-foreground">{websiteCopy.portfolio.crossSite.externalNote}</p>}
          </li>)}
        </ul>}
      </section>
      {solutionId === "digital-presence" ? (
        <div className="mb-6 border-b pb-6">
          <h4 className="type-body font-semibold text-primary">品牌網站展示</h4>
          <div className="mt-3 flex min-w-0 flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/portfolio#website-cases"
              className="type-body-sm inline-flex min-h-11 min-w-0 items-center gap-2 rounded-sm font-medium text-secondary hover:underline"
            >
              查看展示案例 <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
            <Link
              href="/portfolio#website-samples"
              className="type-body-sm inline-flex min-h-11 min-w-0 items-center gap-2 rounded-sm font-medium text-secondary hover:underline"
            >
              瀏覽網站範例 <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          </div>
        </div>
      ) : null}
      <h4 className="type-body font-semibold text-primary">{solutionId === "digital-presence" ? "延伸技術規劃" : "相關展示規劃"}</h4>
      <p className="type-body-sm mt-3 text-muted-foreground">{reference.note}</p>
      <div className="mt-3 flex min-w-0 flex-col items-start gap-3">
        <ProjectStatusLabel status={project.status} />
        <Link
          href={`/portfolio/${project.slug}`}
          className="type-body-sm inline-flex min-h-11 min-w-0 items-center gap-2 rounded-sm font-medium text-secondary hover:underline"
        >
          <span lang="en" className="min-w-0 break-words">{project.title}</span>
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
      </div>
    </div>
  );
}
