import { PortfolioGateway } from "@/components/sections/portfolio/portfolio-gateway";
import type { Metadata } from "next";
import { HeritageFrame } from "@/components/design-collection/heritage/heritage-frame";
import { LuxuryFrame } from "@/components/design-collection/luxury/luxury-frame";
import { assertPresentationStyle, presentationPageMetadata } from "@/components/design-collection/shared/style-route";

type PageProps = { params: Promise<{ style: string }> };
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { style } = await params;
  return presentationPageMetadata(style, "portfolio");
}
export default async function Page({ params }: PageProps) {
  const { style } = await params;
  assertPresentationStyle(style);
  return style === "heritage"
    ? <HeritageFrame pageKey="portfolio"><PortfolioGateway style="heritage" /></HeritageFrame>
    : <LuxuryFrame pageKey="portfolio"><PortfolioGateway style="luxury" /></LuxuryFrame>;
}
