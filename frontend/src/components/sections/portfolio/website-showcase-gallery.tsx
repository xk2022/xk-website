import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { WebsiteShowcaseCard } from "@/components/sections/portfolio/website-showcase-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { brandWebsiteShowcases, websiteSamples } from "@/config/website-showcases";

export function WebsiteShowcaseGallery() {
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
            {brandWebsiteShowcases.map((showcase) => <WebsiteShowcaseCard key={showcase.id} showcase={showcase} />)}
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
