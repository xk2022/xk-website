import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/sections/section-heading";
import { ServicePlans } from "@/components/sections/service-plans";
import { Button } from "@/components/ui/button";
import { servicesPage } from "@/config/services";

import { ServiceHoneycomb } from "./service-honeycomb";
import { ServicesCta } from "./services-cta";
import { ServicesIntegration } from "./services-integration";
import { ServicesProcess } from "./services-process";
import "./service-honeycomb.css";

export function ServicesLanding() {
  return (
    <>
      <Section aria-labelledby="services-page-title" className="border-b pb-10 sm:pb-12">
        <Container>
          <nav aria-label="麵包屑導覽" className="type-body-sm mb-8 flex flex-wrap items-center gap-x-3 text-muted-foreground">
            <Link href="/modern" className="inline-flex min-h-11 items-center rounded-sm hover:text-secondary hover:underline">首頁</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-primary">服務項目</span>
          </nav>
          <p lang="en" className="xksrv-hero-eyebrow type-caption mb-5 font-semibold tracking-widest text-secondary">CONNECTED EXPERTISE</p>
          <h1 id="services-page-title" className="type-h1 max-w-5xl text-primary">
            <span className="block">從網站到企業系統，</span>
            <span className="mt-2 block text-secondary">打造你的數位解決方案。</span>
          </h1>
          <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <p className="type-body-lg max-w-3xl text-muted-foreground">以網站設計與開發為核心，結合 Java 企業系統、系統整合、AI 自動化及雲端架構，從品牌入口延伸至企業的日常營運。</p>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Button asChild variant="secondary"><Link href="#service-overview">探索五大服務<ArrowDown aria-hidden="true" /></Link></Button>
              <Button asChild variant="outline"><Link href="/contact">討論需求<ArrowUpRight aria-hidden="true" /></Link></Button>
            </div>
          </div>
        </Container>
      </Section>

      <Section id="service-overview" aria-labelledby="service-overview-title" className="scroll-mt-24">
        <Container>
          <SectionHeading
            id="service-overview-title"
            eyebrow="FIVE SERVICES. CONNECTED."
            title="五大服務，彼此連結。"
            titleLang="zh-TW"
            description={servicesPage.overview.description}
            className="mx-auto text-center"
          />
          <ServiceHoneycomb preserveLegacyAnchors />
          <p className="type-body-sm mx-auto mt-8 max-w-2xl text-center text-muted-foreground">點選服務，了解內容與適用情境。每項能力也可以依專案需求整合，從清楚的範圍開始規劃。</p>
        </Container>
      </Section>

      <ServicePlans variant="services" />
      <ServicesProcess />
      <ServicesIntegration />
      <ServicesCta />
    </>
  );
}
