import { serviceCategories, type ServiceId } from "./services.ts";

export type ModernServiceSlug =
  | "web-design"
  | "java-development"
  | "system-integration"
  | "ai-solutions"
  | "cloud-infrastructure";

export type ModernServiceDefinition = {
  slug: ModernServiceSlug;
  serviceId: ServiceId;
  path: `/services/${ModernServiceSlug}`;
  title: string;
  englishTitle: string;
  summary: string;
  description: string;
  items: readonly string[];
  technologies: readonly { name: string }[];
  scenarios: readonly string[];
  faqs: readonly { question: string; answer: string }[];
  featuredCases: readonly {
    title: string;
    description: string;
    href: string;
    label: string;
  }[];
  sourceRefs: readonly {
    repository: string;
    commit: string;
    path: string;
    blobSha: string;
    section: string;
  }[];
};

const [website, java, integration, ai, cloud] = serviceCategories;
const companyRepository = "xk2022/xplore-kaleidoscope";
const companyCommit = "d8accb21f8e1be1f6ce88c7c1c5cc6c8a3e06d11";
const websiteServicesSource = {
  repository: "xk2022/xk-website",
  commit: "bc05cce8d4a5aa35c66cd66ebf1a408002846242",
  path: "frontend/src/config/services.ts",
  blobSha: "16e95e1145a821ad222b26d944ecd254a3a82d8c",
};
const companyServicesSource = {
  repository: companyRepository,
  commit: companyCommit,
  path: "03_services/overview.md",
  blobSha: "8e7a4fb4b5bbc6617b990f76e7c51af9b8c72691",
};
const deliverySource = {
  repository: companyRepository,
  commit: companyCommit,
  path: "06_engineering/testing-and-release.md",
  blobSha: "6c364021128283c92080e20a13de26e1be71e738",
};

/**
 * Modern-only presentation of the existing five website service categories.
 * These capabilities do not redefine the company's R01–R06 service catalog.
 * The approved featured-cases list is empty; demonstrations are not promoted here.
 */
