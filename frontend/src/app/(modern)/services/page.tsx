import type { Metadata } from "next";

import { ServicesLanding } from "@/components/sections/services/services-landing";
import { getSeoPage } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(getSeoPage("/services"), siteConfig);

export default function ServicesPage() {
  return <ServicesLanding />;
}
