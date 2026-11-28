import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { BrandPattern } from "@/components/brand/brand-pattern";
import { Container } from "@/components/layout/container";
import { InquiryButton } from "@/components/layout/inquiry-button";
import { Section } from "@/components/layout/section";
import { inquiryAction } from "@/config/inquiry";
import { contactNavigation } from "@/config/navigation";

export function HomeContactCta() {
  return (
    <Section id="contact" aria-labelledby="contact-title" background="surface" className="relative overflow-hidden scroll-mt-8 border-t">
      <BrandPattern variant="gradient" />
      <Container className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div>
          <p lang="en" className="type-caption mb-4 font-semibold text-secondary">{websiteCopy.home.contact.eyebrow}</p>
          <h2 id="contact-title" className="type-h2 text-primary">{websiteCopy.home.contact.title}</h2>
          <p className="type-body-lg mt-5 max-w-2xl text-foreground">
            {websiteCopy.home.contact.description}
          </p>
        </div>
        <div className="rounded-lg border bg-background p-6 sm:p-8">
          <p className="type-body font-semibold text-primary">
            {inquiryAction.state === "preparation" ? websiteCopy.home.contact.labels.preparation : websiteCopy.home.contact.labels.inquiry}
          </p>
          <p id="contact-inquiry-note" className="type-body-sm mt-3 text-muted-foreground">{inquiryAction.description}</p>
          <InquiryButton descriptionId="contact-inquiry-note" className="mt-5 w-full" />
          <Link
            href={contactNavigation.href}
            className="type-body-sm mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-secondary underline-offset-4 hover:underline"
          >
            {websiteCopy.home.contact.labels.contact} <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </div>
      </Container>
    </Section>
  );
}
