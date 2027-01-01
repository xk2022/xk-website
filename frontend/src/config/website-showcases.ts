export type WebsiteShowcasePresentation =
  | "brand-demo"
  | "brand-proposal"
  | "service-preview"
  | "template";

export type WebsiteShowcaseDetail = Readonly<{
  context: string;
  audience: string;
  designDecisions: readonly string[];
  implementedFeatures: readonly string[];
  limitations: readonly string[];
}>;

type WebsiteShowcaseImage = Readonly<{
  src: string;
  alt: string;
  width: number;
  height: number;
}>;

export type WebsiteShowcase = Readonly<{
  id: string;
  title: string;
  kind: "brand-demo" | "template";
  presentation: WebsiteShowcasePresentation;
  category: string;
  summary: string;
  highlights: readonly string[];
  note: string;
  detail?: WebsiteShowcaseDetail;
  sourceHref?: `https://${string}`;
  attribution?: Readonly<{
    label: string;
    href: `https://${string}`;
  }>;
} & (
  | {
      availability?: "available";
      href: `https://${string}`;
      image: WebsiteShowcaseImage;
    }
  | { availability: "preparing"; kind: "brand-demo"; href: null; image: null }
  | {
      availability: "reference-only";
      kind: "template";
      href: null;
      image: null;
      sourceHref: `https://${string}`;
    }
)>;

export type AvailableBrandShowcase = WebsiteShowcase & Readonly<{
  kind: "brand-demo";
  availability?: "available";
  href: `https://${string}`;
  image: WebsiteShowcaseImage;
  detail: WebsiteShowcaseDetail;
}>;

export const presentationLabels = {
  "brand-demo": "自製品牌展示",
  "brand-proposal": "品牌提案展示",
  "service-preview": "自家服務推廣預覽",
  template: "第三方模板參考",
} as const satisfies Readonly<Record<WebsiteShowcasePresentation, string>>;

export const showcaseStateLabels = {
  available: "可瀏覽",
  preparing: "準備中",
  "reference-only": "素材待整理，暫停外連",
} as const;

export const showcaseSettings = {
  featuredIds: ["qiangang-windows"],
  brandOrder: [
    "campaign-website-design",
    "qiangang-windows",
  ],
  groups: {
    brand: {
      id: "website-cases",
      title: "品牌展示與服務預覽",
      description: "瀏覽自製品牌展示、品牌提案與自家服務推廣預覽，了解各頁的使用情境與實作範圍。",
    },
    templates: {
      id: "website-samples",
      title: "第三方模板參考",
      description: "保留模板來源與署名，供版型參考；素材未齊的來源暫停外連。",
    },
  },
} as const;

