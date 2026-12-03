import { PortfolioCompatibilityRedirect } from "@/components/sections/portfolio/portfolio-gateway";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeritageFrame } from "@/components/design-collection/heritage/heritage-frame";
import { LuxuryFrame } from "@/components/design-collection/luxury/luxury-frame";
import { assertPresentationStyle, presentationPageMetadata } from "@/components/design-collection/shared/style-route";
import { getDesignContent } from "@/lib/design-collection/content";

type PageProps = { params: Promise<{ style: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return getDesignContent().portfolio.projects.map((item) => ({ slug: item.slug })); }
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { style, slug } = await params;
  return presentationPageMetadata(style, "technical-project", slug);
}
export default async function Page({ params }: PageProps) {
  const { style, slug } = await params;
  assertPresentationStyle(style);
  if (!getDesignContent().portfolio.projects.some((item) => item.slug === slug)) notFound();
  return style === "heritage"
    ? <HeritageFrame pageKey="technical-project" slug={slug}><PortfolioCompatibilityRedirect style="heritage" kind="technical-project" slug={slug} /></HeritageFrame>
    : <LuxuryFrame pageKey="technical-project" slug={slug}><PortfolioCompatibilityRedirect style="luxury" kind="technical-project" slug={slug} /></LuxuryFrame>;
}