export const ServiceRegistry: readonly ModernServiceDefinition[] = [
  {
    slug: "web-design",
    serviceId: website.id,
    path: "/services/web-design",
    title: "網站設計與開發",
    englishTitle: website.englishTitle,
    summary: website.summary,
    description: website.description,
    items: website.items,
    technologies: website.technologies,
    scenarios: [
      website.scenario,
      "適合需要長期介紹公司、服務與案例，或以一頁式網站推廣單一服務、活動及商品的企業。",
    ],
    faqs: [
      {
        question: "一頁式網站與企業形象官網如何選擇？",
        answer:
          "一頁式網站適合聚焦一項服務、活動或商品；企業形象官網適合長期介紹公司、服務與案例。先確認主要訪客與希望完成的動作，再討論頁面及互動範圍。",
      },
      {
        question: "網站可以加入詢價或預約功能嗎？",
        answer:
          "可以依需求討論。先區分展示摘要、複製訊息與真實收件；若需要真實收件，須另確認收件管道、成功與失敗提示，以及實際送達的驗收方式。",
      },
    ],
    featuredCases: [],
    sourceRefs: [
      { ...websiteServicesSource, section: "serviceCategories: website-development" },
      {
        repository: companyRepository,
        commit: companyCommit,
        path: "03_services/website-packages.md",
        blobSha: "49399ca3ec8b081ed8bf60ad80dd3f6fa79423ea",
        section: "R01 網站建置方案；購物與詢問的範圍怎麼談",
      },
    ],
  },
  {
    slug: "java-development",
    serviceId: java.id,
    path: "/services/java-development",
    title: java.title,
    englishTitle: java.englishTitle,
    summary: java.summary,
    description: java.description,
    items: java.items,
    technologies: java.technologies,
    scenarios: [
      java.scenario,
      "適合需要改寫舊系統、開發後端業務流程，並確認業務模組與 API 整合範圍的企業。",
    ],
    faqs: [
      {
        question: "可以從既有 Java 系統的維護與擴充開始嗎？",
        answer:
          "可以先盤點現有系統與業務流程，討論需要維護、改寫或擴充的模組，並確認 API 與整合驗收範圍，再規劃合適的開發方式。",
      },
      {
        question: "後端與 API 如何確認交付範圍？",
        answer:
          "先確認業務功能、資料及回應契約，再約定成功與失敗情境。整合驗證包含前後端連線、欄位驗證與失敗畫面，並保留對應的測試紀錄。",
      },
    ],
    featuredCases: [],
    sourceRefs: [
      { ...websiteServicesSource, section: "serviceCategories: java-enterprise" },
      { ...companyServicesSource, section: "服務目錄：R02 Java 企業系統" },
      { ...deliverySource, section: "測試、交付與發布：業務 API" },
      {
        repository: companyRepository,
        commit: companyCommit,
        path: "06_engineering/api-and-data.md",
        blobSha: "c7d66cf3afb9899746eee1550dd590317d7098cd",
        section: "API 契約與資料變更",
      },
    ],
  },
  {
    slug: "system-integration",
    serviceId: integration.id,
    path: "/services/system-integration",
    title: integration.title,
    englishTitle: integration.englishTitle,
    summary: integration.summary,
    description: integration.description,
    items: integration.items,
    technologies: integration.technologies,
    scenarios: [
      integration.scenario,
      "適合需要整理資料流、確認系統介面契約，並規劃跨系統異常處理方式的企業。",
    ],
    faqs: [
      {
        question: "系統整合應該先整理哪些資訊？",
        answer:
          "先盤點需要串接的系統、資料流向、介面契約與異常處理，再確認資料是否需要保存，以及保存的位置，作為整合與部署規劃的依據。",
      },
      {
        question: "既有資料庫的變更如何規劃？",
        answer:
          "以版本化方式管理資料庫變更，已套用的版本透過新版本修正。交付時記錄變更版本，並確認空資料庫初始化與既有版本升級的測試範圍。",
      },
    ],
    featuredCases: [],
    sourceRefs: [
      { ...websiteServicesSource, section: "serviceCategories: system-integration" },
      { ...companyServicesSource, section: "服務目錄：R03 系統架構與整合" },
      {
        repository: companyRepository,
        commit: companyCommit,
        path: "06_engineering/architecture.md",
        blobSha: "679c475e57258c69790101f1ceedb96f1575d5c6",
        section: "系統分工",
      },
      {
        repository: companyRepository,
        commit: companyCommit,
        path: "06_engineering/api-and-data.md",
        blobSha: "c7d66cf3afb9899746eee1550dd590317d7098cd",
        section: "資料庫變更",
      },
    ],
  },
  {
    slug: "ai-solutions",
    serviceId: ai.id,
    path: "/services/ai-solutions",
    title: ai.title,
    englishTitle: ai.englishTitle,
    summary: ai.summary,
    description: ai.description,
    items: ai.items,
    technologies: ai.technologies,
    scenarios: [
      ai.scenario,
      "適合需要依文件回答問題、回查原文，並以試用資料與驗收題目評估 AI 應用的團隊。",
    ],
    faqs: [
      {
        question: "AI 應用導入前需要準備什麼？",
        answer:
          "先確認要改善的工作流程，準備可供試用的資料與代表性問題，並約定來源引用及驗收方式，再評估適合的 AI 整合方案。",
      },
      {
        question: "文件問答沒有足夠依據時怎麼處理？",
        answer:
          "文件問答的規劃原則是有答案時附上可回查的原文位置，依據不足時標示「待確認」。檔案格式的支援程度與實際回答結果，須透過解析及問答測試確認。",
      },
    ],
    featuredCases: [],
    sourceRefs: [
      { ...websiteServicesSource, section: "serviceCategories: ai-automation" },
      { ...companyServicesSource, section: "服務目錄：R04 AI 商業解決方案" },
      {
        repository: companyRepository,
        commit: companyCommit,
        path: "06_engineering/ai-integration.md",
        blobSha: "ab9bda5e7dee05c2e8b0fc48266ce858f4b83b94",
        section: "文件問答整合與驗收；兩份文件的驗收方式",
      },
    ],
  },
  {
    slug: "cloud-infrastructure",
    serviceId: cloud.id,
    path: "/services/cloud-infrastructure",
    title: cloud.title,
    englishTitle: cloud.englishTitle,
    summary: cloud.summary,
    description: cloud.description,
    items: cloud.items,
    technologies: cloud.technologies,
    scenarios: [
      cloud.scenario,
      "適合需要確認發布環境、部署紀錄與主要流程驗證，並整理後續維護條件的企業。",
    ],
    faqs: [
      {
        question: "部署環境如何選擇？",
        answer:
          "依應用需求、資料保存方式與交付環境討論。發布時核對環境、版本、部署紀錄、網址與主要流程；實際方案及運行條件須按個案確認。",
      },
      {
        question: "部署後的維護包含哪些工作？",
        answer:
          "維護內容依合作範圍議定，需寫清楚支援項目、包含時數及額外工作的處理方式，再依實際需求討論優化與擴充。",
      },
    ],
    featuredCases: [],
    sourceRefs: [
      { ...websiteServicesSource, section: "serviceCategories: cloud-infrastructure" },
      { ...deliverySource, section: "發布核對" },
      {
        repository: companyRepository,
        commit: companyCommit,
        path: "03_services/pricing.md",
        blobSha: "27eef7a0ee5d5ad8edcc16cb22dc6c94e91d1ad0",
        section: "8. 維護服務月費：支援範圍與包含時數",
      },
    ],
  },
];

export function getModernService(slug: string): ModernServiceDefinition | undefined {
  return ServiceRegistry.find((service) => service.slug === slug);
}