export const websiteShowcases = [
  {
    id: "campaign-website-design",
    title: "XK 一頁式網站建置",
    kind: "brand-demo",
    presentation: "service-preview",
    category: "網站服務推廣",
    summary: "以在地店家、企業服務與活動推廣為情境，呈現一頁式網站的服務介紹、合作流程與需求整理。",
    highlights: ["適用情境導覽", "合作方式與驗收流程", "需求摘要整理示範"],
    href: "https://web.xplorekaleidoscope.com/",
    image: {
      src: "/images/showcases/campaign-website-design.webp",
      alt: "XK 一頁式網站建置推廣頁的桌面版首頁畫面",
      width: 1280,
      height: 800,
    },
    note: "一頁式服務推廣預覽；介面含虛構品牌，需求摘要僅留在當前頁面。",
    detail: {
      context: "XK 自家的一頁式網站服務推廣預覽，從在地店家、製造與企業服務、品牌與活動三類情境，說明內容安排與合作步驟。",
      audience: "正在整理網站用途、訪客對象、主要動作與現有素材的店家或服務提供者。",
      designDecisions: [
        "從訪客常問的問題帶出網站用途，讓服務內容對應到實際瀏覽動作。",
        "以手機介面示意呈現一頁式內容，旁邊明示虛構品牌的展示性質。",
        "將整理需求、確認頁面、預覽與驗收三步，接到建站需求摘要。",
      ],
      implementedFeatures: [
        "三類適用情境導覽與合作方式說明。",
        "品牌名稱、訪客對象、主要動作及素材選擇欄位。",
        "示範資料、產生需求摘要與複製入口。",
      ],
      limitations: [
        "這是自家服務推廣預覽，介面中的虛構品牌不代表實際客戶網站。",
        "需求草稿只留在此頁，重新整理即清空；不建立正式收件或報名流程。",
        "不需留下聯絡資料；產生摘要不代表需求已送達 XK。",
      ],
    },
  },
  {
    id: "qiangang-windows",
    title: "萬花筒塑鋼門窗",
    kind: "brand-demo",
    presentation: "brand-proposal",
    category: "門窗網站",
    availability: "available",
    summary: "以虛構品牌展示住宅換窗、展間看樣與工程詢價，包含窗型介紹、拍攝指南及需求整理。",
    highlights: ["三種窗型開法示意", "住宅現況拍攝指南", "換窗與看樣需求模擬"],
    href: "https://showcase.xplorekaleidoscope.com/templates/qiangang-windows/",
    image: {
      src: "/images/showcases/kaleidoscope-windows.webp",
      alt: "萬花筒塑鋼門窗虛構品牌展示網站的桌面版首頁畫面",
      width: 1280,
      height: 720,
    },
    note: "XK 作品集 Demo，採用虛構品牌；照片僅供本機預覽，詢問與看樣預約皆為模擬操作，不會對外傳送。",
    detail: {
      context: "以虛構品牌模擬住宅換窗、展間看樣與工程詢價，先說明窗型與拍照方式，再引導訪客整理門窗需求。",
      audience: "想認識開窗方式、描述住宅現況、整理看樣偏好或工程需求的訪客。",
      designDecisions: [
        "從臨路臥室、客廳陽台與整戶翻修的問題，銜接門窗需求欄位。",
        "以橫拉窗、外開窗與外開推射窗示意，說明開法與看樣時可比較的操作空間。",
        "在照片與看樣入口旁清楚標示提案體驗，區分訪客偏好與正式預約。",
      ],
      implementedFeatures: [
        "三種窗型開法示意、住宅現況拍攝指南與常見問題。",
        "住宅換窗、展間看樣、工程詢價三類需求表單，以及示範資料與需求摘要。",
        "現況照片的本機預覽入口，標示支援格式、每張 5 MiB 與最多 3 張的限制。",
      ],
      limitations: [
        "虛構品牌提案展示，非客戶委託、正式服務或施工成果。",
        "表單與照片只在本機處理，不會對外傳送；詢問與預約皆為模擬。",
        "看樣日期與時段僅供模擬填寫，產生摘要不代表已完成預約。",
        "窗景與窗型為示意，不據此承諾隔音、施工或產品性能。",
      ],
    },
  },
  {
    id: "demo-001",
    title: "Agency 形象工作室",
    kind: "template",
    presentation: "template",
    category: "工作室形象",
    summary: "以工作室與服務介紹為主題，參考單頁網站如何安排服務、作品與團隊內容。",
    highlights: ["單頁式內容導覽", "服務與作品區塊", "團隊介紹版型"],
    href: "https://xk2022.github.io/single-demo001/",
    image: {
      src: "/images/showcases/demo-001.webp",
      alt: "Agency 形象工作室模板範例的桌面版首頁畫面",
      width: 1280,
      height: 800,
    },
    note: "採用 Start Bootstrap 的 Agency 模板，非 XK 原創設計；素材與互動供版型參考。來源頁聯絡區背景地圖素材仍有缺漏。",
    attribution: {
      label: "Start Bootstrap · Agency",
      href: "https://startbootstrap.com/theme/agency",
    },
  },
  {
    id: "demo-002",
    title: "Creative 簡潔形象",
    kind: "template",
    presentation: "template",
    category: "簡潔形象網站",
    summary: "以醒目的開場與精簡內容區塊，參考品牌形象與服務資訊的單頁呈現。",
    highlights: ["主視覺與行動引導", "精簡服務介紹", "作品圖片編排"],
    availability: "reference-only",
    href: null,
    image: null,
    sourceHref: "https://xk2022.github.io/single-demo002/",
    note: "採用 Start Bootstrap 的 Creative 模板，非 XK 原創設計；來源素材尚待補齊，目前僅供版型參考。",
    attribution: {
      label: "Start Bootstrap · Creative",
      href: "https://startbootstrap.com/theme/creative",
    },
  },
  {
    id: "demo-003",
    title: "GadgetLanding 產品／App",
    kind: "template",
    presentation: "template",
    category: "產品與 App 展示",
    summary: "以產品與 App 為主題，參考功能介紹、畫面展示與下載引導的頁面配置。",
    highlights: ["產品功能介紹", "App 畫面展示", "下載引導版型"],
    availability: "reference-only",
    href: null,
    image: null,
    sourceHref: "https://xk2022.github.io/single-demo003/",
    note: "採用 TemplateMag 的 GadgetLanding 模板，非 XK 原創設計；來源素材尚待補齊，目前僅供版型參考。",
    attribution: {
      label: "TemplateMag · GadgetLanding",
      href: "https://templatemag.com/",
    },
  },
  {
    id: "demo-004",
    title: "FoodLanding 餐廳",
    kind: "template",
    presentation: "template",
    category: "餐廳形象網站",
    summary: "以餐廳與餐點展示為主題，參考菜色圖片、店家介紹與資訊區塊的安排。",
    highlights: ["餐點主視覺", "餐廳介紹版型", "菜色與資訊編排"],
    href: "https://xk2022.github.io/single-demo004/",
    image: {
      src: "/images/showcases/demo-004.webp",
      alt: "FoodLanding 餐廳模板範例的桌面版首頁畫面",
      width: 1280,
      height: 800,
    },
    note: "採用 TemplateMag 的 FoodLanding 模板，供版型參考，非 XK 原創設計。",
    attribution: {
      label: "TemplateMag · FoodLanding",
      href: "https://templatemag.com/",
    },
  },
] as const satisfies readonly WebsiteShowcase[];

