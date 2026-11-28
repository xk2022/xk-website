import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";

export function HomeIntroduction() {
  return (
    <Section id="about" aria-labelledby="about-title" className="scroll-mt-8">
      <Container className="grid gap-8 md:grid-cols-[1fr_1.3fr] md:gap-16">
        <div>
          <p lang="en" className="type-caption mb-4 font-semibold text-secondary">{websiteCopy.home.introduction.eyebrow}</p>
          <h2 id="about-title" className="type-h2 max-w-md text-primary">{websiteCopy.home.introduction.title}</h2>
        </div>
        <div id="brand" className="type-body space-y-5 text-muted-foreground">
          <p className="type-body-lg text-foreground">
            {websiteCopy.home.introduction.paragraphs[0]}
          </p>
          <p>
            {websiteCopy.home.introduction.paragraphs[1]}
          </p>
        </div>
      </Container>
    </Section>
  );
}
