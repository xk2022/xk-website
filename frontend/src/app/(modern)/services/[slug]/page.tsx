import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServiceDetailPage } from "@/components/sections/services/service-detail-page";
import { getModernService, ServiceRegistry } from "@/config/service-registry";
import { getSeoPage } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

type ServicePageProps = Readonly<{ params: Promise<{ slug: string }> }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return ServiceRegistry.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const service = getModernService((await params).slug);
  if (!service) notFound();
  return createPageMetadata(getSeoPage(service.path), siteConfig);
}

export default async function ServicePage({ params }: ServicePageProps) {
  const service = getModernService((await params).slug);
  if (!service) notFound();
  return <ServiceDetailPage service={service} />;
}
