import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { type ModernServiceDefinition } from "@/config/service-registry";
import { serviceCategories } from "@/config/services";

import { ServiceHoneycomb } from "./service-honeycomb";
import { ServicesProcess } from "./services-process";
import "./service-honeycomb.css";

type ServiceDetailPageProps = {
  service: ModernServiceDefinition;
};

export function ServiceDetailPage({ service }: ServiceDetailPageProps) {
  const category = serviceCategories.find(({ id }) => id === service.serviceId);
  const ServiceIcon = category?.Icon;

  return (
    <>
      <Section aria-labelledby="service-page-title" className="border-b">
        <Container>
          <nav aria-label="麵包屑導覽" className="type-body-sm mb-8 flex flex-wrap items-center gap-x-3 text-muted-foreground">
            <Link href="/modern" className="inline-flex min-h-11 items-center rounded-sm hover:text-secondary hover:underline">首頁</Link>
            <span aria-hidden="true">/</span>
            <Link href="/services" className="inline-flex min-h-11 items-center rounded-sm hover:text-secondary hover:underline">服務項目</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="min-w-0 break-words text-primary">{service.title}</span>
          </nav>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)] lg:items-end lg:gap-16">
            <div className="min-w-0">
              <p lang="en" className="xksrv-hero-eyebrow type-caption mb-5 font-semibold text-secondary">{service.englishTitle}</p>
              <h1 id="service-page-title" className="type-h1 break-words text-primary">{service.title}</h1>
              <p className="type-body-lg mt-6 max-w-3xl text-muted-foreground">{service.summary}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" variant="secondary"><Link href="/contact">討論專案需求<ArrowUpRight aria-hidden="true" /></Link></Button>
                <Button asChild size="lg" variant="outline"><Link href="/quotation">方案試算<ArrowUpRight aria-hidden="true" /></Link></Button>
              </div>
            </div>
            <div className="flex items-center gap-5 border-t pt-6 lg:justify-end lg:border-t-0 lg:border-l lg:py-3 lg:pl-8">
              {ServiceIcon && <ServiceIcon aria-hidden="true" className="size-12 shrink-0 text-secondary" strokeWidth={1.25} />}
              <div className="min-w-0">
                <p lang="en" className="type-caption font-semibold tracking-widest text-secondary">SERVICE {category?.number}</p>
                <p className="type-body-sm mt-2 break-words text-muted-foreground">從需求出發，規劃合適的技術與交付範圍。</p>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section id="service-introduction" aria-labelledby="service-introduction-title" className="scroll-mt-24">
        <Container className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <p lang="en" className="type-caption mb-4 font-semibold text-secondary">OVERVIEW</p>
            <h2 id="service-introduction-title" className="type-h2 text-primary">服務介紹</h2>
          </div>
          <p className="type-body-lg min-w-0 break-words text-muted-foreground">{service.description}</p>
        </Container>
      </Section>

      <Section id="service-content" background="surface" aria-labelledby="service-content-title" className="scroll-mt-24 border-y">
        <Container>
          <SectionHeading id="service-content-title" eyebrow="WHAT WE DO" title="服務內容" titleLang="zh-TW" description="依專案目標確認實作範圍，讓每一項工作都有清楚的討論基礎。" />
          <ol className="grid min-w-0 gap-x-12 sm:grid-cols-2">
            {service.items.map((item, index) => (
              <li key={item} className="flex min-w-0 items-start gap-4 border-t py-5 sm:gap-5">
                <span aria-hidden="true" className="type-caption mt-1 shrink-0 font-semibold text-secondary">{String(index + 1).padStart(2, "0")}</span>
                <span className="type-body min-w-0 break-words font-medium text-primary">{item}</span>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section id="service-scenarios" aria-labelledby="service-scenarios-title" className="scroll-mt-24">
        <Container className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHeading id="service-scenarios-title" eyebrow="IS THIS FOR YOU?" title="適用情境" titleLang="zh-TW" description="從目前遇到的問題，找到適合開始的方向。" className="mb-0 sm:mb-0" />
          <ul className="min-w-0 divide-y border-y">
            {service.scenarios.map((scenario) => (
              <li key={scenario} className="flex min-w-0 items-start gap-4 py-6">
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-secondary" />
                <p className="type-body min-w-0 break-words text-foreground">{scenario}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section id="service-technologies" background="surface" aria-labelledby="service-technologies-title" className="scroll-mt-24 border-y">
        <Container className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHeading id="service-technologies-title" eyebrow="TECHNOLOGY" title="技術範圍" titleLang="zh-TW" description="依需求、既有環境與後續維護方式，討論適合的技術組合。" className="mb-0 sm:mb-0" />
          <ul aria-label={`${service.title}技術範圍`} className="flex min-w-0 flex-wrap content-start gap-3">
            {service.technologies.map(({ name }) => (
              <li key={name} className="type-body-sm min-w-0 break-words rounded-full border bg-background px-5 py-3 font-medium text-primary">{name}</li>
            ))}
          </ul>
        </Container>
      </Section>

      {service.featuredCases.length > 0 && (
        <Section id="service-featured-cases" aria-labelledby="service-featured-cases-title" className="scroll-mt-24 border-b">
          <Container>
            <SectionHeading id="service-featured-cases-title" eyebrow="SELECTED WORK" title="精選案例" titleLang="zh-TW" description="探索與這項服務相關的案例。" />
            <ul className="grid min-w-0 gap-6 md:grid-cols-2">
              {service.featuredCases.map(({ title, description, href, label }) => (
                <li key={href} className="min-w-0 border-t pt-6">
                  <h3 className="type-h3 break-words text-primary">{title}</h3>
                  <p className="type-body mt-4 break-words text-muted-foreground">{description}</p>
                  <Link href={href} className="type-body-sm mt-5 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-secondary hover:underline">{label}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <ServicesProcess />

      <Section id="service-faqs" background="surface" aria-labelledby="service-faqs-title" className="scroll-mt-24 border-y">
        <Container className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHeading id="service-faqs-title" eyebrow="FAQ" title="常見問題" titleLang="zh-TW" description="先釐清合作與實作方向，再進一步討論專案細節。" className="mb-0 sm:mb-0" />
          <div className="min-w-0 border-t">
            {service.faqs.map(({ question, answer }) => (
              <details key={question} data-service-faq className="border-b">
                <summary className="xksrv-faq-summary type-body break-words font-semibold text-primary">{question}</summary>
                <p className="type-body break-words pb-6 pl-5 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      <Section id="service-next-step" aria-labelledby="service-next-step-title" className="scroll-mt-24">
        <Container className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <p lang="en" className="type-caption mb-4 font-semibold text-secondary">LET&apos;S BUILD THE NEXT STEP</p>
            <h2 id="service-next-step-title" className="type-h2 text-primary">從你的需求開始。</h2>
            <p className="type-body-lg mt-5 max-w-2xl text-muted-foreground">無論是新專案，或既有系統的下一步，都可以先整理目標與現況，一起討論合適的方向。</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Button asChild size="lg" variant="secondary"><Link href="/contact">聯絡 XK<ArrowUpRight aria-hidden="true" /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/quotation">方案試算<ArrowUpRight aria-hidden="true" /></Link></Button>
          </div>
        </Container>
      </Section>

      <Section id="related-services" aria-labelledby="related-services-title" className="scroll-mt-24 border-t">
        <Container>
          <SectionHeading id="related-services-title" eyebrow="CONNECTED SERVICES" title="探索其他服務" titleLang="zh-TW" description="從單一需求出發，也能連結不同技術，形成合適的服務組合。" className="mx-auto text-center" />
          <ServiceHoneycomb currentSlug={service.slug} />
          <div className="mt-8 text-center">
            <Link href="/services" className="type-body-sm inline-flex min-h-11 items-center gap-2 rounded-sm px-3 font-semibold text-secondary hover:underline">返回服務總覽<ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
