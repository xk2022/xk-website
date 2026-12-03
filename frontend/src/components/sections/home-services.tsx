import Link from "next/link";
import { ArrowRight, BrainCircuit, LayoutDashboard, MonitorSmartphone, Network, Workflow } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/sections/section-heading";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { modernCoreServices } from "@/config/homepage";

const graphics = { web: MonitorSmartphone, system: LayoutDashboard, ai: BrainCircuit };

function ServiceVisual({ kind }: { kind: keyof typeof graphics }) {
  const Icon = graphics[kind];
  return (
    <div aria-hidden="true" className="relative flex aspect-video items-center justify-center overflow-hidden rounded-md border bg-surface text-secondary">
      <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="relative flex items-center gap-3">
        {kind === "system" && <Network className="size-7 opacity-70" strokeWidth={1.5} />}
        <div className="flex size-24 items-center justify-center rounded-xl border bg-background shadow-subtle">
          <Icon className="size-14" strokeWidth={1.25} />
        </div>
        {kind === "ai" && <Workflow className="size-7 opacity-70" strokeWidth={1.5} />}
      </div>
    </div>
  );
}

export function HomeServices() {
  return (
    <Section id="services" aria-labelledby="services-title" className="scroll-mt-8 border-y">
      <Container>
        <SectionHeading
          id="services-title"
          eyebrow="OUR SERVICES"
          title="從品牌建立到企業數位轉型"
          titleLang="zh-Hant"
          description="整合網站設計、企業系統開發與 AI 智能應用，為不同發展階段的企業，打造符合營運需求的數位解決方案。"
          className="mx-auto text-center"
        />
        <div className="grid auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3">
          {modernCoreServices.map((service) => (
            <Card key={service.key} id={service.anchor} role="article" aria-labelledby={`core-service-${service.key}-title`} data-core-service={service.key} className="h-full scroll-mt-8 gap-5 rounded-xl shadow-none">
              <CardHeader>
                <p lang="en" className="type-caption font-semibold tracking-widest text-secondary">{service.number} / {service.label}</p>
                <ServiceVisual kind={service.key} />
                <CardTitle id={`core-service-${service.key}-title`}>{service.title}</CardTitle>
                <p lang="en" className="type-caption font-medium text-secondary">{service.englishTitle}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="font-semibold text-primary">{service.value}</p>
                <p className="type-body-sm text-muted-foreground">{service.description}</p>
                <ul className="type-body-sm space-y-2 border-t pt-4 text-foreground">
                  {service.items.map((item) => (
                    <li key={item.label} id={"anchor" in item ? item.anchor : undefined} className="flex scroll-mt-8 items-start gap-2">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary" />
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Link href={service.href} className="inline-flex min-h-11 items-center gap-2 font-semibold text-secondary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                  {service.cta} <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                {service.key === "web" && <Link id="service-plans" href="/services#service-plans" className="inline-flex min-h-11 scroll-mt-8 items-center text-sm text-secondary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">比較網站建置方案</Link>}
              </CardFooter>
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  );
}
