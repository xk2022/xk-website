import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

import { XkLogo } from "@/components/brand/xk-logo";
import { Container } from "@/components/layout/container";
import { serviceCategories } from "@/config/services";
import { siteConfig } from "@/config/site";
import {
  getDesignDirectoryGroups,
  getDesignNavigationModel,
  navigationCopy,
} from "@/lib/design-collection/navigation-model";
import { resolveDesignHref } from "@/lib/design-collection/routes";
import { isPrivacyPolicyPublished } from "@/lib/privacy-publication";

const footerLinkStyles =
  "inline-flex min-h-11 items-center rounded-sm text-primary-foreground/80 transition-colors duration-brand ease-brand hover:text-primary-foreground motion-reduce:transition-none";

export function SiteFooter() {
  const groups = getDesignDirectoryGroups("modern");
  const modern = groups.find(({ id }) => id === "modern");
  const homeHref = getDesignNavigationModel().styles.find(
    ({ id }) => id === "modern",
  )?.homeHref;
  if (!modern || !homeHref)
    throw new Error("Modern directory requires its published routes");
  const serviceLabels = [
    "網站設計與開發 | Website Design & Development",
    "Java 企業系統開發 | JAVA ENTERPRISE DEVELOPMENT",
    "系統整合與資料管理 | SYSTEM INTEGRATION",
    "AI 應用與流程自動化 | AI & AUTOMATION",
    "雲端與基礎架構 | CLOUD & INFRASTRUCTURE",
  ];
  const serviceLinks = serviceCategories.map((service, index) => {
    const href = resolveDesignHref({
      styleId: "modern",
      pageKey: "services",
      hash: service.id,
    });
    if (!href)
      throw new Error("Service directory requires a published service anchor");
    return { id: service.id, label: serviceLabels[index], href };
  });
  const primaryLinks = modern.entries.filter(
    ({ href }) => !href.includes("/portfolio/"),
  );
  const detailLinks = modern.entries.filter(({ href }) =>
    href.includes("/portfolio/"),
  );

  return (
    <footer className="bg-primary text-primary-foreground [&_a:focus-visible]:outline-primary-foreground">
      <Container className="py-14 sm:py-16">
        <div className="border-b border-primary-foreground/20 pb-8">
          <div className="min-w-0">
            <Link
              href={homeHref}
              className="inline-flex min-h-11 max-w-full items-center gap-3 rounded-sm"
            >
              <XkLogo
                size={48}
                variant="white"
                showWordmark={false}
                decorative
              />
              <span lang="en" className="type-body font-semibold">
                {siteConfig.name}
              </span>
              <span className="sr-only">首頁，Logo 為暫定版本</span>
            </Link>
            <p className="type-body-lg mt-5 font-semibold text-primary-foreground">
              探索可能性，創造數位價值。
            </p>
            <p className="type-body-sm mt-3 max-w-3xl text-primary-foreground/80">
              整合網站開發、企業系統與 AI
              技術，協助企業打造可靠、可擴充且具實際價值的數位解決方案。
            </p>
          </div>
        </div>
        <div className="grid gap-8 border-b border-primary-foreground/20 py-8 sm:grid-cols-2 lg:gap-12">
          <nav aria-label="頁尾導覽">
            <h2 className="type-body mb-4 font-semibold">網站導覽</h2>
            <ul className="type-body-sm space-y-1">
              {primaryLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={`${footerLinkStyles} max-w-full break-words`}
                  >
                    {label === "關於 XK" ? "關於我們" : label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="服務分類">
            <h2 className="type-body mb-4 font-semibold">服務項目</h2>
            <ul className="type-body-sm space-y-1">
              {serviceLinks.map(({ id, href, label }) => (
                <li key={id}>
                  <Link href={href} className={footerLinkStyles}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="border-b border-primary-foreground/20 py-8">
          <p className="type-caption text-primary-foreground/80">
            與我們聯繫 · <span lang="en">LET&apos;S CONNECT</span>
          </p>
          <h2 className="type-h3 mt-3 text-primary-foreground">
            有專案想法嗎？
          </h2>
          <p className="type-body-sm mt-3 text-primary-foreground/80">
            從需求出發，探索更多可能，一起將想法轉化為實際成果。
          </p>
          <Link
            href="/contact"
            className={`${footerLinkStyles} mt-3 gap-2 font-semibold`}
          >
            <Mail aria-hidden="true" className="size-4" />
            聯絡我們 <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="type-body-sm flex flex-col gap-4 pt-6 text-primary-foreground/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()}{" "}
            <span lang="en">{siteConfig.name}</span>
            <br />
            版權所有，保留一切權利。
          </p>
          <Link href="/" className={footerLinkStyles}>
            {navigationCopy.gateway}
          </Link>
          {isPrivacyPolicyPublished() ? (
            <Link href="/privacy" className={footerLinkStyles}>
              隱私權政策
            </Link>
          ) : (
            <p>{navigationCopy.privacyPending}</p>
          )}
        </div>
      </Container>
    </footer>
  );
}
