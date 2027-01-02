import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { isPrivacyPolicyPublished } from "@/lib/privacy-publication";

import { InquiryButton } from "@/components/layout/inquiry-button";
import { luxuryThemeStyle } from "@/design-systems/luxury";
import { getDesignContent } from "@/lib/design-collection/content";
import { getDesignDirectoryGroups, getDesignHeaderItems, getDesignNavigationModel, navigationCopy } from "@/lib/design-collection/navigation-model";
import { showcaseExternalNote } from "@/config/portfolio-compatibility";
import type { DesignContentPageKey } from "@/lib/design-collection/types";

import { LuxuryNavigation } from "./luxury-navigation";

import "@/design-systems/luxury/luxury.css";

export function LuxuryFrame({ children, pageKey }: Readonly<{ children: ReactNode; pageKey: DesignContentPageKey; slug?: string }>) {
  const { site, contact } = getDesignContent();
  const home = getDesignNavigationModel().styles.find(({ id }) => id === "luxury")?.homeHref;
  if (!home) throw new Error("Luxury navigation requires its published homepage");
  const items = getDesignHeaderItems("luxury", pageKey);
  const groups = getDesignDirectoryGroups("luxury");

  return (
    <div className="lx-theme" data-design-style="luxury" style={luxuryThemeStyle}>
      <a href="#main-content" className="lx-skip">跳至主要內容</a>
      <header className="lx-header">
        <div className="lx-container lx-header-brand-row">
          <Link href={home} className="lx-brand" aria-label={`${site.name} Luxury 首頁`}><Image src="/brand/v2/xk-logo-dark.svg" alt={site.name} width={2198} height={480} unoptimized className="lx-brand-image" /></Link>
          <p className="lx-header-series" lang="en">LUXURY / XK DESIGN COLLECTION</p>
          <InquiryButton size="sm" className="lx-header-inquiry" descriptionId="luxury-inquiry-note" />
        </div>
        <div className="lx-container"><LuxuryNavigation items={items} /></div>
        <div className="lx-header-context"><div className="lx-container lx-header-context-row"><p id="luxury-inquiry-note">{contact.action.description}</p></div></div>
      </header>
      <main id="main-content" tabIndex={-1} className="lx-main">{children}</main>
      <footer className="lx-footer">
        <div className="lx-container">
          <div className="lx-footer-intro"><Link href={home} className="lx-footer-brand" aria-label={`${site.name} Luxury 首頁`}><Image src="/brand/v2/xk-logo-white.svg" alt={site.name} width={2198} height={480} unoptimized loading="lazy" className="lx-footer-logo" /></Link><p lang="en" className="lx-footer-slogan">{site.slogan}</p></div>
          <div className="lx-footer-directory">{groups.map(({ id, title, entries }) => <nav key={id} aria-labelledby={`luxury-directory-${id}`}><h2 id={`luxury-directory-${id}`}>{title}</h2><ul>{entries.map(({ href, label, linkProps }) => <li key={href}><Link {...linkProps} href={href}>{label}</Link></li>)}</ul></nav>)}</div>
          <p>{showcaseExternalNote}</p><div className="lx-footer-end"><p lang="en">© {new Date().getFullYear()} {site.name}. All rights reserved.</p><Link href="/" className="lx-footer-gateway">{navigationCopy.gateway}</Link>{isPrivacyPolicyPublished() ? <Link href="/privacy">隱私權政策</Link> : <p>{navigationCopy.privacyPending}</p>}</div>
        </div>
      </footer>
      <div id="luxury-portal-root" className="lx-portal-root" data-design-portal-container="luxury" />
    </div>
  );
}
