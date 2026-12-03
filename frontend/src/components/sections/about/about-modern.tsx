import Link from "next/link";
import { ArrowUpRight, Code2, Layers3, Workflow, Sparkles, MessageCircle, Target, CheckCircle2, Wrench } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { aboutPage, aboutCommitments, aboutApproach } from "@/config/about";
import { crossSiteLinkProps, showcaseRootHref } from "@/lib/design-collection/cross-site-navigation";

export function AboutStory() {
  return (
    <Section id="who-we-are" aria-labelledby="story-title" className="scroll-mt-24">
      <Container className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <SectionHeading id="story-title" eyebrow="Our Story" title="從不同視角，探索更多可能" titleLang="zh-TW" description="品牌名稱背後的理念。" />
        <div className="space-y-6">
          <p className="type-body">Xplore 代表探索，Kaleidoscope 代表萬花筒。不同的視角與元素交織，能形成新的可能性；這也是 XK 理解問題、設計數位解決方案的方式。</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[{ name: "Xplore", title: "探索可能性" }, { name: "Kaleidoscope", title: "多元視角" }].map(({ name, title }) => (
              <div key={name} className="rounded-xl border bg-surface p-5">
                <p lang="en" className="type-h3 break-words text-secondary">{name}</p>
                <p className="type-body-sm mt-2 text-foreground">{title}</p>
              </div>
            ))}
          </div>
          <p id="founder" className="type-body scroll-mt-24 text-muted-foreground">{aboutPage.whoWeAre.operatingModel}</p>
        </div>
      </Container>
    </Section>
  );
}

