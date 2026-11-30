import { ArrowUpRight, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { presentationLabels, showcaseDetailPath, showcaseStateLabels, type WebsiteShowcase } from "@/config/website-showcases";
import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { crossSiteLinkProps } from "@/lib/design-collection/cross-site-navigation";

type WebsiteShowcaseCardProps = {
  showcase: WebsiteShowcase;
  headingLevel?: "h2" | "h3";
  summaryMode?: boolean;
  homeSummary?: boolean;
};

export function WebsiteShowcaseCard({ showcase, headingLevel = "h3", summaryMode = false, homeSummary = false }: WebsiteShowcaseCardProps) {
  const state = showcase.availability ?? "available";
  const hasDetail = showcase.kind === "brand-demo" && state === "available" && showcase.detail;
  const labels = websiteCopy.portfolio.caseSummary;

  return (
    <article className="min-w-0" data-showcase-id={showcase.id} data-showcase-state={state} data-showcase-presentation={showcase.presentation} data-case-summary={summaryMode ? "true" : undefined} data-home-case-summary={homeSummary ? "true" : undefined}>
      <Card className="h-full gap-0 overflow-hidden p-0">
        {showcase.image ? <Image
          src={showcase.image.src}
          alt={showcase.image.alt}
          width={showcase.image.width}
          height={showcase.image.height}
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
          loading="lazy"
          unoptimized
          className="aspect-[8/5] h-auto w-full border-b bg-surface object-cover"
        /> : (
          <div className="flex aspect-[8/5] flex-col items-center justify-center gap-3 border-b bg-surface px-6 text-center">
            <p className="type-h3 font-semibold text-primary">{showcaseStateLabels[state]}</p>
            <p className="type-body-sm text-muted-foreground">{state === "reference-only" ? "素材待整理，暫停外連" : "公開後提供網站預覽"}</p>
          </div>
        )}
        <CardHeader className="p-6">
          <p className="type-caption break-words font-semibold text-secondary">{showcase.category}</p>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <span className="type-body-sm max-w-full break-words rounded-full border bg-surface px-3 py-1.5 font-medium text-secondary">
              {presentationLabels[showcase.presentation]}
            </span>
            {state === "available" && <span className="type-body-sm text-muted-foreground">{showcaseStateLabels[state]}</span>}
          </div>
          <CardTitle as={headingLevel} className="break-words">{showcase.title}</CardTitle>
          {!summaryMode && <CardDescription className="type-body">{showcase.summary}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-5 px-6 pb-6">
          {summaryMode ? <dl className="type-body-sm space-y-4">
            <div><dt className="font-semibold text-primary">{labels.problem}</dt><dd className="mt-1 text-muted-foreground">{showcase.detail?.context ?? showcase.summary}</dd></div>
            <div><dt className="font-semibold text-primary">{labels.value}</dt><dd className="mt-1">{showcase.summary}</dd></div>
          </dl> : !homeSummary && showcase.highlights.length > 0 && <ul className="type-body-sm list-disc space-y-2 pl-5 text-muted-foreground">
            {showcase.highlights.map((highlight) => <li key={highlight} className="break-words">{highlight}</li>)}
          </ul>}
          <p className="type-body-sm break-words text-muted-foreground">{showcase.note}</p>
        </CardContent>
        <CardFooter className="mt-auto flex-col items-stretch border-t p-6 pt-5">
          {showcase.attribution && (
            <a
              href={showcase.attribution.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`查看${showcase.title}的模板來源：${showcase.attribution.label}（另開分頁）`}
              className="type-body-sm inline-flex min-h-11 min-w-0 items-center gap-2 rounded-sm text-secondary underline underline-offset-4"
            >
              <span className="min-w-0 break-words">模板來源：{showcase.attribution.label}</span>
              <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
            </a>
          )}
          {hasDetail && <Button asChild className="w-full">
            <Link href={showcaseDetailPath(showcase.id)} aria-label={`查看作品介紹：${showcase.title}`}>
              查看作品介紹<ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>}
          {summaryMode && <Button asChild variant="outline" className="w-full">
            <Link href="/solutions">{labels.solution}<ArrowUpRight aria-hidden="true" /></Link>
          </Button>}
          {showcase.href ? <Button asChild variant="outline" className="w-full">
            <a
              {...(showcase.kind === "brand-demo" ? crossSiteLinkProps(showcase.href) : { href: showcase.href, target: "_blank", rel: "noopener noreferrer" })}
              aria-label={`${summaryMode ? (showcase.presentation === "service-preview" ? labels.servicePreview : labels.showcase) : "開啟展示網站"}：${showcase.title}（${showcase.kind === "brand-demo" ? websiteCopy.portfolio.crossSite.externalLabel : "另開分頁"}）`}
            >
              {summaryMode ? (showcase.presentation === "service-preview" ? labels.servicePreview : labels.showcase) : "開啟展示網站"}<ArrowUpRight aria-hidden="true" />
            </a>
          </Button> : (
            <p className="type-body-sm text-center font-medium text-muted-foreground">{state === "reference-only" ? "素材待整理，暫停外連" : "展示網站準備中"}</p>
          )}
          {showcase.kind === "brand-demo" && showcase.href && <p className="type-caption text-muted-foreground">{websiteCopy.portfolio.crossSite.externalNote}</p>}
        </CardFooter>
      </Card>
    </article>
  );
}
