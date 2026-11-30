import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { WebsiteShowcaseCard } from "@/components/sections/portfolio/website-showcase-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { featuredWebsiteShowcases } from "@/config/website-showcases";
import { getHomeFeaturedCases } from "@/lib/design-collection/content";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { crossSiteLinkProps, showcaseRootHref } from "@/lib/design-collection/cross-site-navigation";

export function HomeFeaturedShowcases() {
  const selection = getHomeFeaturedCases();
  const legacy = selection.legacy.flatMap(entry => {
    const original = featuredWebsiteShowcases.find(showcase => showcase.id === entry.id);
    return original ? [original] : [];
  });
  return (
    <Section id="featured-websites" background="surface" aria-labelledby="featured-websites-title" className="scroll-mt-8 border-y">
      <Container>
        <SectionHeading
          id="featured-websites-title"
          eyebrow={websiteCopy.home.featuredWebsites.eyebrow}
          title={websiteCopy.home.featuredWebsites.title}
          titleLang="zh-TW"
          description={websiteCopy.home.featuredWebsites.description}
        />
        <div className="grid auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3">
          {legacy.map((showcase) => <WebsiteShowcaseCard key={showcase.id} showcase={showcase} homeSummary />)}
          {selection.additional.map(entry => <article key={entry.caseId} data-featured-case-id={entry.caseId} data-home-case-summary="true" className="min-w-0">
            <Card className="h-full overflow-hidden p-0">
              {entry.image && <div className="relative aspect-[8/5] bg-surface">
                <Image src={entry.image.path} alt={entry.image.alt} fill unoptimized sizes="(min-width: 768px) 33vw, 100vw" className="object-contain" />
              </div>}
              <CardHeader className="p-6">
                <p className="type-caption text-secondary">{entry.industry} · {websiteCopy.portfolio.caseSummary.approvedStatus[entry.status]}</p>
                <CardTitle as="h3">{entry.title}</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-6"><p className="type-body-sm">{entry.valueSummary}</p></CardContent>
              <CardFooter className="mt-auto flex-col items-stretch border-t p-6">
                {entry.approvedPublicUrl && <><Button asChild variant="outline"><a {...crossSiteLinkProps(entry.approvedPublicUrl)}>{websiteCopy.portfolio.caseSummary.showcase}</a></Button><p className="type-caption text-muted-foreground">{websiteCopy.portfolio.crossSite.externalNote}</p></>}
              </CardFooter>
            </Card>
          </article>)}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/portfolio#website-cases">{websiteCopy.home.featuredWebsites.more}<ArrowUpRight aria-hidden="true" /></Link>
          </Button>
          <Button asChild className="w-full sm:w-auto">
            <a {...crossSiteLinkProps(showcaseRootHref)}>{websiteCopy.home.featuredWebsites.hubLink}<ArrowUpRight aria-hidden="true" /></a>
          </Button>
        </div>
        <p className="type-caption mt-3 text-muted-foreground">{websiteCopy.portfolio.crossSite.externalNote}</p>
      </Container>
    </Section>
  );
}
