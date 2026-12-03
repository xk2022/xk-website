import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { XkLogo } from "@/components/brand/xk-logo";
import { Container } from "@/components/layout/container";
import { serviceCategories } from "@/config/services";
import { verifiedContactChannels } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { resolveDesignHref } from "@/lib/design-collection/routes";
import { isPrivacyPolicyPublished } from "@/lib/privacy-publication";

const linkStyle = "flex min-h-11 flex-col justify-center rounded-sm py-1 text-primary-foreground/90 transition-colors hover:text-primary-foreground motion-reduce:transition-none";
const labels = {
  "website-development": "網站設計與開發",
  "java-enterprise": "Java 企業系統開發",
  "system-integration": "系統整合與資料管理",
  "ai-automation": "AI 應用與流程自動化",
  "cloud-infrastructure": "雲端與基礎架構",
} satisfies Record<(typeof serviceCategories)[number]["id"], string>;
function Bilingual({ zh, en }: { zh: string; en: string }) {
  return <><span>{zh}</span><span lang="en" className="block text-xs text-primary-foreground/80">{en}</span></>;
}

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground [&_a:focus-visible]:outline-primary-foreground">
      <Container className="py-8 sm:py-12">
        <div className="border-b border-primary-foreground/20 pb-6">
          <Link href="/modern" className="inline-flex min-h-11 max-w-full items-center gap-3 rounded-sm">
            <XkLogo size={48} variant="white" showWordmark={false} decorative />
            <span lang="en" className="type-body font-semibold">{siteConfig.name}</span>
          </Link>
          <p className="type-body-lg mt-3 font-semibold"><Bilingual zh="探索可能性，創造數位價值。" en="Explore Possibilities. Create Digital Value." /></p>
          <p className="type-body-sm mt-3"><Bilingual zh="數位品牌與企業營運解決方案" en="Digital Branding & Enterprise Solutions" /></p>
        </div>
        <div className="grid gap-6 border-b border-primary-foreground/20 py-6 md:grid-cols-3">
          <section className="min-w-0">
            <h2 className="type-body mb-3 font-semibold"><Bilingual zh="聯絡資訊" en="CONTACT" /></h2>
            {verifiedContactChannels.filter(({href}) => href.startsWith("mailto:")).map(({href}) => (
              <a key={href} href={href} className={linkStyle}>
                <span className="flex items-center gap-2"><Mail aria-hidden="true" className="size-4" />電子郵件 <span lang="en">Email</span></span>
                <span className="break-all text-sm">{href.slice(7)}</span>
              </a>
            ))}
            <Link href="/contact" className={linkStyle}><Bilingual zh="聯絡我們" en="Contact Us" /></Link>
          </section>
          <nav aria-label="服務項目 Services" className="min-w-0">
            <h2 className="type-body mb-3 font-semibold"><Bilingual zh="服務項目" en="SERVICES" /></h2>
            <ul>{serviceCategories.map((service) => {
              const href = resolveDesignHref({styleId:"modern", pageKey:"services", hash:service.id});
              if (!href) throw new Error("Missing service route");
              return <li key={service.id}><Link href={href} className={linkStyle}><Bilingual zh={labels[service.id]} en={service.englishTitle} /></Link></li>;
            })}</ul>
          </nav>
          <nav aria-label="解決方案 Solutions" className="min-w-0">
            <h2 className="type-body mb-3 font-semibold"><Bilingual zh="解決方案" en="SOLUTIONS" /></h2>
            <ul>
              <li><Link href="/portfolio" className={linkStyle}><Bilingual zh="精選作品" en="Portfolio" /></Link></li>
              <li><a href="https://showcase.xplorekaleidoscope.com/" className={linkStyle}><span className="flex items-center gap-1">展示中心 <ArrowUpRight aria-hidden="true" className="size-4" /></span><span lang="en" className="text-xs text-primary-foreground/80">Showcase</span></a></li>
              <li><Link href="/quotation" className={linkStyle}><Bilingual zh="方案試算" en="Quotation Calculator" /></Link></li>
            </ul>
          </nav>
        </div>
        <div className="type-body-sm flex flex-col gap-3 pt-5 text-primary-foreground/90 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} <span lang="en">{siteConfig.name}</span><br /><Bilingual zh="版權所有，保留一切權利。" en="All Rights Reserved." /></p>
          <Link href="/" className={linkStyle}><Bilingual zh="返回萬花筒入口" en="Explore Kaleidoscope" /></Link>
          {isPrivacyPolicyPublished() && <Link href="/privacy" className={linkStyle}><Bilingual zh="隱私權政策" en="Privacy Policy" /></Link>}
        </div>
      </Container>
    </footer>
  );
}
