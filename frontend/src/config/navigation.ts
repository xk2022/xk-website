import { showcaseHubHref, showcaseNavigationLabel } from "./portfolio-compatibility.ts";

// Public navigation includes implemented pages and existing homepage anchors.
export const primaryNavigation = [
  { href: "/modern", label: "首頁" },
  { href: "/about", label: "關於 XK" },
  { href: "/services", label: "服務項目" },
  { href: "/solutions", label: "解決方案" },
  { href: showcaseHubHref, label: showcaseNavigationLabel },
] as const;

export const contactNavigation = {
  href: "/contact",
  label: "聯絡我們",
} as const;

export const quotationNavigation = { href: "/quotation", label: "方案試算" } as const;

// Planning inventory only. Publish each route after its content is implemented.
export const plannedRoutes = [
  { path: "/", label: "首頁", status: "implemented" },
  { path: "/about", label: "關於我們", status: "implemented" },
  { path: "/services", label: "服務總覽", status: "implemented" },
  { path: "/services/web-design", label: "網站設計與開發", status: "implemented" },
  { path: "/services/java-development", label: "Java 企業系統開發", status: "implemented" },
  { path: "/services/system-integration", label: "系統整合與資料管理", status: "implemented" },
  { path: "/services/ai-solutions", label: "AI 應用與流程自動化", status: "implemented" },
  { path: "/services/cloud-infrastructure", label: "雲端與基礎架構", status: "implemented" },
  { path: "/services/website-development", label: "網站建置", status: "planned" },
  { path: "/services/java-enterprise", label: "Java 企業系統", status: "planned" },
  { path: "/services/maintenance", label: "系統維護", status: "planned" },
  { path: "/solutions", label: "解決方案", status: "implemented" },
  { path: "/portfolio", label: "作品入口相容導流", status: "implemented" },
  { path: "/contact", label: "聯絡我們", status: "implemented" },
  { path: "/quotation", label: "方案試算", status: "implemented" },
  { path: "/design-collection", label: "設計系列", status: "implemented" },
  { path: "/privacy", label: "隱私權政策", status: "implemented" },
] as const;
