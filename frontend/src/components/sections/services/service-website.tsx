import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { ServiceDetail } from "@/components/sections/services/service-detail";
import { ServicePlans } from "@/components/sections/service-plans";
import { Button } from "@/components/ui/button";
import { serviceCategories, servicesPage } from "@/config/services";

export function ServiceWebsite() {
  const { websiteGuide } = servicesPage;

  return (
    <ServiceDetail service={serviceCategories[0]}>
      <Section background="surface" spacing="compact" className="border-b">
        <Container>
          <aside aria-labelledby="one-page-website-title" className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <div className="min-w-0 max-w-2xl">
              <p lang="en" className="type-caption mb-3 font-semibold text-secondary">Website Design &amp; Development</p>
              <h3 id="one-page-website-title" className="type-h3 text-primary">從品牌形象到商業轉換</h3>
              <p className="type-body mt-3 text-muted-foreground">企業形象網站、品牌官網、一頁式行銷網站與客製化網站，依你的商業目標規劃內容、設計與開發。</p>
              <p className="type-body mt-3 text-muted-foreground">
                {websiteGuide.description}
              </p>
            </div>
            <div className="flex min-w-0 shrink-0 flex-wrap gap-3">
              <Button asChild>
                <Link href={websiteGuide.samplesLink.href}>{`${websiteGuide.samplesLink.label} `}<ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={websiteGuide.showcasesLink.href}>{`${websiteGuide.showcasesLink.label} `}<ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>
          </aside>
        </Container>
      </Section>
      <ServicePlans variant="services" />
    </ServiceDetail>
  );
}
