import type { Metadata } from "next";

import { PortfolioGateway } from "@/components/sections/portfolio/portfolio-gateway";
import { getSeoPage } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(getSeoPage("/portfolio"), siteConfig);

export default function PortfolioPage() {
  return <PortfolioGateway />;
}
