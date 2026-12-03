import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

import { XkLogo } from "@/components/brand/xk-logo";
import { Container } from "@/components/layout/container";
import { verifiedContactChannels } from "@/config/contact";
import websiteCopy from "@/config/content/website-copy.json";
import { ServiceRegistry } from "@/config/service-registry";
import { siteConfig } from "@/config/site";
import {
  crossSiteLinkProps,
  showcaseRootHref,
} from "@/lib/design-collection/cross-site-navigation";
import { isPrivacyPolicyPublished } from "@/lib/privacy-publication";

const footerLinkStyles =
  "flex min-h-11 flex-col justify-center rounded-sm py-1 text-primary-foreground/90 transition-colors hover:text-primary-foreground motion-reduce:transition-none";

function Bilingual({ zh, en }: { zh: string; en: string }) {
  return (
    <>
      <span>{zh}</span>{" "}
      <span lang="en" className="block text-xs text-primary-foreground/80">
        {en}
      </span>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer
      data-modern-footer="bilingual-three-column"
      className="bg-primary text-primary-foreground [&_a:focus-visible]:outline-primary-foreground"
    >
      <Container className="py-8 sm:py-12">
        <div className="border-b border-primary-foreground/20 pb-6">
          <Link
            href="/modern"
            aria-label={`首頁 Home — ${siteConfig.name}`}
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
          </Link>
          <p className="type-body-lg mt-3 font-semibold">
            <Bilingual
              zh="探索可能性，創造數位價值。"
              en={siteConfig.slogan}
            />
          </p>
          <p className="type-body-sm mt-3">
            <Bilingual
              zh="數位品牌與企業營運解決方案"
              en="Digital Branding & Enterprise Solutions"
            />
          </p>
        </div>

        <div className="grid gap-6 border-b border-primary-foreground/20 py-6 md:grid-cols-3">
          <section className="min-w-0" data-footer-column="contact">
            <h2 className="type-body mb-3 font-semibold">
              <Bilingual zh="聯絡資訊" en="CONTACT" />
            </h2>
            {verifiedContactChannels
              .filter(({ href }) => href.startsWith("mailto:"))
              .map(({ href }) => (
                <a
                  key={href}
                  href={href}
                  data-footer-contact-email="true"
                  className={footerLinkStyles}
                >
                  <span className="flex items-center gap-2">
                    <Mail aria-hidden="true" className="size-4" />
                    電子郵件 <span lang="en">Email</span>
                  </span>
                  <span className="break-all text-sm">{href.slice(7)}</span>
                </a>
              ))}
            <Link href="/contact" className={footerLinkStyles}>
              <Bilingual zh="聯絡我們" en="Contact Us" />
            </Link>
          </section>

          <nav
            aria-label="服務分類 Services"
            className="min-w-0"
            data-footer-column="services"
          >
            <h2 className="type-body mb-3 font-semibold">
              <Bilingual zh="服務項目" en="SERVICES" />
            </h2>
            <ul>
              {ServiceRegistry.map(({ serviceId, title, englishTitle, path }) => (
                <li key={serviceId}>
                  <Link href={path} className={footerLinkStyles}>
                    <Bilingual zh={title} en={englishTitle} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label="解決方案 Solutions"
            className="min-w-0"
            data-footer-column="solutions"
          >
            <h2 className="type-body mb-3 font-semibold">
              <Bilingual zh="解決方案" en="SOLUTIONS" />
            </h2>
            <ul>
              <li>
                <Link href="/portfolio" className={footerLinkStyles}>
                  <Bilingual zh="精選作品" en="Portfolio" />
                </Link>
              </li>
              <li>
                <a
                  {...crossSiteLinkProps(showcaseRootHref)}
                  className={footerLinkStyles}
                >
                  <span className="flex items-center gap-1">
                    展示中心
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </span>{" "}
                  <span lang="en" className="text-xs text-primary-foreground/80">
                    Showcase
                  </span>
                </a>
                <p className="type-caption text-primary-foreground/80">
                  <Bilingual
                    zh={websiteCopy.portfolio.crossSite.externalNote}
                    en="External website, opens in this tab; use your browser to return."
                  />
                </p>
              </li>
              <li>
                <Link href="/quotation" className={footerLinkStyles}>
                  <Bilingual zh="方案試算" en="Quotation Calculator" />
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="type-body-sm flex flex-col gap-3 pt-5 text-primary-foreground/90 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} <span lang="en">{siteConfig.name}</span>
            <br />
            <Bilingual zh="版權所有，保留一切權利。" en="All Rights Reserved." />
          </p>
          <Link href="/" className={footerLinkStyles}>
            <Bilingual zh="返回萬花筒入口" en="Explore Kaleidoscope" />
          </Link>
          {isPrivacyPolicyPublished() && (
            <Link href="/privacy" className={footerLinkStyles}>
              <Bilingual zh="隱私權政策" en="Privacy Policy" />
            </Link>
          )}
        </div>
      </Container>
    </footer>
  );
}