export const brandWebsiteShowcases: readonly WebsiteShowcase[] = websiteShowcases.filter(
  (showcase) => showcase.kind === "brand-demo",
);

export const websiteSamples: readonly WebsiteShowcase[] = websiteShowcases.filter(
  (showcase) => showcase.kind === "template",
);

export const featuredWebsiteShowcases: readonly WebsiteShowcase[] = brandWebsiteShowcases.filter(
  (showcase) => showcaseSettings.featuredIds.some((id) => id === showcase.id),
);

export function isAvailableBrandShowcase(
  showcase: WebsiteShowcase,
): showcase is AvailableBrandShowcase {
  return showcase.kind === "brand-demo"
    && showcase.availability !== "preparing"
    && showcase.href !== null
    && showcase.image !== null
    && showcase.detail !== undefined;
}

export function getBrandShowcase(id: string): AvailableBrandShowcase | undefined {
  return brandWebsiteShowcases.find(
    (showcase): showcase is AvailableBrandShowcase => showcase.id === id
      && isAvailableBrandShowcase(showcase),
  );
}

export function showcaseDetailPath(id: string): `/portfolio/showcases/${string}` {
  return `/portfolio/showcases/${id}`;
}

export const showcaseSeoPages = brandWebsiteShowcases.filter(isAvailableBrandShowcase).map(
  (showcase) => ({
    path: showcaseDetailPath(showcase.id),
    title: `${showcase.title}｜作品入口相容導流 | Xplore Kaleidoscope`,
    description: `此舊 Portfolio 網址已整合至作品展示中心入口。繼續前往官網導流頁，再另開分頁瀏覽 ${showcase.title} 的已發布展示；尚無對應公開作品時提供 Showcase 總覽。`,
    availability: "public" as const,
  }),
);
