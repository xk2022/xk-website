import websiteCopy from "./content/website-copy.json" with { type: "json" };
import { Code2, Handshake, Layers3, Target, Workflow, Wrench } from "lucide-react";

/** About-page copy is based on the confirmed Task 004 brief, not biographies. */
export const aboutPage = {
  titleLines: websiteCopy.about.hero.titleLines,
  description: websiteCopy.about.hero.description,
  whoWeAre: {
    introduction: websiteCopy.about.whoWeAre.introduction,
    description: websiteCopy.about.whoWeAre.description,
    operatingModel: "XK 透過直接的技術溝通，釐清需求、規劃方案並推進實作，重視每個階段的品質與合作體驗。",
    priorities: ["技術品質", "商業需求理解", "系統可維護性", "架構擴充能力", "長期合作價值"],
  },
  engineeringApproach: {
    eyebrow: websiteCopy.about.engineeringApproach.eyebrow,
    title: websiteCopy.about.engineeringApproach.title,
    introduction: websiteCopy.about.engineeringApproach.introduction,
    description: websiteCopy.about.engineeringApproach.description,
  },
  mission: {
    statement: websiteCopy.about.mission.statement,
    description: websiteCopy.about.mission.description,
    pillars: [
      { title: "可靠的軟體工程", description: "重視技術品質與可維護性，建立適合實際需求的軟體基礎。", Icon: Wrench },
      { title: "連結營運與技術", description: "從商業問題出發，讓系統整合與 AI 應用服務日常工作。", Icon: Workflow },
      { title: "持續成長的能力", description: "考量架構與後續改善，讓數位能力隨企業需求逐步發展。", Icon: Layers3 },
    ],
  },
  vision: {
    statement: websiteCopy.about.vision.statement,
    directions: ["建立可靠的數位技術服務。", "將成熟的 AI 解決方案標準化。", "發展自主 AI SaaS 產品。", "協助更多台灣及海外企業創造數位價值。"],
  },
} as const;

export const aboutCapabilities = [
  { id: "01", name: "Website Development", title: "網站開發", items: ["Next.js", "React", "TypeScript", "Responsive Web Design", "Website Architecture"] },
  { id: "02", name: "Java Enterprise Development", title: "Java 企業系統", items: ["Java", "Spring Boot", "Backend API", "Enterprise Application", "Database Integration"] },
  { id: "03", name: "System Architecture & Integration", title: "系統架構與整合", items: ["System Architecture", "API Integration", "Database Design", "Enterprise System Integration", "Technical Planning"] },
  { id: "04", name: "AI & Automation", title: "AI 與自動化", items: ["OpenAI API", "Spring AI", "RAG", "AI Agents", "n8n Workflow Automation"] },
  { id: "05", name: "Cloud & Infrastructure", title: "雲端與基礎架構", items: ["Vercel", "Cloud VPS", "Docker", "GitHub", "Deployment Architecture"] },
] as const;

export const aboutApproach = [
  { name: "Understand", title: "理解需求", description: "了解客戶的商業目標與實際問題。" },
  { name: "Analyze", title: "需求分析", description: "評估技術需求、系統限制與實作範圍。" },
  { name: "Architect", title: "架構規劃", description: "設計適合需求且可擴充的技術方案。" },
  { name: "Develop", title: "開發實作", description: "以可靠的工程流程完成開發與測試。" },
  { name: "Deliver & Improve", title: "交付與持續改善", description: "完成交付，並依需求提供維護與優化服務。" },
] as const;

export type FounderProfile = {
  /** Populate only after the founder explicitly confirms public disclosure. */
  name: string | null;
  /** Reserved for a supplied, authorized portrait; no invented image is used. */
  photo: { src: string; alt: string } | null;
  role: string;
  introduction: string;
  description: string;
  focusAreas: readonly string[];
};

export const founderProfile: FounderProfile = {
  name: null,
  photo: null,
  role: "Founder & Software Engineer",
  introduction: "XK 由具備網站開發、Java 企業系統、系統架構及 AI 應用整合經驗的軟體工程師創立。",
  description: "從網站應用到企業後端系統，從系統架構到人工智慧整合，致力於以軟體工程解決實際商業問題。",
  focusAreas: ["Website Development", "Java Enterprise Development", "Spring Boot", "System Architecture", "API Integration", "AI Application Integration"],
};

export const aboutCommitments = [
  { name: "Engineering Quality", title: "工程品質", description: "重視程式碼品質及系統穩定性。", Icon: Code2 },
  { name: "Business Value", title: "商業價值", description: "以客戶實際需求為出發點。", Icon: Target },
  { name: "Scalable Architecture", title: "可擴充架構", description: "考慮未來擴充與維護。", Icon: Layers3 },
  { name: "Long-term Partnership", title: "長期合作", description: "重視持續改善與長期合作。", Icon: Handshake },
] as const;
