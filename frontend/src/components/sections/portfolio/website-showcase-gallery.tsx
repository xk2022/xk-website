import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { WebsiteShowcaseCard } from "@/components/sections/portfolio/website-showcase-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { brandWebsiteShowcases, websiteSamples } from "@/config/website-showcases";
import { getPortfolioAdditionalCases } from "@/lib/design-collection/content";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { crossSiteLinkProps, showcaseRootHref } from "@/lib/design-collection/cross-site-navigation";

export function WebsiteShowcaseGallery() {
  const additionalCases = getPortfolioAdditionalCases();
  const labels = websiteCopy.portfolio.caseSummary;
  return (
    <>
      <Section id="website-cases" aria-labelledby="website-cases-title" className="scroll-mt-8">
        <Container>
          <SectionHeading
            id="website-cases-title"
            eyebrow={websiteCopy.portfolio.websiteCases.eyebrow}
            title={websiteCopy.portfolio.websiteCases.title}
            titleLang="zh-TW"
            description={websiteCopy.portfolio.websiteCases.description}
          />
          <div className="grid auto-rows-fr gap-6 md:grid-cols-2">
            {brandWebsiteShowcases.map((showcase) => <WebsiteShowcaseCard key={showcase.id} showcase={showcase} summaryMode />)}
            {additionalCases.map(entry => <article key={entry.caseId} data-featured-case-id={entry.caseId} className="min-w-0">
              <Card className="h-full overflow-hidden p-0">
                {entry.image && <div className="relative aspect-[8/5] bg-surface">
                  <Image src={entry.image.path} alt={entry.image.alt} fill unoptimized sizes="(min-width: 768px) 50vw, 100vw" className="object-contain" />
                </div>}
                <CardHeader className="p-6">
                  <p className="type-caption text-secondary">{entry.industry} · {labels.approvedStatus[entry.status]}</p>
                  <CardTitle as="h3">{entry.title}</CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <dl className="type-body-sm space-y-4">
                    <div><dt className="font-semibold text-primary">{labels.problem}</dt><dd>{entry.problemSummary}</dd></div>
                    <div><dt className="font-semibold text-primary">{labels.value}</dt><dd>{entry.valueSummary}</dd></div>
                  </dl>
                </CardContent>
                <CardFooter className="mt-auto flex-col items-stretch gap-3 border-t p-6">
                  <Button asChild variant="outline"><Link href="/solutions">{labels.solution}</Link></Button>
                  {entry.approvedPublicUrl && <><Button asChild><a {...crossSiteLinkProps(entry.approvedPublicUrl)}>{labels.showcase}</a></Button><p className="type-caption text-muted-foreground">{websiteCopy.portfolio.crossSite.externalNote}</p></>}
                </CardFooter>
              </Card>
            </article>)}
          </div>
          <div className="mt-8">
            <Button asChild size="lg"><a {...crossSiteLinkProps(showcaseRootHref)}>{labels.hubLink}</a></Button>
            <p className="type-caption mt-3 text-muted-foreground">{websiteCopy.portfolio.crossSite.externalNote}</p>
          </div>
        </Container>
      </Section>
      <Section id="website-samples" background="surface" aria-labelledby="website-samples-title" className="scroll-mt-8 border-y">
        <Container>
          <SectionHeading
            id="website-samples-title"
            eyebrow={websiteCopy.portfolio.websiteSamples.eyebrow}
            title={websiteCopy.portfolio.websiteSamples.title}
            titleLang="zh-TW"
            description={websiteCopy.portfolio.websiteSamples.description}
          />
          <details className="rounded-lg border bg-background">
            <summary className="type-body-lg cursor-pointer rounded-lg px-6 py-5 font-semibold text-primary">查看 {websiteSamples.length} 個第三方模板範例</summary>
            <div className="grid auto-rows-fr gap-6 border-t p-4 sm:p-6 md:grid-cols-2">
              {websiteSamples.map((showcase) => <WebsiteShowcaseCard key={showcase.id} showcase={showcase} />)}
            </div>
          </details>
        </Container>
      </Section>
    </>
  );
}
