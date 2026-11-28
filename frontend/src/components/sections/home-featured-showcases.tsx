import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { WebsiteShowcaseCard } from "@/components/sections/portfolio/website-showcase-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { featuredWebsiteShowcases } from "@/config/website-showcases";

export function HomeFeaturedShowcases() {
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
          {featuredWebsiteShowcases.map((showcase) => <WebsiteShowcaseCard key={showcase.id} showcase={showcase} />)}
        </div>
        <div className="mt-8">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/portfolio#website-cases">{websiteCopy.home.featuredWebsites.more}<ArrowUpRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </Container>
    </Section>
  );
}
