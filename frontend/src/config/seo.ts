import { showcaseSeoPages } from "./website-showcases.ts";
import { ServiceRegistry } from "./service-registry.ts";

export type SeoPage = Readonly<{
  path: `/${string}`;
  title: string;
  description: string;
  availability: "public" | "draft";
  contentLastModified?: string;
}>;

export type SeoProtectionPolicy = Readonly<{
  mode: "protected";
  publishSitemap: false;
}>;

/** Public availability is not permission to index; a reviewed release is still required. */
export const seoProtectionPolicy: SeoProtectionPolicy = {
  mode: "protected",
  publishSitemap: false,
};

/** Current approved page copy. Planned, development and error routes are deliberately absent. */
const modernSeoPages = [
  {
    path: "/modern",
    title: "Xplore Kaleidoscope｜網站設計、企業系統開發與 AI 數位解決方案",
    description:
      "Xplore Kaleidoscope 提供企業網站設計、品牌形象網站、客製化網站開發、Java 企業系統與 AI 智能應用，整合設計與技術，打造符合企業需求的數位解決方案。",
    availability: "public",
  },
  {
    path: "/about",
    title: "關於 XK | Xplore Kaleidoscope",
    description:
      "認識 Xplore Kaleidoscope（XK），了解我們的品牌理念、網站開發、Java 企業系統、系統整合與 AI 應用技術能力。",
    availability: "public",
  },
  {
    path: "/services",
    title: "網站設計與開發、Java 企業系統與 AI 整合服務 | Xplore Kaleidoscope",
    description:
      "XK 提供企業形象與品牌網站設計、客製化網站開發、Java 企業系統、API 與資料整合、AI 流程自動化及雲端架構規劃，從需求到交付打造合適的數位解決方案。",
    availability: "public",
  },
  {
    path: "/solutions",
    title: "解決方案 | Xplore Kaleidoscope",
    description:
      "探索 XK 如何依企業需求組合網站開發、Java 企業系統、API 與資料整合、AI 應用及部署技術，規劃合適的數位解決方案。",
    availability: "public",
  },
  {
    path: "/portfolio",
    title: "作品展示 | Xplore Kaleidoscope",
    description:
      "瀏覽 XK 的品牌網站展示、一頁式網站範例與技術展示規劃，探索餐飲、禮贈及工業情境的網站內容與介面風格。",
    availability: "public",
  },
  {
    path: "/portfolio/corporate-website",
    title: "XK Corporate Website Showcase | XK 技術作品集",
    description:
      "XK Corporate Website Showcase 自製展示規劃，目前為 Planned；探索企業網站的品牌資訊、響應式版面與可維護前端方向，尚未提供完整案例系統的實作與部署證據。",
    availability: "public",
  },
  {
    path: "/portfolio/enterprise-management",
    title: "XK Enterprise Management System | XK 技術作品集",
    description:
      "XK Enterprise Management System 自製展示規劃，目前為 Planned；了解 Java 管理系統的流程、資料與權限規劃，模組範圍仍待確認，尚未提供實作完成證據。",
    availability: "public",
  },
  {
    path: "/portfolio/integration-hub",
    title: "XK Enterprise Integration Hub | XK 技術作品集",
    description:
      "XK Enterprise Integration Hub 自製展示規劃，目前為 Planned；探索模擬系統之間的 API 與資料交換方向，AI 與 n8n 屬後續規劃，尚未提供實作完成證據。",
    availability: "public",
  },
  {
    path: "/contact",
    title: "聯絡我們 | Xplore Kaleidoscope",
    description:
      "了解如何與 Xplore Kaleidoscope（XK）討論網站、Java 企業系統、系統整合與 AI 應用需求，查看已確認的聯絡資訊與合作準備事項。",
    availability: "public",
  },
  {
    path: "/quotation",
    title: "數位服務方案試算 | XK SYSTEM",
    description:
      "依網站、系統開發與 AI 整合需求選擇方案及附加服務，查看參考費用、產生 A4 摘要並聯繫 XK SYSTEM。試算不是正式報價。",
    availability: "public",
  },
  {
    path: "/privacy",
    title: "隱私權政策 | Xplore Kaleidoscope",
    description:
      "了解 Xplore Kaleidoscope 網站的個人資料處理、第三方服務與隱私權相關資訊。",
    availability: "draft",
  },
  {
    path: "/design-collection",
    title: "XK Design Collection | Xplore Kaleidoscope",
    description:
      "比較 Modern、Heritage 與 Luxury 網站設計系列，了解同一份 XK 品牌內容的不同呈現方向。",
    availability: "public",
  },
  ...showcaseSeoPages,
] as const satisfies readonly SeoPage[];

// Both presentation series share Modern content and retain their own OG URL.
const presentationStyles = [
  { id: "heritage", name: "Heritage 懷舊復古" },
  { id: "luxury", name: "Luxury 奢華精品" },
] as const;
export const seoPages: readonly SeoPage[] = [
  ...modernSeoPages,
  {
    path: "/",
    title: "Xplore Kaleidoscope | Choose Your Perspective",
    description:
      "XK SYSTEM 萬花筒品牌入口：選擇現代專業、經典復古或奢華精品三種網站設計風格。",
    availability: "public",
  },
  ...presentationStyles.flatMap((style) =>
    modernSeoPages
      .filter(
        (page) =>
          page.availability === "public" && page.path !== "/design-collection",
      )
      .map(
        (page): SeoPage => ({
          ...page,
          path: `/design-collection/${style.id}${page.path === "/modern" ? "" : page.path}`,
          title: `${page.title}｜${style.name} 設計展示`,
          description: `${page.description} 本頁為 ${style.name} 設計展示，服務範圍與參考資料不因風格改變。`,
          availability: "public",
        }),
      ),
  ),
  // SRV-001 is a Modern-only extension, never implicitly mirrored to other styles.
  ...ServiceRegistry.map((service): SeoPage => ({
    path: service.path,
    title: `${service.title} | Xplore Kaleidoscope`,
    description: service.description,
    availability: "public",
  })),
];

export function getSeoPage(path: string): SeoPage {
  const page = seoPages.find((entry) => entry.path === path);
  if (!page) throw new Error(`No SEO entry for implemented page: ${path}`);
  return page;
}