export function AboutDirection() {
  return (
    <Section background="surface" aria-labelledby="direction-title" className="border-y">
      <Container>
        <SectionHeading id="direction-title" eyebrow="Mission & Vision" title="品牌使命與願景" titleLang="zh-TW" description="從當下的需求出發，思考長期的數位價值。" />
        <div className="grid gap-6 md:grid-cols-2">
          <div id="mission" className="scroll-mt-24 rounded-2xl border bg-background p-6 sm:p-8">
            <p lang="en" className="type-caption font-semibold text-secondary">Mission</p>
            <h3 className="type-h3 mt-3 text-primary">以軟體工程創造實際價值</h3>
            <p className="type-body mt-4 text-muted-foreground">{aboutPage.mission.statement}</p>
            <p className="type-body mt-3 text-muted-foreground">{aboutPage.mission.description}</p>
          </div>
          <div id="vision" className="scroll-mt-24 rounded-2xl border bg-background p-6 sm:p-8">
            <p lang="en" className="type-caption font-semibold text-secondary">Vision</p>
            <h3 className="type-h3 mt-3 text-primary">讓數位能力持續成長</h3>
            <p className="type-body mt-4 text-muted-foreground">{aboutPage.vision.statement}</p>
            <p className="type-body mt-3 text-muted-foreground">未來方向包含成熟 AI 方案標準化與自主 AI SaaS 產品發展。</p>
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function AboutValues() {
  return (
    <Section id="commitment" aria-labelledby="values-title" className="scroll-mt-24">
      <Container>
        <SectionHeading id="values-title" eyebrow="Our Values & Approach" title="核心價值與合作方式" titleLang="zh-TW" description="以可靠工程、清楚溝通及長期合作為基礎。" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {aboutCommitments.map(({ title, description, Icon }) => (
            <li key={title} className="rounded-xl border p-5">
              <Icon aria-hidden="true" className="mb-4 size-6 text-secondary" />
              <h3 className="type-h3 text-primary">{title}</h3>
              <p className="type-body-sm mt-3 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function AboutExpertise() {
  const capabilities = [
    { name: "Web Development", title: "網站設計與開發", description: "以品牌與使用者需求為基礎，打造清楚、易用的數位入口。", Icon: Code2 },
    { name: "Enterprise Systems", title: "企業系統開發", description: "將複雜業務流程轉化為可維護的系統與應用。", Icon: Layers3 },
    { name: "System Integration", title: "系統整合", description: "連結資料與既有服務，減少重複作業與資訊落差。", Icon: Workflow },
    { name: "AI Solutions", title: "AI 應用", description: "依實際工作情境導入 AI 與自動化，協助改善工作流程。", Icon: Sparkles },
  ];
  return (
    <Section id="capabilities" background="surface" aria-labelledby="expertise-title" className="scroll-mt-24 border-y">
      <Container>
        <SectionHeading id="expertise-title" eyebrow="Our Expertise" title="From Ideas to Engineering." titleLang="en" description="將設計理念轉化為實際的數位產品與技術成果。" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map(({ name, title, description, Icon }) => (
            <li key={name} className="rounded-xl border bg-background p-6">
              <Icon aria-hidden="true" className="mb-5 size-7 text-secondary" />
              <p lang="en" className="type-caption font-semibold text-secondary">{name}</p>
              <h3 className="type-h3 mt-2 text-primary">{title}</h3>
              <p className="type-body-sm mt-3 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="outline"><Link href="/services">了解服務能力 <ArrowUpRight aria-hidden="true" /></Link></Button>
          <Button asChild variant="outline"><a {...crossSiteLinkProps(showcaseRootHref)} aria-label="作品展示中心｜Showcase（外站，新分頁）">作品展示中心｜Showcase <ArrowUpRight aria-hidden="true" /></a></Button>
        </div>
      </Container>
    </Section>
  );
}

export function AboutHowWeWork() {
  const methods = [
    { title: "直接溝通", description: "直接釐清需求，減少資訊落差。", Icon: MessageCircle },
    { title: "適切技術", description: "依據需求選擇合適的技術。", Icon: Target },
    { title: "品質交付", description: "重視開發品質與實際交付。", Icon: CheckCircle2 },
    { title: "持續演進", description: "保留後續維護與擴充空間。", Icon: Wrench },
  ];
  return (
    <Section aria-labelledby="work-title">
      <Container className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <SectionHeading id="work-title" eyebrow="How We Work" title="Thoughtful Engineering." titleLang="en" description="精實協作，專注每一次交付。" />
        <ul className="grid gap-4 sm:grid-cols-2">
          {methods.map(({ title, description, Icon }) => (
            <li key={title} className="flex items-start gap-4 rounded-xl border p-5">
              <Icon aria-hidden="true" className="size-6 shrink-0 text-secondary" />
              <div><h3 className="type-h3 text-primary">{title}</h3><p className="type-body-sm mt-2 text-muted-foreground">{description}</p></div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function AboutProcess() {
  return (
    <Section id="approach" aria-labelledby="process-title" className="scroll-mt-24 border-t">
      <Container>
          <SectionHeading id="process-title" eyebrow="Our Process" title="從理解需求到持續改善" titleLang="zh-TW" description="以清楚的合作流程推進每一個階段。" />
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {aboutApproach.map(({ title, description }, index) => (
              <li key={title} className="border-l-2 border-secondary/40 pl-4">
                <p aria-hidden="true" className="type-caption text-secondary">{String(index + 1).padStart(2, "0")}</p>
                <p className="type-body-sm mt-2 font-semibold text-primary">{title}</p>
                <p className="type-body-sm mt-2 text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
      </Container>
    </Section>
  );
}

export function AboutConnect() {
  return (
    <Section id="about-next-step" background="surface" aria-labelledby="connect-title" className="scroll-mt-24 border-t">
      <Container className="grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p lang="en" className="type-caption mb-4 font-semibold text-secondary">Let&apos;s Connect</p>
          <h2 id="connect-title" className="type-h2 text-primary">一起探索下一步</h2>
          <p className="type-body mt-4 text-muted-foreground">無論是建立網站、改善企業系統，或規劃 AI 應用，歡迎從你的需求開始討論。</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Button asChild size="lg"><Link href="/contact">聯絡 XK <ArrowUpRight aria-hidden="true" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/services">了解服務 <ArrowUpRight aria-hidden="true" /></Link></Button>
        </div>
      </Container>
    </Section>
  );
}
