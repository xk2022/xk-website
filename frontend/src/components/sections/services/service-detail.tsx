import { Container } from "@/components/layout/container";
import { Section, type SectionProps } from "@/components/layout/section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ServiceCategory } from "@/config/services";
import type { ReactNode } from "react";

type ServiceDetailProps = {
  service: ServiceCategory;
  background?: Exclude<SectionProps["background"], "primary">;
  children?: ReactNode;
};

const businessOutcomes: Record<ServiceCategory["id"], { question: string; outcome: string }> = {
  "website-development": { question: "需要讓客戶更快看懂品牌與服務？", outcome: "建立清楚的品牌入口、行動裝置體驗與聯絡動線，讓網站成為商業拓展的基礎。" },
  "java-enterprise": { question: "人工管理與既有系統難以擴充？", outcome: "將業務規則、資料與日常作業整理為可維護的企業應用。" },
  "system-integration": { question: "資料分散在不同系統，需要重複輸入？", outcome: "釐清資料流、建立 API 與交換機制，減少跨系統的重複作業。" },
  "ai-automation": { question: "重複性文件與資訊處理占用工作時間？", outcome: "先找出合適的自動化場景，再評估 AI、人工確認與既有流程的結合。" },
  "cloud-infrastructure": { question: "應用程式完成後，如何穩定交付與維護？", outcome: "依實際需求規劃部署、版本管理及後續維護方式。" },
};

/** One presentation for the five service categories; editorial data stays in config. */
export function ServiceDetail({ service, background = "default", children }: ServiceDetailProps) {
  const { id, number, title, englishTitle, summary, description, items, technologies, scenario, Icon } = service;
  const isWebsite = id === "website-development";
  const benefit = businessOutcomes[id];

  return (
    <Section
      id={id}
      background={background}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 border-b"
    >
      <Container className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
        <div className="min-w-0">
          <div className="mb-6 flex items-center gap-4">
            <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-md border bg-background text-secondary">
              <Icon className="size-6" />
            </span>
            <p lang="en" className="type-caption font-semibold text-secondary">SERVICE {number}</p>
          </div>
          <p lang="en" className="type-body-sm mb-3 break-words font-medium text-secondary">{isWebsite ? "Website Design & Development" : englishTitle}</p>
          <h2 id={`${id}-title`} className="type-h2 break-words text-primary">{isWebsite ? "網站設計與開發" : title}</h2>
          {isWebsite && <p className="type-caption mt-3 font-semibold text-secondary">主要商業服務</p>}
          <p className="type-body-lg mt-5 text-foreground">{summary}</p>
          <p className="type-body mt-4 text-muted-foreground">{description}</p>
          <div className="mt-6 rounded-xl border bg-surface p-5">
            <h3 className="type-body font-semibold text-primary">{benefit.question}</h3>
            <p className="type-body-sm mt-3 text-muted-foreground">{benefit.outcome}</p>
          </div>
          <div className="mt-8 border-l-2 border-secondary pl-5">
            <h3 className="type-body mb-2 font-semibold text-primary">適用情境</h3>
            <p className="type-body-sm text-muted-foreground">{scenario}</p>
          </div>
        </div>

        <div className="min-w-0 space-y-8">
          <div className="border-t pt-6">
            <h3 className="type-h3 mb-6 text-primary">服務內容</h3>
            <ul className="grid min-w-0 gap-x-6 gap-y-4 sm:grid-cols-2">
              {items.map((item) => (
                <li key={item} className="type-body flex min-w-0 items-start gap-3 text-foreground">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-secondary" />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <Card>
            <CardHeader><CardTitle>技術範圍</CardTitle></CardHeader>
            <CardContent>
              <ul lang="en" aria-label={`${englishTitle} technologies`} className="flex min-w-0 flex-wrap gap-2">
                {technologies.map(({ name }) => (
                  <li key={name} className="type-body-sm min-w-0 break-words rounded-full border bg-surface px-4 py-2 text-foreground">{name}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </Container>
      {children}
    </Section>
  );
}
