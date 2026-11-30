import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { portfolioPage } from "@/config/portfolio";
import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };

export function PortfolioIntroduction() {
  return (
    <Section id="portfolio-introduction" aria-labelledby="portfolio-introduction-title">
      <Container>
        <SectionHeading id="portfolio-introduction-title" eyebrow="ABOUT THE PORTFOLIO" titleLang="zh-TW" {...portfolioPage.introduction} />
        <nav aria-label={websiteCopy.portfolio.caseSummary.chapterLabel} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild variant="outline"><Link href="#website-cases">{websiteCopy.portfolio.websiteCases.title}</Link></Button>
          <Button asChild variant="outline"><Link href="#website-samples">第三方模板範例</Link></Button>
          <Button asChild variant="outline"><Link href="#portfolio-projects">技術展示規劃</Link></Button>
        </nav>
        <p className="type-body-sm mt-5 max-w-3xl text-muted-foreground">{websiteCopy.portfolio.caseSummary.legacyIntro}</p>
      </Container>
    </Section>
  );
}
