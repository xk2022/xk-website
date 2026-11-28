import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { BrandPattern } from "@/components/brand/brand-pattern";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";

export function AboutCta() {
  return (
    <Section id="about-next-step" background="surface" aria-labelledby="about-cta-title" className="relative overflow-hidden border-t">
      <BrandPattern variant="gradient" />
      <Container className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
        <div>
          <p lang="en" className="type-caption mb-4 font-semibold text-secondary">{websiteCopy.about.nextStep.eyebrow}</p>
          <h2 id="about-cta-title" className="type-h2 text-primary">{websiteCopy.about.nextStep.title}</h2>
          <p className="type-body-lg mt-5 max-w-2xl text-foreground">{websiteCopy.about.nextStep.description}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Button asChild size="lg"><Link href="/modern#services">了解服務 <ArrowUpRight aria-hidden="true" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/modern#contact">聯絡 XK <ArrowUpRight aria-hidden="true" /></Link></Button>
        </div>
      </Container>
    </Section>
  );
}
